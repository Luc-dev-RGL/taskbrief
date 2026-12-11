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

// Une échéance vide est autorisée. Sinon, le format ISO YYYY-MM-DD et
// l'existence réelle de la date sont vérifiés : 2025-02-29 ou
// 2026-04-31 sont par exemple refusées.
function isValidDueDate(value) {
  if (typeof value !== 'string') return false;
  if (value === '') return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

// Une tâche sauvegardée doit respecter la structure produite par
// l'application : références nulles possibles, échéance vide possible.
function isValidTask(task) {
  if (!task || typeof task !== 'object' || Array.isArray(task)) return false;
  if (typeof task.id !== 'string' || !/^T-\d+$/.test(task.id)) return false;
  if (typeof task.title !== 'string' || !task.title.trim()) return false;
  if (typeof task.description !== 'string') return false;
  if (task.assigneeId !== null && typeof task.assigneeId !== 'string') return false;
  if (task.projectId !== null && typeof task.projectId !== 'string') return false;
  if (!isValidDueDate(task.dueDate)) return false;
  if (!PRIORITIES.has(task.priority)) return false;
  if (!STATUSES.has(task.status)) return false;
  return true;
}

// Les identifiants servent de clés React et de cible aux opérations
// CRUD : deux tâches ne peuvent pas partager le même identifiant.
function hasUniqueTaskIds(tasks) {
  return new Set(tasks.map((task) => task.id)).size === tasks.length;
}

function isValidTaskList(value) {
  return (
    Array.isArray(value) &&
    value.every(isValidTask) &&
    hasUniqueTaskIds(value)
  );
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

// Lecture effectuée au montage. En développement, StrictMode peut
// appeler deux fois l'initialiseur paresseux de App.jsx : la lecture
// reste donc pure, et la copie de secours éventuelle est idempotente.
// `raw === null` distingue l'absence de données d'une liste vide
// volontairement sauvegardée (`[]`).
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
