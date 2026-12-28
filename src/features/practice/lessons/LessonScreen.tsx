import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { useNavigator } from '../navigation/navigationContext';
import { ExerciseBar, ExerciseHead, ExerciseMain, type Result } from '../exercise/ExerciseFrame';
import type { Locale } from '../learning/content';
import './lessons.css';

/** The small lessons on the exercise frame: bar, a heading that receives focus, the task, the bottom bar. */
export function LessonScreen({ title, sub, note, locale, back = 'curriculumCatalog', className = '', index, total, numbered = true, result, answer, retry, fitKey, lead, foot, children }: {
  title: string; sub?: string; note?: string; locale: Locale; back?: string; className?: string; index?: number; total?: number;
  /** False when the steps are pages, not tasks. */
  numbered?: boolean;
  result?: Result; answer?: string; retry?: string;
  /** Everything that changes the height of the task. */
  fitKey: string; lead?: ReactNode; foot: ReactNode; children?: ReactNode;
}) {
  const navigator = useNavigator(), heading = useRef<HTMLHeadingElement>(null), backText = locale === 'ru' ? 'Назад' : 'Артқа';
  useLayoutEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);
  return <div className={`exercise lesson ${className}`} data-result={result} data-react-owned="true" data-i18n-managed="true">
    <ExerciseBar back={backText} note={note} onBack={() => navigator.navigate(back)} index={index} total={total} countClass="lesson-count" />
    <ExerciseMain fitKey={[fitKey, result, locale].join()}>
      <div className="exercise-lead">
        <ExerciseHead ref={heading} locale={locale} index={numbered ? index : undefined} result={result} title={title} sub={sub} answer={answer} retry={retry} />
        {lead}
      </div>
      {children && <div className="exercise-choices">{children}</div>}
    </ExerciseMain>
    {foot}
  </div>;
}
