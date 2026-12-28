export type Category = 'comprehension' | 'phonetics' | 'speech' | 'math' | 'sentence';
export type Participation = 'together' | 'independent';
export interface Choice { value: string; label: string }
export type Skill = 'term-recognition' | 'problem-composition';
export type Scene = 'winter' | 'build' | 'seed' | 'birds';
interface StepBase {
  id: string; prompt?: string; audio?: string; questionAudio?: string; teacherModel?: boolean;
  stimulus?: string; supportText?: string; display?: string | null; reveal?: string;
  level?: string; speaker?: string; repetitions?: number;
  words?: string[]; stressedWordIndex?: number; syllables?: string[]; stressedSyllableIndex?: number; groups?: string[];
  promptImage?: { file: string; alt: string }; skill?: Skill; objectiveCodes?: string[];
  wordCount?: number; syllableCount?: number; illustrationWord?: string; targetWord?: string;
}
export type Step = StepBase & (
  { kind: 'choice'; options: Choice[]; answer: string } |
  { kind: 'teacher' } |
  { kind: 'order'; initialOrder: string[]; expectedOrder: string[]; orderItems?: (Choice & { scene?: Scene })[] }
);
export interface Lesson {
  id: string; title: string; grade: number; table: number; strand: string; objectiveCodes: string[];
  category: Category; steps: Step[]; approvedBy?: string; integrationAuthorizedBy?: string;
  /** Codes that identify saved results, kept when the curriculum mapping is refined later. */
  progressObjectiveCodes?: string[];
  /** Set on the grade 2 copy of a 0–1 lesson. */
  sourceGrade?: number; progressScope?: 'junior-copy';
}
export interface StepResult {
  step: string; attempts: number; assessment: 'teacher' | 'choice'; supportUsed: boolean; modelledByTeacher: boolean;
}
export interface ComparisonCount { total: number; completed: number; firstTry: number }
export interface ComparisonResults { recognition: ComparisonCount; calculation: ComparisonCount }
export interface SessionState {
  index: number; total: number; complete: boolean; solved: boolean; heard: boolean; attempts: number;
  supportUsed: boolean; order: string[]; records: StepResult[];
}
export interface SavedProgress {
  grade: number; table: number; strand: string; objectiveCodes: string[]; lessonId: string;
  sourceGrade?: number; progressScope?: 'junior-copy';
  completed: boolean; everCompleted: boolean; results: StepResult[];
  index: number; solved: boolean; attempts: number; order: string[]; supportUsed: boolean;
  participation: Participation; assessment: 'mixed-or-teacher' | 'choice'; updatedAt: string;
}
