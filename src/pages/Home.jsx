import Hero from '../components/Hero.jsx';
import Ecosystem from '../components/Ecosystem.jsx';
import { VerticalsGrid, VisionBand, CtaBand } from '../components/Sections.jsx';

export default function Home() {
  return (
    <>
      <Hero />
      <VerticalsGrid />
      <VisionBand />
      <Ecosystem />
      <CtaBand />
    </>
  );
}
