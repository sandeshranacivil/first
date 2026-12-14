import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '../sections/Hero';
import ProfileCard from '../components/ProfileCard';
import { About, Highlights, Projects, ResearchCard } from '../sections/Primary';
import { Contact, Education, Experience, Publications, Skills } from '../sections/Secondary';

export default function Home() {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 80);
    return () => clearTimeout(t);
  }, [hash]);

  return (
    <>
      <Hero />
      <div className="container grid items-start gap-8 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-24"><ProfileCard /></div>
        <div className="min-w-0 space-y-8">
          <About />
          <Highlights />
          <ResearchCard />
          <Projects />
          <Experience />
          <Skills />
          <Education />
          <Publications />
          <Contact />
        </div>
      </div>
    </>
  );
}
