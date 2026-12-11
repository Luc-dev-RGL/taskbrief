import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Features from './components/Features.jsx';
import Footer from './components/Footer.jsx';

// Composant racine : assemble les sections de la page d'accueil.
export default function App() {
  return (
    <div className="app">
      <Header />
      <main className="app-main">
        <Hero />
        <Features />
      </main>
      <Footer />
    </div>
  );
}
