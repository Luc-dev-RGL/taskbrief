import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadTasks, saveTasks } from './taskStorage.js';

const STORAGE_KEY = 'taskbrief.tasks.v1';
const BACKUP_KEY = 'taskbrief.tasks.v1.backup';
const originalLocalStorage = Object.getOwnPropertyDescriptor(window, 'localStorage');

const fallbackTasks = [
  {
    id: 'T-001',
    title: 'Tâche de repli',
    description: '',
    assigneeId: null,
    projectId: null,
    dueDate: '',
    priority: 'moyenne',
    status: 'a_faire',
  },
];

function createStorage(initial = {}) {
  const values = new Map(Object.entries(initial));

  return {
    getItem: vi.fn((key) => (values.has(key) ? values.get(key) : null)),
    setItem: vi.fn((key, value) => {
      values.set(key, String(value));
    }),
    removeItem: vi.fn((key) => {
      values.delete(key);
    }),
    clear: vi.fn(() => {
      values.clear();
    }),
    read(key) {
      return values.has(key) ? values.get(key) : null;
    },
  };
}

function installStorage(storage) {
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: storage,
  });
}

function validStoredTask(overrides = {}) {
  return {
    id: 'T-042',
    title: 'Tâche sauvegardée',
    description: 'Contenu restauré.',
    assigneeId: 'm1',
    projectId: 'p1',
    dueDate: '2026-12-24',
    priority: 'haute',
    status: 'en_cours',
    ...overrides,
  };
}

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  if (originalLocalStorage) {
    Object.defineProperty(window, 'localStorage', originalLocalStorage);
  } else {
    delete window.localStorage;
  }
});

describe('loadTasks', () => {
  it('retourne les tâches de repli lors de la première ouverture', () => {
    installStorage(createStorage());

    const loaded = loadTasks(fallbackTasks);

    expect(loaded).toBe(fallbackTasks);
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('restaure les tâches sauvegardées', () => {
    const task = validStoredTask();
    installStorage(createStorage({ [STORAGE_KEY]: JSON.stringify([task]) }));

    expect(loadTasks(fallbackTasks)).toEqual([task]);
  });

  it('conserve une liste vide volontairement sauvegardée', () => {
    installStorage(createStorage({ [STORAGE_KEY]: '[]' }));

    expect(loadTasks(fallbackTasks)).toEqual([]);
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('sauvegarde la valeur brute et revient au repli si le JSON est corrompu', () => {
    const storage = createStorage({ [STORAGE_KEY]: '{bad json' });
    installStorage(storage);

    expect(loadTasks(fallbackTasks)).toBe(fallbackTasks);
    expect(storage.read(BACKUP_KEY)).toBe('{bad json');
    expect(console.warn).toHaveBeenCalledTimes(1);
  });

  it('rejette un contenu JSON qui n’est pas un tableau', () => {
    const storage = createStorage({ [STORAGE_KEY]: '{"tasks":[]}' });
    installStorage(storage);

    expect(loadTasks(fallbackTasks)).toBe(fallbackTasks);
    expect(storage.read(BACKUP_KEY)).toBe('{"tasks":[]}');
  });

  it('rejette une tâche dont la structure est invalide', () => {
    const invalidTask = { id: 'T-001', title: 'Incomplète' };
    const raw = JSON.stringify([invalidTask]);
    const storage = createStorage({ [STORAGE_KEY]: raw });
    installStorage(storage);

    expect(loadTasks(fallbackTasks)).toBe(fallbackTasks);
    expect(storage.read(BACKUP_KEY)).toBe(raw);
  });

  it('rejette une tâche dont la date calendaire n’existe pas', () => {
    const invalidTask = validStoredTask({ dueDate: '2026-02-30' });
    const raw = JSON.stringify([invalidTask]);
    const storage = createStorage({ [STORAGE_KEY]: raw });
    installStorage(storage);

    expect(loadTasks(fallbackTasks)).toBe(fallbackTasks);
    expect(storage.read(BACKUP_KEY)).toBe(raw);
  });

  it('rejette une liste contenant des identifiants dupliqués', () => {
    const raw = JSON.stringify([
      validStoredTask(),
      validStoredTask({ title: 'Doublon' }),
    ]);
    const storage = createStorage({ [STORAGE_KEY]: raw });
    installStorage(storage);

    expect(loadTasks(fallbackTasks)).toBe(fallbackTasks);
    expect(storage.read(BACKUP_KEY)).toBe(raw);
  });

  it('revient au repli lorsque le stockage est inaccessible en lecture', () => {
    const storage = createStorage();
    storage.getItem.mockImplementation(() => {
      throw new Error('SecurityError simulée');
    });
    installStorage(storage);

    expect(loadTasks(fallbackTasks)).toBe(fallbackTasks);
    expect(console.warn).toHaveBeenCalledTimes(1);
  });
});

describe('saveTasks', () => {
  it('sérialise les tâches dans la clé attendue', () => {
    const storage = createStorage();
    installStorage(storage);

    saveTasks(fallbackTasks);

    expect(storage.setItem).toHaveBeenCalledWith(
      STORAGE_KEY,
      JSON.stringify(fallbackTasks),
    );
    expect(loadTasks([])).toEqual(fallbackTasks);
  });

  it('ne propage pas une erreur d’écriture', () => {
    const storage = createStorage();
    storage.setItem.mockImplementation(() => {
      throw new Error('QuotaExceededError simulée');
    });
    installStorage(storage);

    expect(() => saveTasks(fallbackTasks)).not.toThrow();
    expect(storage.read(STORAGE_KEY)).toBeNull();
    expect(console.warn).toHaveBeenCalledTimes(1);
  });

  it('continue le chargement si la copie de secours est elle aussi impossible', () => {
    const storage = createStorage({ [STORAGE_KEY]: 'invalide' });
    storage.setItem.mockImplementation(() => {
      throw new Error('Stockage plein');
    });
    installStorage(storage);

    expect(loadTasks(fallbackTasks)).toBe(fallbackTasks);
    expect(console.warn).toHaveBeenCalledTimes(1);
  });
});
