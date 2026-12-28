import { listeningObjectives } from './content';
import { progressKey } from './session';

/** Where a result belongs when that differs from the open class. */
export interface ProgressScope { grade?: number; table?: number; program?: 'legacy-grade-two' }

/** `grade` is the open class; grade 2 repeats the shared 0–1 programme and keeps its own results. */
export function saveLearningProgress(storage: Pick<Storage, 'getItem' | 'setItem'>, learner: string | null, grade: number,
  context: string, objective: string, result: Record<string, unknown>, scope: ProgressScope = {}) {
  try {
    const key = 'eduCorex.learning.v1:' + (learner || 'guest');
    let previous: Record<string, Record<string, unknown>>;
    try { previous = JSON.parse(storage.getItem(key) || '{}'); } catch { previous = {}; }
    if (!previous || typeof previous !== 'object' || Array.isArray(previous)) previous = {};
    const recordGrade = scope.grade ?? grade;
    const copied = grade === 2 && recordGrade === 2 && scope.program !== 'legacy-grade-two';
    const sourceGrade = copied ? 0 : recordGrade;
    const table = scope.table ?? 5 + 2 * sourceGrade + Number(objective === 'syllable-reading-2');
    const entry = progressKey(recordGrade, context, objective, table) + (copied ? ':junior-copy' : '');
    // A replay that covers less must not replace a fuller result.
    const best = previous[entry]?.completed, completed = Number(result.completed);
    if (Number.isInteger(best) && ((recordGrade === 2 && (result.stage || context === 'listening') && Number(best) > completed)
      || (recordGrade === 4 && context === 'recognition' && objective === 'technical:vehicles' && Number(best) >= completed))) return true;
    const objectiveLinks = context === 'listening' ? listeningObjectives(sourceGrade, objective) : [];
    previous[entry] = { ...result, ...(objectiveLinks.length ? { objectiveLinks } : {}), grade: recordGrade, table, context, objective,
      ...(copied ? { sourceGrade, progressScope: 'junior-copy' } : {}), updatedAt: new Date().toISOString() };
    storage.setItem(key, JSON.stringify(previous));
    return true;
  } catch { return false; }
}
