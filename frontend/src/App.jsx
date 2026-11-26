import Header from './components/layout/Header.jsx';
import Footer from './components/layout/Footer.jsx';
import About from './components/sections/About.jsx';
import SkillsMarquee from './components/sections/SkillsMarquee.jsx';
import Experience from './components/sections/Experience.jsx';
import Projects from './components/sections/Projects.jsx';
import Education from './components/sections/Education.jsx';
import Contact from './components/sections/Contact.jsx';
import useReveal from './hooks/useReveal.js';

export default function App() {
  useReveal();
  return (
    <>
      <a className="skip" href="#contenido">Ir al contenido</a>
      <Header />
      <main id="contenido">
        <About />
        <SkillsMarquee />
        <Experience />
        <Projects />
        <Education />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
