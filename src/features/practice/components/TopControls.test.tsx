import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { TopControls } from './TopControls';
import { usePracticeTheme } from '../hooks/usePracticeTheme';

afterEach(() => {
  cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks();
  localStorage.clear(); document.body.innerHTML = ''; document.body.className = '';
});

function SecondTheme() {
  const { dark, changeTheme } = usePracticeTheme();
  return <input type="checkbox" aria-label="Second theme" checked={dark} onChange={event => changeTheme(event.target.checked)} />;
}

it('restores theme and synchronizes both React switches', () => {
  localStorage.setItem('theme', 'dark');
  render(<><TopControls locale="ru" /><SecondTheme /></>);
  const secondToggle = screen.getByRole('checkbox', { name: 'Second theme' });
  const topToggle = screen.getByRole('checkbox', { name: 'Тёмная тема' });
  expect(topToggle).toBeChecked();
  expect(secondToggle).toBeChecked();
  expect(document.body).toHaveClass('theme-dark');
  fireEvent.click(topToggle);
  expect(secondToggle).not.toBeChecked();
  expect(localStorage.getItem('theme')).toBe('light');
  fireEvent.click(secondToggle);
  expect(topToggle).toBeChecked();
  expect(document.body).toHaveClass('theme-dark');
  expect(localStorage.getItem('theme')).toBe('dark');
});

it('changes language and has no profile button', () => {
  const language = vi.fn();
  window.addEventListener('profile-language-change', language, { once: true });
  const { rerender } = render(<TopControls locale="kk" />);
  fireEvent.click(screen.getByRole('button', { name: 'РУС' }));
  expect(language).toHaveBeenCalledOnce();
  expect(localStorage.getItem('profileLang')).toBe('ru');
  expect(document.documentElement.lang).toBe('ru');
  rerender(<TopControls locale="ru" />);
  expect(screen.getByRole('button', { name: 'РУС' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: 'ҚАЗ' })).toHaveAttribute('aria-pressed', 'false');
  expect(screen.queryByRole('button', { name: 'Открыть профиль' })).toBeNull();
});
