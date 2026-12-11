// ============================================================
// Persistance locale des tâches (Web Storage).
// L'état de référence reste `tasks` dans App.jsx : ce module ne fait
// que sérialiser/désérialiser cet état et ne fusionne jamais les
// données sauvegardées avec les tâches fictives initiales.
// ============================================================

const STORAGE_KEY = 'taskbrief.tasks.v1';
const BACKUP_KEY = 'taskbrief.tasks.v1.backup';

// Valeurs autorisées par le modèle de tâche (data/tasks.js, TaskModal).
const PRIORITIES = new Set(['basse', 'moyenne', 'haute', 'urgente']);
const STATUSES = new Set(['a_faire', 'en_cours', 'terminee', 'en_retard']);

// Une tâche sauvegardée doit respecter la structure produite par
// l'application : références nulles possibles, échéance vide possible.
function isValidTask(task) {
  if (!task || typeof task !== 'object' || Array.isArray(task)) return false;
  if (typeof task.id !== 'string' || !/^T-\d+$/.test(task.id)) return false;
  if (typeof task.title !== 'string' || !task.title.trim()) return false;
  if (typeof task.description !== 'string') return false;
  if (task.assigneeId !== null && typeof task.assigneeId !== 'string') return false;
  if (task.projectId !== null && typeof task.projectId !== 'string') return false;
  if (typeof task.dueDate !== 'string') return false;
  if (task.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(task.dueDate)) return false;
  if (!PRIORITIES.has(task.priority)) return false;
  if (!STATUSES.has(task.status)) return false;
  return true;
}

function isValidTaskList(value) {
  return Array.isArray(value) && value.every(isValidTask);
}

// La valeur brute est conservée pour analyse avant que l'effet de
// sauvegarde de App.jsx ne remplace la clé principale par les données
// initiales. Un échec de cette copie ne doit jamais bloquer le chargement.
function backupRawValue(raw) {
  try {
    window.localStorage.setItem(BACKUP_KEY, raw);
  } catch {
    // Stockage indisponible ou plein : la copie de secours est facultative.
  }
}

// Lecture unique au montage. `raw === null` distingue l'absence de
// données d'une liste vide volontairement sauvegardée (`[]`).
export function loadTasks(fallbackTasks) {
  let raw;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    console.warn(
      '[TaskBrief] Stockage local inaccessible, les tâches restent en mémoire.',
      error,
    );
    return fallbackTasks;
  }

  if (raw === null) return fallbackTasks;

  try {
    const parsed = JSON.parse(raw);
    if (!isValidTaskList(parsed)) {
      throw new Error('Structure de tâches invalide.');
    }
    return parsed;
  } catch (error) {
    backupRawValue(raw);
    console.warn(
      '[TaskBrief] Données locales illisibles, retour aux tâches initiales.',
      error,
    );
    return fallbackTasks;
  }
}

// Écriture après chaque évolution de la liste. Une erreur (quota,
// stockage bloqué) est signalée mais ne bloque pas l'application.
export function saveTasks(tasks) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.warn(
      '[TaskBrief] Sauvegarde locale impossible, les tâches restent en mémoire.',
      error,
    );
  }
}
