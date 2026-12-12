export interface ExplainerScene {
  id: string;
  sceneNumber: number;
  timeRange: string;
  durationSec: number;
  title: string;
  englishCaption: string;
  hinglishVoiceover: string;
  visualCue: string;
  highlightMetric: string;
  accent: 'rose' | 'violet' | 'cyan' | 'amber' | 'emerald';
}

export const EXPLAINER_TOTAL_DURATION_SEC = 50;

export const HINGLISH_EXPLAINER_SCENES: ExplainerScene[] = [
  {
    id: 'scene-problem',
    sceneNumber: 1,
    timeRange: '0:00 – 0:10',
    durationSec: 10,
    title: 'Why Fixing Once Is Not Enough',
    englishCaption: 'Fixing a bug once rarely stops the same mistake from coming back next week.',
    hinglishVoiceover:
      'Coding seekhte waqt har beginner ek hi problem face karta hai — hum error Google karke fix toh kar dete hain, par agle hafte wahi NullPointer, IndexError ya ownership bug phir se aa jaata hai.',
    visualCue: 'Scattered terminal stack traces across Python, Java, C++, and Rust',
    highlightMetric: 'Same mistakes repeat',
    accent: 'rose',
  },
  {
    id: 'scene-analyze',
    sceneNumber: 2,
    timeRange: '0:10 – 0:20',
    durationSec: 10,
    title: 'Understand Errors in Plain Language',
    englishCaption: 'Paste your error or code snippet to see root cause, category, and line-by-line logic.',
    hinglishVoiceover:
      'BugBook aapka personal programming growth system hai. Error Analyzer mein apna traceback aur code paste karo — yeh turant batata hai ki bug Syntax hai ya Runtime, root cause kya hai, aur kya aapne pehle bhi aisi galti ki thi.',
    visualCue: 'Error Analyzer splitting Syntax vs Runtime + Beginner Code Walkthrough',
    highlightMetric: '9 languages · 84 rules',
    accent: 'violet',
  },
  {
    id: 'scene-memory',
    sceneNumber: 3,
    timeRange: '0:20 – 0:30',
    durationSec: 10,
    title: 'Personal Notebook & Spaced Revision',
    englishCaption: 'Tag mistakes in your notebook and review them on a spaced schedule before you forget.',
    hinglishVoiceover:
      'Sirf read mat karo — use save karo! Apne Learning Journal mein tags ke saath error aur fix store karo, aur ek click mein Spaced Revision Queue mein add karo taaki sahi time par revision reminder mile.',
    visualCue: 'Tagged Journal Note flowing into Spaced Revision Queue (Due -> Improved -> Understood)',
    highlightMetric: 'Persistent local memory',
    accent: 'cyan',
  },
  {
    id: 'scene-practice',
    sceneNumber: 4,
    timeRange: '0:30 – 0:40',
    durationSec: 10,
    title: 'Learning Paths, Drills & Debugging Arena',
    englishCaption: 'Turn weak concepts into structured practice across 9 languages and 18 debugging challenges.',
    hinglishVoiceover:
      'Jo concepts aapke weak patterns mein dikhte hain, BugBook unhe seedha Practice Studio, Debugging Arena aur Beginner-to-Advanced Learning Paths se connect kar deta hai — taaki theory aur hands-on debugging saath chale.',
    visualCue: 'Mistake Patterns -> Structured Learning Paths + Debugging Arena validation',
    highlightMetric: '18 challenges · 9 tracks',
    accent: 'amber',
  },
  {
    id: 'scene-growth',
    sceneNumber: 5,
    timeRange: '0:40 – 0:50',
    durationSec: 10,
    title: 'Measure Real Growth Over Time',
    englishCaption: 'Compare Before vs After understanding strictly from your own saved progress. Understand. Remember. Improve.',
    hinglishVoiceover:
      'Progress & Profile mein aap apna real streak, learning goals aur Before-versus-After improvement dekh sakte ho — bina kisi fake score ke. BugBook: Understand. Remember. Improve.',
    visualCue: 'BugBook crest + Before vs After improvement & Learning Goals checklist',
    highlightMetric: 'BugBook · 50s Overview',
    accent: 'emerald',
  },
];

export function formatFullHinglishTranscript(): string {
  return [
    'BUGBOOK — PRODUCT EXPLAINER SCRIPT (50 Seconds · Hinglish + English Captions)',
    'Tagline: Understand. Remember. Improve.',
    '',
    ...HINGLISH_EXPLAINER_SCENES.map(
      (s) =>
        `[${s.timeRange}] Scene ${s.sceneNumber}: ${s.title}\n` +
        `VO (Hinglish): "${s.hinglishVoiceover}"\n` +
        `Caption (EN): ${s.englishCaption}\n` +
        `Visual: ${s.visualCue}`
    ),
  ].join('\n\n');
}
