import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Partners from "../components/Partners";
import Residences from "../components/Residences";
import WhyChooseUs from "../components/WhyChooseUs";
import Testimonials from "../components/Testimonials";
import HelpSection from "../components/HelpSection";
import Footer from "../components/Footer";
import { useScrolled } from "../hooks";

export default function HomePage() {
  const scrolled = useScrolled();

  const handleSearch = () => {
    document.getElementById("residences")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar scrolled={scrolled} />
      <main>
        <Hero onSearch={handleSearch} />
        <Partners />
        <Residences />
        <WhyChooseUs />
        <Testimonials />
        <HelpSection />
      </main>
      <Footer />
    </div>
  );
}
