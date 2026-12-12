import {
  AnalysisProviderMetadata,
  AnalysisResult,
  ProgrammingLanguage,
} from '../types/bugbook';
import { analyzeErrorInput } from '../utils/errorMatcher';

export interface IntelligenceAnalysisRequest {
  language: ProgrammingLanguage;
  code: string;
  errorMessage: string;
  lineNumber?: string;
}

export interface ErrorIntelligenceProvider {
  readonly id: string;
  readonly label: string;
  isConfigured(): boolean;
  getMetadata(): AnalysisProviderMetadata;
  analyze(request: IntelligenceAnalysisRequest): Promise<AnalysisResult>;
}

export const LOCAL_PROVIDER_METADATA: AnalysisProviderMetadata = {
  providerId: 'bugbook-local-rules',
  providerLabel: 'Local Rule-Based & Static Analyzer',
  mode: 'rule-based',
  isLiveAIModel: false,
  capabilities: {
    patternDetection: true,
    staticCodeAnalysis: true,
    stackTraceParsing: true,
    aiModelReasoning: false,
  },
  verificationNotice:
    'Rule-based pattern detection, static code inspection, and stack trace parsing are running locally. No live AI model (such as Gemini) or external compiler is connected.',
};

/**
 * Deterministic offline-capable provider using BugBook's 9-language registry,
 * stack trace parser, and 3-level explanation engine.
 */
export class LocalRuleIntelligenceProvider implements ErrorIntelligenceProvider {
  readonly id = LOCAL_PROVIDER_METADATA.providerId;
  readonly label = LOCAL_PROVIDER_METADATA.providerLabel;

  isConfigured(): boolean {
    return true;
  }

  getMetadata(): AnalysisProviderMetadata {
    return LOCAL_PROVIDER_METADATA;
  }

  async analyze(request: IntelligenceAnalysisRequest): Promise<AnalysisResult> {
    return analyzeErrorInput(request);
  }
}

/**
 * Server-proxy adapter reserved for future backend Gemini integration (e.g. `/api/analyze`).
 * Never accepts or embeds API keys in client-side code.
 */
export class RemoteServerAIProvider implements ErrorIntelligenceProvider {
  readonly id = 'bugbook-remote-ai-proxy';
  readonly label = 'Server AI Proxy (Not Connected)';
  private readonly endpoint: string | null;

  constructor(endpoint?: string | null) {
    this.endpoint =
      typeof endpoint === 'string' && endpoint.trim().length > 0
        ? endpoint.trim()
        : null;
  }

  isConfigured(): boolean {
    return Boolean(this.endpoint);
  }

  getMetadata(): AnalysisProviderMetadata {
    if (!this.endpoint) {
      return {
        ...LOCAL_PROVIDER_METADATA,
        providerId: this.id,
        providerLabel: this.label,
      };
    }

    return {
      providerId: this.id,
      providerLabel: 'Server AI Model Proxy',
      mode: 'remote-ai',
      isLiveAIModel: true,
      capabilities: {
        patternDetection: true,
        staticCodeAnalysis: true,
        stackTraceParsing: true,
        aiModelReasoning: true,
      },
      verificationNotice:
        'Server AI proxy endpoint configured. Compiler verification still requires running code in your local toolchain.',
    };
  }

  async analyze(request: IntelligenceAnalysisRequest): Promise<AnalysisResult> {
    if (!this.endpoint) {
      throw new Error(
        'Remote AI provider is not connected because no server proxy endpoint is configured.'
      );
    }

    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`Remote AI proxy returned HTTP ${response.status}.`);
    }

    const payload = (await response.json()) as AnalysisResult;
    return {
      ...payload,
      providerMetadata: this.getMetadata(),
    };
  }
}

const defaultLocalProvider = new LocalRuleIntelligenceProvider();

export function getActiveIntelligenceProvider(
  remoteEndpoint?: string | null
): ErrorIntelligenceProvider {
  if (remoteEndpoint && remoteEndpoint.trim().length > 0) {
    return new RemoteServerAIProvider(remoteEndpoint);
  }
  return defaultLocalProvider;
}

/**
 * Runs analysis through the active provider; if a configured remote AI proxy fails
 * or is unavailable, transparently falls back to local rule-based analysis with
 * explicit metadata so the UI never pretends AI succeeded.
 */
export async function analyzeWithProviderFallback(
  request: IntelligenceAnalysisRequest,
  remoteEndpoint?: string | null
): Promise<{
  result: AnalysisResult;
  fallbackNotice?: string;
}> {
  const provider = getActiveIntelligenceProvider(remoteEndpoint);
  if (!provider.isConfigured() || provider.id === defaultLocalProvider.id) {
    return {
      result: await defaultLocalProvider.analyze(request),
    };
  }

  try {
    const remoteResult = await provider.analyze(request);
    return { result: remoteResult };
  } catch (err) {
    const localResult = await defaultLocalProvider.analyze(request);
    const reason =
      err instanceof Error ? err.message : 'Remote AI service unreachable.';
    return {
      result: localResult,
      fallbackNotice: `Live AI service could not be reached (${reason}). Returned local rule-based & static analysis instead.`,
    };
  }
}
