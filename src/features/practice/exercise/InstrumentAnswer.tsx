import { useState } from 'react';
import './instrumentAnswer.css';

const Note = () => <svg className="instrument-note" viewBox="0 0 24 24" focusable="false">
  <path d="M9 17.5V6.2L20 3.5v11.3" /><path className="is-beam" d="M9 8.2 20 5.5" /><ellipse cx="6.2" cy="18" rx="3.4" ry="2.8" /><ellipse cx="17.2" cy="15.3" rx="3.4" ry="2.8" /></svg>;

/**
 * The face of an instrument card: the instrument on a soft spot of colour, then its name.
 * The button around it takes the class `instrument-card`. Drawings: public/original/images/instruments/.
 */
export function InstrumentAnswer({ id, name, fallback }: { id: string; name: string; fallback: string }) {
  const [failed, setFailed] = useState(false);
  return <span className="instrument-face">
    <span className="instrument-wave" aria-hidden="true"><svg viewBox="0 0 200 80" preserveAspectRatio="none" focusable="false"><path d="M0 80C62 74 78 4 138 1c26-1 46 8 62 14v65z" /></svg></span>
    <span className="exercise-picture instrument-picture" data-instrument={id} aria-hidden="true">
      <Note /><Note />
      {failed ? fallback : <img src={`images/instruments/${id}.svg`} alt="" draggable={false} decoding="async" onError={() => setFailed(true)} />}
    </span>
    <span className="exercise-caption instrument-name">{name}</span>
  </span>;
}
