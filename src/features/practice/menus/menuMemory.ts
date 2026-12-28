import { moduleKeys, type ModuleKey } from './catalog';

/** The class and the module opened last on this device. */
export interface MenuMemory { grade: number; modules: Record<string, ModuleKey> }
const key = 'eduCorex.menu.v1';

export function readMenuMemory(storage: () => Storage): MenuMemory {
  try {
    const saved = JSON.parse(storage().getItem(key) ?? '{}');
    const modules = Object.entries(saved.modules ?? {}).filter(([, module]) => moduleKeys.includes(module as ModuleKey));
    return { grade: [0, 1, 2, 3, 4].includes(saved.grade) ? saved.grade : 0, modules: Object.fromEntries(modules) as MenuMemory['modules'] };
  } catch { return { grade: 0, modules: {} }; }
}
export function saveMenuMemory(storage: () => Storage, memory: MenuMemory) {
  try { storage().setItem(key, JSON.stringify(memory)); } catch { /* The choice lasts until the page is closed. */ }
}
