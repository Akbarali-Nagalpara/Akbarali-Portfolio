import Hero from '@/components/sections/Hero';
import Marquee from '@/components/sections/Marquee';
import Overview from '@/components/sections/Overview';
import Services from '@/components/sections/Services';
import Projects from '@/components/sections/Projects';
import Process from '@/components/sections/Process';
import About from '@/components/sections/About';
import FAQ from '@/components/sections/FAQ';
import FinalCTA from '@/components/sections/FinalCTA';

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <Overview />
      <Services />
      <Projects />
      <Process />
      <About />
      <FAQ />
      <FinalCTA />
    </>
  );
}
