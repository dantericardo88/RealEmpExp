import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function Order() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container py-20">
        <h1 className="font-display text-4xl font-bold text-[oklch(0.22_0.04_50)] mb-4">Order Now</h1>
        <p className="font-body text-lg text-[oklch(0.42_0.04_55)] mb-8">Choose your preferred way to order:</p>
        <div className="flex flex-wrap gap-4">
          <a href="https://www.ubereats.com/ca/store/real-empanada" target="_blank" rel="noopener noreferrer" className="btn-gold">Order on UberEats</a>
          <a href="https://www.doordash.com/store/real-empanada" target="_blank" rel="noopener noreferrer" className="btn-gold">Order on DoorDash</a>
        </div>
      </main>
      <Footer />
    </div>
  );
}
