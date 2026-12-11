import { useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';

// Composant racine : coquille du tableau de bord TaskBrief.
// La navigation latérale se replie derrière un voile sur mobile.
export default function App() {
  const [navOpen, setNavOpen] = useState(false);

  return (
    <div className="app">
      <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />
      <div
        className={`app__overlay${navOpen ? ' app__overlay--visible' : ''}`}
        onClick={() => setNavOpen(false)}
        aria-hidden="true"
      />
      <div className="app__main">
        <Header onOpenNav={() => setNavOpen(true)} />
        <main className="app__content">
          {/* Les indicateurs et la liste des tâches arrivent dans les prochains commits. */}
        </main>
      </div>
    </div>
  );
}
