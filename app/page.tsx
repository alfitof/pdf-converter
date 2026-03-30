import Header from "@/components/Header";
import ModeSelector from "@/components/ModeSelector";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="relative z-10 flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 flex flex-col items-center px-4 pb-16 pt-6">
        <ModeSelector />
      </main>
      <Footer />
    </div>
  );
}
