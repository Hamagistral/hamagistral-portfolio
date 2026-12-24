import { Nav } from "@/components/Nav";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { ComputerSection } from "@/components/sections/ComputerSection";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      <div className="bg-space" aria-hidden="true" />
      <Nav />
      <main className="flex-1">
        <Hero />
        <About />
        <ComputerSection />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
