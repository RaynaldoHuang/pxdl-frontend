import HeroCarousel from "@/components/HeroCarousel";
import Navbar from "@/components/Navbar";

export default function HomePage() {
    return (
        <main className="min-h-screen bg-white text-[#12211c]">
            <Navbar />
            <HeroCarousel />
        </main>
    );
}
