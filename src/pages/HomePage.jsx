import Hero from "../components/Hero";
import Partners from "../components/Partners";
import Residences from "../components/Residences";
import WhyChooseUs from "../components/WhyChooseUs";
import Testimonials from "../components/Testimonials";
import HelpSection from "../components/HelpSection";

export default function HomePage({ section }) {
  const handleSearch = ({ location, type, price }) => {
    const params = new URLSearchParams();
    if (location.trim()) params.set("q", location.trim());
    if (type && type !== "Semua tipe") params.set("category", type.toLowerCase());
    if (price && price !== "Semua harga") params.set("price", price);
    window.location.hash = `#/products${params.toString() ? `?${params}` : ""}`;
  };

  return (
    <div className="min-h-screen bg-white">
      <main>
        <Hero onSearch={handleSearch} />
        <Partners />
        <Residences />
        <WhyChooseUs />
        <Testimonials />
        <HelpSection highlight={section === "contact"} />
      </main>
    </div>
  );
}
