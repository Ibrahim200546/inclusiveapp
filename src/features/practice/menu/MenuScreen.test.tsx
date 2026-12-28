import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useSyncExternalStore } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CurriculumPlayback } from '../curriculum/playback';
import { createCurriculumProgress } from '../curriculum/progress';
import { createCurriculumStore, type CurriculumStore } from '../curriculum/store';
import type { Lesson } from '../curriculum/types';
import curriculum from '../data/curriculum.json';
import { soundLibrary } from '../data/soundLibrary';
import { catalogItems, type ModuleKey } from '../menus/catalog';
import { createGradeMenus } from '../menus/definitions';
import { installAccessibility } from '../settings/accessibility';
import { LanguageToggle, SettingsMenu } from './MenuControls';
import { MenuScreen } from './MenuScreen';

const lessons = curriculum.lessons as unknown as Lesson[], menus = createGradeMenus(soundLibrary);
beforeEach(() => { window.scrollTo = vi.fn(); });
afterEach(() => {
  cleanup(); localStorage.clear();
  document.body.className = ''; document.documentElement.className = '';
  installAccessibility();
});

function setup(locale: 'kk' | 'ru' = 'ru') {
  const modules: Record<number, ModuleKey> = {}, openActivity = vi.fn(), navigate = vi.fn();
  const player: CurriculumPlayback = { play: vi.fn(() => Promise.resolve('ended' as const)), stop: vi.fn(), pause: vi.fn(), resume: vi.fn() };
  const store: CurriculumStore = createCurriculumStore({ lessons, player, progress: createCurriculumProgress(() => localStorage), navigate, openActivity,
    items: grade => catalogItems(grade, lessons, menus), selectGrade: grade => store.showGrade(grade),
    recallModule: grade => modules[grade], rememberModule: (grade, module) => { modules[grade] = module; },
    reward: () => {}, error: vi.fn(), getLearner: () => null, getLocale: () => locale });
  const alphabet = { letter: vi.fn().mockResolvedValue('ended'), word: vi.fn().mockResolvedValue('ended'), stop: vi.fn() };
  function Menu({ active }: { active: boolean }) {
    return <MenuScreen store={store} snapshot={useSyncExternalStore(store.subscribe, store.getSnapshot)} active={active} alphabet={alphabet} />;
  }
  return { store, openActivity, navigate, Menu, ...render(<Menu active />) };
}

describe('menu screen', () => {
  it('fades the tasks in only when another section opens', () => {
    const { container } = setup();
    const tasks = () => container.querySelector('#curriculum-lessons')!;
    expect(tasks()).not.toHaveClass('menu-enter');
    fireEvent.click(screen.getByRole('button', { name: 'Произносим' }));
    expect(tasks()).toHaveClass('menu-enter');
    fireEvent.animationEnd(tasks());
    expect(tasks()).not.toHaveClass('menu-enter');
    fireEvent.click(screen.getByRole('button', { name: 'Произносим' }));
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'а' } });
    expect(tasks()).not.toHaveClass('menu-enter');
  });

  it('shows the class, its modules and every task of the open module together', () => {
    const { container } = setup();
    expect(screen.getByRole('button', { name: '0–1' })).toHaveAttribute('aria-pressed', 'true');
    const nav = within(screen.getByRole('navigation', { name: 'Разделы' }));
    expect(nav.getAllByRole('button')).toHaveLength(9);
    fireEvent.click(nav.getByRole('button', { name: 'Произносим' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Произносим');
    expect(screen.getAllByRole('heading', { level: 2 }).map(heading => heading.textContent)).toEqual(expect.arrayContaining(['Гласные', 'Согласные']));
    expect(container.querySelectorAll('.menu-pair .menu-vowel').length).toBeGreaterThan(0);
  });
  it('keeps the open module of each class', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Математика' }));
    fireEvent.click(screen.getByRole('button', { name: '3' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Слушаем');
    fireEvent.click(screen.getByRole('button', { name: '0–1' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Математика');
  });
  it('opens a task and returns focus to it', () => {
    const { container, openActivity, rerender, Menu } = setup();
    const task = container.querySelector<HTMLButtonElement>('[data-activity="g0Task3"]')!;
    fireEvent.click(task);
    expect(openActivity).toHaveBeenCalledWith(expect.objectContaining({ id: 'g0Task3' }));
    rerender(<Menu active={false} />); rerender(<Menu active />);
    expect(task).toHaveFocus();
  });
  it('searches the whole class and explains an empty result', () => {
    const { container } = setup();
    const search = screen.getByRole('searchbox');
    fireEvent.change(search, { target: { value: 'Лягушка' } });
    expect(container.querySelectorAll('[data-catalog-key]')).toHaveLength(1);
    expect(screen.getByText('Речь', { selector: 'small' })).toBeInTheDocument();
    fireEvent.change(search, { target: { value: 'zzz' } });
    expect(screen.getByRole('status')).toHaveTextContent('Найдено: 0');
    fireEvent.click(screen.getByRole('button', { name: 'Речь' }));
    expect(search).toHaveValue('');
  });
  it('offers the second variant of a lesson on the card of the first', () => {
    const { container, store } = setup();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '' } });
    const second = store.getSnapshot().catalog.items.find(item => item.id.endsWith('-variant-1') && !/^pair/.test(item.id))!;
    act(() => store.selectModule(second.module));
    const button = container.querySelector(`[data-lesson="${second.id}"]`)!;
    expect(button).toHaveTextContent('2');
    expect(button.closest('.menu-card')!.querySelector('.menu-card-open')).toHaveAttribute('data-catalog-key', second.id.replace('-variant-1', ''));
  });
  it('shows no completion marks and opens the alphabet', () => {
    const { container } = setup('kk');
    expect(container).not.toHaveTextContent('✓');
    fireEvent.click(screen.getByRole('button', { name: 'Әліппе' }));
    expect(container.querySelectorAll('.alippe-item')).toHaveLength(42);
    expect(container.querySelector('.alippe-collapse-toggle')).toBeNull();
  });
});

describe('menu controls', () => {
  it('switches the language and gives up its ids while hidden', () => {
    const { container, rerender } = render(<LanguageToggle locale="kk" active />);
    fireEvent.click(screen.getByRole('button', { name: 'РУС' }));
    expect(localStorage.getItem('locale')).toBe('ru');
    expect(container.querySelector('#top-lang-btn-ru')).not.toBeNull();
    // The exercise screens' TopControls own these ids while the menu is hidden.
    rerender(<LanguageToggle locale="ru" active={false} />);
    expect(container.querySelector('#top-lang-btn-ru, #top-lang-btn-kk')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'ҚАЗ' }));
  });
  it('opens settings with theme and accessibility switches that persist', () => {
    const { rerender } = render(<SettingsMenu locale="ru" active buttonId="settings" />);
    const button = screen.getByRole('button', { name: 'Настройки' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    const panel = screen.getByRole('dialog', { name: 'Настройки' });

    const theme = screen.getByRole('checkbox', { name: 'Тёмная тема' });
    expect(theme).toHaveFocus();
    fireEvent.click(theme);
    expect(document.body).toHaveClass('theme-dark');
    expect(localStorage.getItem('theme')).toBe('dark');

    const large = screen.getByRole('switch', { name: /Крупный текст/ });
    const contrast = screen.getByRole('switch', { name: /Высокий контраст/ });
    const calm = screen.getByRole('switch', { name: /Без анимации/ });
    expect([large, contrast, calm].map(option => option.getAttribute('aria-checked'))).toEqual(['false', 'false', 'false']);
    fireEvent.click(large);
    fireEvent.click(calm);
    expect(large).toHaveAttribute('aria-checked', 'true');
    expect(document.documentElement).toHaveClass('sv-large-text', 'sv-calm-motion');
    expect(document.documentElement).not.toHaveClass('sv-high-contrast');
    expect(JSON.parse(localStorage.getItem('practiceAccessibility')!)).toEqual({ largeText: true, highContrast: false, calmMotion: true });

    // Escape closes and returns focus; leaving the screen closes it too.
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(panel).not.toBeInTheDocument();
    expect(button).toHaveFocus();
    fireEvent.click(button);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    fireEvent.click(button);
    rerender(<SettingsMenu locale="ru" active={false} buttonId="settings" />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
