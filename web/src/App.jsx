import { useState } from 'react';
import { tasks as initialTasks } from './data/tasks.js';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import StatsGrid from './components/dashboard/StatsGrid.jsx';
import TasksSection from './components/tasks/TasksSection.jsx';

// Composant racine : coquille du tableau de bord TaskBrief.
// La navigation latérale se replie derrière un voile sur mobile.
// La liste des tâches vit ici, au plus près de tous ses consommateurs
// (statistiques, navigation, section tâches) : créer, modifier ou
// supprimer une tâche met immédiatement à jour l'ensemble du tableau
// de bord.
export default function App() {
  const [navOpen, setNavOpen] = useState(false);
  const [tasks, setTasks] = useState(initialTasks);

  // Création : ajoute la nouvelle tâche à la liste en mémoire.
  const handleAddTask = (task) => {
    setTasks((current) => [...current, task]);
  };

  // Modification : remplace la tâche par sa nouvelle version en la
  // reconnaissant à son identifiant, qui reste stable. Statistiques,
  // filtres et tri dérivent de cette liste et se recalculent seuls.
  const handleEditTask = (updatedTask) => {
    setTasks((current) =>
      current.map((task) => (task.id === updatedTask.id ? updatedTask : task)),
    );
  };

  // Suppression : retire la tâche de la liste en la reconnaissant à son
  // identifiant. Statistiques, compteurs et filtres se recalculent seuls.
  const handleDeleteTask = (task) => {
    setTasks((current) => current.filter((item) => item.id !== task.id));
  };

  return (
    <div className="app">
      <Sidebar open={navOpen} onClose={() => setNavOpen(false)} tasks={tasks} />
      <div
        className={`app__overlay${navOpen ? ' app__overlay--visible' : ''}`}
        onClick={() => setNavOpen(false)}
        aria-hidden="true"
      />
      <div className="app__main">
        <Header onOpenNav={() => setNavOpen(true)} />
        <main className="app__content">
          <StatsGrid tasks={tasks} />
          <TasksSection
            tasks={tasks}
            onAddTask={handleAddTask}
            onEditTask={handleEditTask}
            onDeleteTask={handleDeleteTask}
          />
        </main>
      </div>
    </div>
  );
}
