import {
  ProgrammingLanguage,
  StackFrame,
  StackTraceAnalysis,
} from '../types/bugbook';

const RUNTIME_FRAME_PATTERNS: RegExp[] = [
  /^java\./i,
  /^javax\./i,
  /^sun\./i,
  /^jdk\./i,
  /^node:internal/i,
  /node_modules[\\/]/i,
  /^System\./,
  /^Microsoft\./,
  /^runtime\./,
  /^std::panicking/i,
  /^core::panicking/i,
  /^rust_begin_unwind/i,
  /^__libc_/,
  /site-packages[\\/]/i,
  /lib[\\/]python/i,
];

function isRuntimeOrLibraryFrame(rawLine: string, fileName?: string, fnName?: string): boolean {
  const candidates = [rawLine, fileName ?? '', fnName ?? ''];
  return candidates.some((text) =>
    RUNTIME_FRAME_PATTERNS.some((rx) => rx.test(text))
  );
}

function basename(pathStr?: string): string | undefined {
  if (!pathStr) return undefined;
  const cleaned = pathStr.trim().replace(/^['"`]|['"`]$/g, '');
  if (!cleaned) return undefined;
  return cleaned.split(/[\\/]/).pop() || cleaned;
}

function toValidNumber(raw: string | undefined, max: number): number | undefined {
  if (!raw) return undefined;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0 || n >= max) return undefined;
  return n;
}

function extractExceptionHeader(
  lines: string[],
  language: ProgrammingLanguage
): { exceptionType?: string; finalErrorMessage?: string } {
  // Python: final line is typically "ExceptionName: message"
  if (language === 'Python') {
    for (let i = lines.length - 1; i >= 0; i--) {
      const line = lines[i].trim();
      if (!line) continue;
      if (
        /^File\s+"/.test(line) ||
        /^Traceback\s*\(/i.test(line) ||
        /^[\^~]+$/.test(line)
      ) {
        continue;
      }
      const pyMatch = line.match(
        /^([A-Za-z_][\w.]*(?:Error|Exception|Warning|Exit|Interrupt))\s*:\s*(.*)$/
      );
      if (pyMatch) {
        return {
          exceptionType: pyMatch[1],
          finalErrorMessage: line,
        };
      }
      break;
    }
  }

  // Generic scan across lines for explicit compiler/runtime exception lines
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    // Rust: error[E0382]: message OR thread '...' panicked at ...
    const rustCodeMatch = line.match(/^(error\[E\d+\]|error|warning)\s*:\s*(.+)$/i);
    if (rustCodeMatch) {
      return {
        exceptionType: rustCodeMatch[1],
        finalErrorMessage: line,
      };
    }

    // Go: panic: ... or fatal error: ...
    const goPanicMatch = line.match(/^(panic|fatal error)\s*:\s*(.+)$/i);
    if (goPanicMatch) {
      return {
        exceptionType: goPanicMatch[1],
        finalErrorMessage: line,
      };
    }

    // Java: Exception in thread "main" java.lang.NullPointerException: ...
    const javaExcMatch = line.match(
      /(?:Exception in thread\s+"[^"]+"\s+)?([A-Za-z_][\w$.]*(?:Exception|Error))(?:\s*:\s*(.*))?$/
    );
    if (javaExcMatch && (language === 'Java' || language === 'C#' || line.includes('Exception'))) {
      return {
        exceptionType: javaExcMatch[1],
        finalErrorMessage: line,
      };
    }

    // JS / PHP / C# / Generic: TypeError: ..., Fatal error: ..., Uncaught Error: ...
    const genericMatch = line.match(
      /^(?:Uncaught\s+|Fatal error:\s+|Warning:\s+|Notice:\s+|Parse error:\s+)?([A-Za-z_][\w$.]*(?:Error|Exception|Warning|Fault))(?:\s*:\s*(.*))?/
    );
    if (genericMatch) {
      return {
        exceptionType: genericMatch[1],
        finalErrorMessage: line,
      };
    }

    // C / C++ compiler line: file.c:5:13: error: ...
    const gccMatch = line.match(
      /^[^:\s]+:\d+(?::\d+)?:\s*(fatal error|error|warning)\s*:\s*(.+)$/i
    );
    if (gccMatch) {
      return {
        exceptionType: gccMatch[1],
        finalErrorMessage: line,
      };
    }
  }

  return {};
}

function parseFrames(lines: string[], language: ProgrammingLanguage): StackFrame[] {
  const frames: StackFrame[] = [];

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    // 1. Python frame: File "path/app.py", line 14, in my_func
    const pyFrame = trimmed.match(
      /^File\s+"([^"]+)",\s*line\s+(\d+)(?:,\s*in\s+(.+))?$/
    );
    if (pyFrame) {
      const fileName = basename(pyFrame[1]);
      const lineNumber = toValidNumber(pyFrame[2], 100000);
      const functionName = pyFrame[3]?.trim();
      frames.push({
        index: frames.length,
        fileName,
        lineNumber,
        functionName,
        rawLine: trimmed,
        isUserCode: !isRuntimeOrLibraryFrame(trimmed, fileName, functionName),
      });
      continue;
    }

    // 2. Java frame: at com.app.Main.run(Main.java:14) or at java.base/java.lang.String.length(String.java:10)
    const javaFrame = trimmed.match(
      /^at\s+([A-Za-z0-9_$.<>/]+)\(([^():\s]+):(\d+)\)$/
    );
    if (javaFrame) {
      const functionName = javaFrame[1].trim();
      const fileName = basename(javaFrame[2]);
      const lineNumber = toValidNumber(javaFrame[3], 100000);
      frames.push({
        index: frames.length,
        fileName,
        lineNumber,
        functionName,
        rawLine: trimmed,
        isUserCode: !isRuntimeOrLibraryFrame(trimmed, fileName, functionName),
      });
      continue;
    }

    // 3. JavaScript frame: at fnName (file.js:10:5) OR at file.js:10:5
    const jsNamedFrame = trimmed.match(
      /^at\s+(.+?)\s+\((?:file:\/\/)?([^():\n]+):(\d+)(?::(\d+))?\)$/
    );
    if (jsNamedFrame) {
      const functionName = jsNamedFrame[1].trim();
      const fileName = basename(jsNamedFrame[2]);
      const lineNumber = toValidNumber(jsNamedFrame[3], 100000);
      const columnNumber = toValidNumber(jsNamedFrame[4], 10000);
      frames.push({
        index: frames.length,
        fileName,
        lineNumber,
        columnNumber,
        functionName,
        rawLine: trimmed,
        isUserCode: !isRuntimeOrLibraryFrame(trimmed, fileName, functionName),
      });
      continue;
    }

    const jsAnonFrame = trimmed.match(
      /^at\s+(?:file:\/\/)?([^\s():\n]+\.(?:jsx?|mjs|cjs|ts|tsx)):(\d+)(?::(\d+))?$/i
    );
    if (jsAnonFrame) {
      const fileName = basename(jsAnonFrame[1]);
      const lineNumber = toValidNumber(jsAnonFrame[2], 100000);
      const columnNumber = toValidNumber(jsAnonFrame[3], 10000);
      frames.push({
        index: frames.length,
        fileName,
        lineNumber,
        columnNumber,
        rawLine: trimmed,
        isUserCode: !isRuntimeOrLibraryFrame(trimmed, fileName),
      });
      continue;
    }

    // 4. C# frame: at Program.Main() in C:\app\Program.cs:line 6
    const csFrame = trimmed.match(
      /^at\s+(.+?)\s+in\s+(.+?):line\s+(\d+)$/i
    );
    if (csFrame) {
      const functionName = csFrame[1].trim();
      const fileName = basename(csFrame[2]);
      const lineNumber = toValidNumber(csFrame[3], 100000);
      frames.push({
        index: frames.length,
        fileName,
        lineNumber,
        functionName,
        rawLine: trimmed,
        isUserCode: !isRuntimeOrLibraryFrame(trimmed, fileName, functionName),
      });
      continue;
    }

    // 5. PHP stack frame: #0 /var/www/index.php(8): run()
    const phpFrame = trimmed.match(
      /^#\d+\s+([^\s(]+)\((\d+)\):\s*(.+)$/
    );
    if (phpFrame) {
      const fileName = basename(phpFrame[1]);
      const lineNumber = toValidNumber(phpFrame[2], 100000);
      const functionName = phpFrame[3].trim();
      frames.push({
        index: frames.length,
        fileName,
        lineNumber,
        functionName,
        rawLine: trimmed,
        isUserCode: !isRuntimeOrLibraryFrame(trimmed, fileName, functionName),
      });
      continue;
    }

    // 6. Go goroutine pair: main.funcName(...) followed by \t/path/main.go:14 +0x25
    const goFileLine = trimmed.match(
      /^([^\s:]+\.go):(\d+)(?:\s+\+0x[0-9a-f]+)?$/i
    );
    if (goFileLine) {
      const prevLine = i > 0 ? lines[i - 1].trim() : '';
      const goFnMatch = prevLine.match(/^([A-Za-z0-9_./*()-]+)\([^)]*\)$/);
      const functionName = goFnMatch ? goFnMatch[1] : undefined;
      const fileName = basename(goFileLine[1]);
      const lineNumber = toValidNumber(goFileLine[2], 100000);
      frames.push({
        index: frames.length,
        fileName,
        lineNumber,
        functionName,
        rawLine: functionName ? `${functionName} -> ${trimmed}` : trimmed,
        isUserCode: !isRuntimeOrLibraryFrame(trimmed, fileName, functionName),
      });
      continue;
    }

    // 7. C / C++ / GDB / ASan frame: #0 0x1234 in helper main.c:12:4
    const cGdbFrame = trimmed.match(
      /^#\d+\s+(?:0x[0-9a-f]+\s+)?in\s+([A-Za-z_~:<>[\]()*&,\s]+?)\s+(?:at\s+)?([^\s:]+\.(?:c|h|cpp|cc|cxx|hpp)):(\d+)(?::(\d+))?/i
    );
    if (cGdbFrame) {
      const functionName = cGdbFrame[1].trim();
      const fileName = basename(cGdbFrame[2]);
      const lineNumber = toValidNumber(cGdbFrame[3], 100000);
      const columnNumber = toValidNumber(cGdbFrame[4], 10000);
      frames.push({
        index: frames.length,
        fileName,
        lineNumber,
        columnNumber,
        functionName,
        rawLine: trimmed,
        isUserCode: !isRuntimeOrLibraryFrame(trimmed, fileName, functionName),
      });
      continue;
    }

    // 8. Rust backtrace frame: at ./src/main.rs:8:5 or compiler pointer --> src/main.rs:4:20
    const rustArrow = trimmed.match(/^-->\s*([^\s:]+\.rs):(\d+):(\d+)$/i);
    if (rustArrow) {
      const fileName = basename(rustArrow[1]);
      const lineNumber = toValidNumber(rustArrow[2], 100000);
      const columnNumber = toValidNumber(rustArrow[3], 10000);
      frames.push({
        index: frames.length,
        fileName,
        lineNumber,
        columnNumber,
        rawLine: trimmed,
        isUserCode: true,
      });
      continue;
    }

    const rustBacktraceAt = trimmed.match(/^at\s+([^\s:]+\.rs):(\d+)(?::(\d+))?$/i);
    if (rustBacktraceAt) {
      const prevLine = i > 0 ? lines[i - 1].trim() : '';
      const fnMatch = prevLine.match(/^\d+:\s*(.+)$/);
      const functionName = fnMatch ? fnMatch[1].trim() : undefined;
      const fileName = basename(rustBacktraceAt[1]);
      const lineNumber = toValidNumber(rustBacktraceAt[2], 100000);
      const columnNumber = toValidNumber(rustBacktraceAt[3], 10000);
      frames.push({
        index: frames.length,
        fileName,
        lineNumber,
        columnNumber,
        functionName,
        rawLine: functionName ? `${functionName} -> ${trimmed}` : trimmed,
        isUserCode: !isRuntimeOrLibraryFrame(trimmed, fileName, functionName),
      });
      continue;
    }

    // 9. Compiler / runtime single-line location fallback when part of trace
    if (language === 'PHP') {
      const phpLoc = trimmed.match(/\bin\s+([^\s]+\.php)\s+on\s+line\s+(\d+)/i);
      if (phpLoc && frames.length === 0) {
        const fileName = basename(phpLoc[1]);
        const lineNumber = toValidNumber(phpLoc[2], 100000);
        frames.push({
          index: frames.length,
          fileName,
          lineNumber,
          rawLine: trimmed,
          isUserCode: true,
        });
      }
    }
  }

  return frames;
}

function selectPrimaryFrame(
  frames: StackFrame[],
  language: ProgrammingLanguage
): StackFrame | undefined {
  if (frames.length === 0) return undefined;
  const userFrames = frames.filter((f) => f.isUserCode);
  const pool = userFrames.length > 0 ? userFrames : frames;

  // Python tracebacks list the oldest caller first and the failing call last
  if (language === 'Python') {
    return pool[pool.length - 1];
  }
  // Java, JS, C#, PHP, Go, Rust, C/C++ backtraces list the failure origin first
  return pool[0];
}

function describeFrame(frame: StackFrame): string {
  const parts: string[] = [];
  if (frame.functionName) {
    parts.push(`\`${frame.functionName}\``);
  }
  if (frame.fileName && frame.lineNumber) {
    parts.push(
      `${frame.fileName} line ${frame.lineNumber}${
        frame.columnNumber ? `:${frame.columnNumber}` : ''
      }`
    );
  } else if (frame.fileName) {
    parts.push(frame.fileName);
  } else if (frame.lineNumber) {
    parts.push(`line ${frame.lineNumber}`);
  }
  return parts.length > 0 ? parts.join(' in ') : frame.rawLine;
}

/**
 * Deterministic structured stack trace and diagnostic parser across 9 languages.
 * Never fabricates missing frames, file names, line numbers, or function names.
 */
export function parseStackTrace(
  rawMessage: string,
  language: ProgrammingLanguage
): StackTraceAnalysis {
  const normalized = (rawMessage || '').replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return {
      hasStackTrace: false,
      frames: [],
      executionFlowSummary: [],
      isIncomplete: true,
      completenessNotes: [
        'No error message or stack trace text was provided.',
      ],
    };
  }

  const lines = normalized.split('\n');
  const { exceptionType, finalErrorMessage } = extractExceptionHeader(
    lines,
    language
  );
  const frames = parseFrames(lines, language);
  const primaryFrame = selectPrimaryFrame(frames, language);

  const mentionsTraceHeader =
    /traceback\s*\(most recent call last\)/i.test(normalized) ||
    /stack trace:/i.test(normalized) ||
    /stack backtrace:/i.test(normalized) ||
    /goroutine\s+\d+/i.test(normalized) ||
    /\bat\s+[A-Za-z0-9_$.<>]+\(/.test(normalized);

  const hasStackTrace = frames.length >= 2 || (mentionsTraceHeader && frames.length >= 1);

  const completenessNotes: string[] = [];
  let isIncomplete = false;

  if (/\.\.\.\s*\d+\s*more\b/i.test(normalized) || /\btruncated\b/i.test(normalized)) {
    isIncomplete = true;
    completenessNotes.push(
      'The pasted trace explicitly indicates omitted or truncated frames ("... more").'
    );
  }

  if (mentionsTraceHeader && frames.length === 0) {
    isIncomplete = true;
    completenessNotes.push(
      'A stack trace header was detected, but no call frames with file/line details were included.'
    );
  } else if (frames.length === 1 && mentionsTraceHeader) {
    isIncomplete = true;
    completenessNotes.push(
      'Only 1 call frame was pasted, so earlier caller functions in the execution chain cannot be verified.'
    );
  }

  if (frames.length > 0 && frames.some((f) => !f.lineNumber)) {
    isIncomplete = true;
    completenessNotes.push(
      'One or more frames lack explicit line numbers in the pasted output.'
    );
  }

  if (!exceptionType && frames.length > 0) {
    isIncomplete = true;
    completenessNotes.push(
      'Call frames are present, but the final exception type or error summary line appears to be missing.'
    );
  }

  if (frames.length === 0 && !mentionsTraceHeader) {
    completenessNotes.push(
      'Single-line or compiler diagnostic without a multi-frame runtime call stack.'
    );
  }

  const executionFlowSummary: string[] = [];
  if (frames.length > 0) {
    // Order caller -> callee for plain-English reading
    const callerToCallee =
      language === 'Python' ? frames : [...frames].reverse();

    callerToCallee.forEach((frame, idx) => {
      const isFailurePoint =
        primaryFrame && frame.index === primaryFrame.index;
      const rolePrefix =
        callerToCallee.length === 1
          ? 'Location'
          : idx === 0
            ? 'Entry caller'
            : isFailurePoint
              ? 'Failure point'
              : `Step ${idx + 1}`;
      const scopeTag = frame.isUserCode ? '' : ' [runtime/library frame]';
      executionFlowSummary.push(
        `${rolePrefix}: ${describeFrame(frame)}${scopeTag}`
      );
    });
  }

  return {
    hasStackTrace,
    exceptionType,
    finalErrorMessage,
    frames,
    primaryFrame,
    executionFlowSummary,
    isIncomplete,
    completenessNotes,
  };
}
