import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { answersOpen, type CurriculumStore, type PracticeSnapshot } from '../../curriculum/store';
import type { Scene } from '../../curriculum/types';
import type { Locale } from '../../learning/content';
import { answerIcon, genericIcons } from '../../curriculum/presentation';
import { AnswerMark, AnswersLabel, type Tone } from '../../exercise/ExerciseFrame';
import { answerColumns } from '../../exercise/text';

interface AnswerItem {
  key: string; label: string; icon: ReactNode; caption: string; onClick(): void;
  className?: string; disabled?: boolean; hidden?: boolean; pressed?: boolean; lang?: string; attributes?: Record<string, string>;
}

function Picture({ scene }: { scene: Scene }) {
  const symbols = { winter: ['🌲', '🐦', '❄️'], build: ['👨', '👧', '🛠️'], seed: ['👧', '🌾', '🏠'], birds: ['🐦', '🏠', '🐦'] }[scene];
  return <svg viewBox="0 0 160 100" aria-hidden="true" className="curriculum-scene">
    <rect width="160" height="100" rx="14" fill="#dff2fd" /><path d="M0 78 Q80 65 160 78 V100 H0Z" fill="#f6fbff" />
    {symbols.map((symbol, index) => <text key={index} x={8 + index * 50} y={index === 1 ? 70 : 52} fontSize="36">{symbol}</text>)}
  </svg>;
}

export function CurriculumResponses({ practice, store, locale }: { practice: PracticeSnapshot; store: CurriculumStore; locale: Locale }) {
  const { step, state, choices, playing } = practice;
  const [selected, setSelected] = useState(state.order[0]);
  const [picked, setPicked] = useState('');
  const row = useRef<HTMLDivElement>(null), restoreFocus = useRef(false);
  useLayoutEffect(() => {
    if (!restoreFocus.current) return;
    restoreFocus.current = false; row.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true });
  }, [state.order]);
  const composition = step?.skill === 'problem-composition';
  const text = (kk: string, ru: string) => locale === 'ru' ? ru : kk;
  const disabled = !answersOpen(practice);
  let items: AnswerItem[] = [];
  if (step?.kind === 'choice') items = choices.map(choice => ({ key: choice.value, label: choice.label,
    caption: choice.label, icon: answerIcon(choice.label), lang: 'kk',
    attributes: { 'data-choice': choice.value }, disabled, pressed: state.solved && choice.value === step.answer, onClick: () => store.answer(choice.value) }));
  if (step?.kind === 'teacher') items = [
    { key: 'model', label: text('Педагог: үлгі көрсетілді', 'Педагог: образец показан'), icon: '🧑‍🏫', caption: text('Үлгі', 'Образец'),
      hidden: !step.teacherModel, disabled: playing || state.heard, onClick: store.model },
    { key: 'confirm', label: composition ? text('Педагог: есеп құрастырылды', 'Педагог: задача составлена') : text('Педагог: қайталады', 'Педагог: повторил'), icon: '🗣️',
      caption: composition ? text('Есеп құрастырылды', 'Задача составлена') : text('Қайталау', 'Повторение'), disabled, onClick: () => store.answer('teacher-confirmed') },
  ];
  if (step?.kind === 'order') items = state.order.map((value, index) => {
    const item = step.orderItems!.find(entry => entry.value === value)!;
    return { key: value, label: `${index + 1}. ${item.label}`, caption: `${index + 1}. ${item.label}`,
      icon: item.scene ? <Picture scene={item.scene} /> : '🧩', className: 'curriculum-order-pick', attributes: { 'data-order-pick': value },
      disabled, pressed: selected === value, onClick: () => setSelected(value) };
  });
  const orderItem = step?.kind === 'order' ? step.orderItems!.find(item => item.value === selected) : null;
  const index = state.order.indexOf(selected);
  const shown = items.filter(item => !item.hidden);
  const cards = <div className={`exercise-answers ${orderItem ? '' : 'curriculum-options '}curriculum-simple-choices`} style={answerColumns(shown.length)}
    data-long={shown.some(item => item.label.length > 40) ? '' : undefined}>
    {shown.map(item => {
      const tone: Tone = item.pressed && !orderItem ? 'correct' : picked === item.key && practice.feedback === 'wrong' ? 'wrong' : undefined;
      return <button key={item.key} type="button" className={`exercise-answer ${item.className || ''}`} data-tone={tone} data-plain={genericIcons.includes(item.icon as string) ? '' : undefined}
        data-short={item.label.length <= 6 ? '' : undefined} {...item.attributes} lang={item.lang} aria-label={item.label} aria-pressed={item.pressed}
        disabled={item.disabled} onClick={() => { setPicked(item.key); item.onClick(); }}>
        <span className="curriculum-orbit-icon exercise-picture" aria-hidden="true">{item.icon}</span><span className="curriculum-orbit-caption exercise-caption">{item.caption}</span><AnswerMark tone={tone} />
      </button>;
    })}
  </div>;
  const locked = disabled && !state.solved;
  // Ordering asks to move cards, not to choose one.
  const label = step?.audio && (locked || !orderItem) && <AnswersLabel locale={locale} locked={locked} result={state.solved ? 'correct' : undefined} />;
  if (!orderItem) return <>{label}{cards}</>;
  return <div className="curriculum-ordering">{label}{cards}
      <div className="curriculum-order"><div ref={row} data-order-value={selected}>
        {orderItem.scene && <Picture scene={orderItem.scene} />}
        <span className="curriculum-order-text">{index + 1}. {orderItem.label}</span>
        <div className="curriculum-order-controls">{[-1, 1].map(direction => <button key={direction} type="button"
          disabled={disabled || index + direction < 0 || index + direction >= state.order.length}
          aria-label={text('Жоғары / төмен жылжыту: ', 'Переместить вверх / вниз: ') + orderItem.label + ' ' + (direction === -1 ? '↑' : '↓')}
          onClick={() => { restoreFocus.current = true; store.move(index, index + direction); }}>{direction === -1 ? '↑' : '↓'}</button>)}</div>
      </div></div>
  </div>;
}
