import { useState } from "react";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Badge } from "@/components/ui/badge";
import { Flame, Leaf, Baby, ShieldCheck, Star, ExternalLink } from "lucide-react";

const CATEGORIES = [
  { value: "all", label: "All Items" },
  { value: "empanada", label: "Empanadas" },
  { value: "salsa", label: "Salsas" },
  { value: "popsicle", label: "Paletas" },
  { value: "chicharron", label: "Chicharrón" },
  { value: "precooked", label: "Pre-Cooked" },
];

const FILTERS = [
  { key: "isVegetarian", label: "Vegetarian", icon: Leaf, color: "bg-green-100 text-green-700 border-green-200" },
  { key: "isKidFriendly", label: "Kid Friendly", icon: Baby, color: "bg-blue-100 text-blue-700 border-blue-200" },
  { key: "isGlutenFree", label: "Gluten Free", icon: ShieldCheck, color: "bg-purple-100 text-purple-700 border-purple-200" },
  { key: "isHalal", label: "Halal", icon: ShieldCheck, color: "bg-teal-100 text-teal-700 border-teal-200" },
];

const SPICE_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  mild:   { label: "Mild",   color: "text-green-600",  bg: "bg-green-50" },
  medium: { label: "Medium", color: "text-yellow-600", bg: "bg-yellow-50" },
  hot:    { label: "Hot",    color: "text-orange-600", bg: "bg-orange-50" },
  fire:   { label: "Fire",   color: "text-red-600",    bg: "bg-red-50" },
};

const FLAVOUR_EMOJI: Record<string, string> = {
  beef: "🥩", chicken: "🍗", pork: "🐷", spinach: "🌿", cheese: "🧀",
  mushroom: "🍄", potato: "🥔", shrimp: "🍤", corn: "🌽", salsa: "🫙",
  popsicle: "🍦", chicharron: "🥓",
};

function getEmoji(name: string): string {
  const lower = name.toLowerCase();
  for (const [key, emoji] of Object.entries(FLAVOUR_EMOJI)) {
    if (lower.includes(key)) return emoji;
  }
  return "🫓";
}

export default function Menu() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  const { data: products, isLoading } = trpc.products.list.useQuery(
    activeCategory !== "all" ? { category: activeCategory } : undefined
  );

  const toggleFilter = (key: string) => {
    setActiveFilters(prev =>
      prev.includes(key) ? prev.filter(f => f !== key) : [...prev, key]
    );
  };

  const filtered = (products ?? []).filter(p => {
    if (activeFilters.length === 0) return true;
    return activeFilters.every(f => (p as any)[f]);
  });

  const empanadas = filtered.filter(p => p.category === "empanada");
  const salsas = filtered.filter(p => p.category === "salsa");
  const others = filtered.filter(p => !["empanada", "salsa"].includes(p.category));

  return (
    <div className="min-h-screen bg-[#FEFAF4]">
      <Navbar />

      {/* Hero */}
      <section className="py-14 bg-gradient-to-b from-[#FFF8EE] to-[#FEFAF4] text-center">
        <div className="max-w-3xl mx-auto px-4">
          <Badge className="mb-3 bg-amber-100 text-amber-800 border-amber-200">Our Menu</Badge>
          <h1 className="font-playfair text-4xl md:text-5xl font-bold text-[#1C1008] mb-4">
            Handcrafted with Love
          </h1>
          <p className="text-lg text-[#5C3D1E] max-w-xl mx-auto">
            Every empanada is made fresh daily using authentic Colombian recipes.
            Gluten-free dough, halal-certified meats, and bold flavours that transport you straight to Bogotá.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            {[
              { icon: ShieldCheck, color: "text-teal-600", label: "Halal Certified" },
              { icon: ShieldCheck, color: "text-purple-600", label: "Gluten Free Dough" },
              { icon: Star, color: "text-amber-500", label: "Made Fresh Daily" },
              { icon: Leaf, color: "text-green-600", label: "Vegetarian Options" },
            ].map(({ icon: Icon, color, label }) => (
              <span key={label} className="flex items-center gap-1.5 text-sm text-[#5C3D1E] bg-white border border-amber-200 rounded-full px-3 py-1.5">
                <Icon className={`w-4 h-4 ${color}`} /> {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 pb-16">
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {CATEGORIES.map(cat => (
            <button
              key={cat.value}
              onClick={() => setActiveCategory(cat.value)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeCategory === cat.value
                  ? "bg-[#C8860A] text-white shadow-sm"
                  : "bg-white border border-amber-200 text-[#5C3D1E] hover:border-amber-400"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Dietary Filters */}
        <div className="flex flex-wrap gap-2 mb-8">
          <span className="text-sm text-[#8B6914] self-center mr-1">Filter:</span>
          {FILTERS.map(({ key, label, icon: Icon, color }) => (
            <button
              key={key}
              onClick={() => toggleFilter(key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                activeFilters.includes(key)
                  ? color + " shadow-sm"
                  : "bg-white border-gray-200 text-gray-500 hover:border-gray-300"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-[#8B6914]">
            <p className="text-lg">No items match your filters</p>
            <button onClick={() => setActiveFilters([])} className="mt-3 text-amber-600 underline text-sm">Clear filters</button>
          </div>
        ) : (
          <>
            {/* Empanadas */}
            {empanadas.length > 0 && (
              <section className="mb-12">
                <h2 className="font-playfair text-2xl font-bold text-[#1C1008] mb-6 flex items-center gap-2">
                  🫓 Empanadas
                  <span className="text-sm font-normal text-[#8B6914] font-sans">— from $4.25 each</span>
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {empanadas.map(product => {
                    const spice = SPICE_CONFIG[product.spiceLevel ?? "mild"];
                    return (
                      <div key={product.id} className={`bg-white rounded-2xl border border-amber-100 overflow-hidden hover:shadow-md transition-shadow ${product.isSoldOut ? "opacity-60" : ""}`}>
                        <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-8 flex items-center justify-center text-5xl">
                          {getEmoji(product.name)}
                        </div>
                        <div className="p-4">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <h3 className="font-playfair font-bold text-[#1C1008]">{product.name}</h3>
                            <span className="text-sm font-semibold text-[#C8860A] whitespace-nowrap">
                              ${(product.priceCents / 100).toFixed(2)}
                            </span>
                          </div>
                          <p className="text-xs text-[#8B6914] mb-3 line-clamp-2">{product.shortDescription}</p>
                          <div className="flex flex-wrap gap-1">
                            {product.spiceLevel && (
                              <span className={`text-xs px-2 py-0.5 rounded-full ${spice.bg} ${spice.color} flex items-center gap-0.5`}>
                                <Flame className="w-3 h-3" /> {spice.label}
                              </span>
                            )}
                            {product.isVegetarian && <Badge className="text-xs bg-green-100 text-green-700 border-0">Veg</Badge>}
                            {product.isVegan && <Badge className="text-xs bg-green-100 text-green-700 border-0">Vegan</Badge>}
                            {product.isKidFriendly && <Badge className="text-xs bg-blue-100 text-blue-700 border-0 flex items-center gap-0.5"><Baby className="w-3 h-3" />Kids</Badge>}
                            {product.isGlutenFree && <Badge className="text-xs bg-purple-100 text-purple-700 border-0">GF</Badge>}
                            {product.isHalal && <Badge className="text-xs bg-teal-100 text-teal-700 border-0">Halal</Badge>}
                            {product.isPopular && <Badge className="text-xs bg-amber-100 text-amber-700 border-0 flex items-center gap-0.5"><Star className="w-3 h-3" />Popular</Badge>}
                            {product.isSoldOut && <Badge className="text-xs bg-red-100 text-red-700 border-0">Sold Out</Badge>}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Salsas */}
            {salsas.length > 0 && (
              <section className="mb-12">
                <h2 className="font-playfair text-2xl font-bold text-[#1C1008] mb-6">🫙 House Salsas</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {salsas.map(product => (
                    <div key={product.id} className="bg-white rounded-2xl border border-amber-100 p-4 hover:shadow-md transition-shadow">
                      <div className="text-3xl mb-2">🫙</div>
                      <h3 className="font-playfair font-bold text-[#1C1008] mb-1">{product.name}</h3>
                      <p className="text-xs text-[#8B6914] mb-2">{product.shortDescription}</p>
                      <span className="text-sm font-semibold text-[#C8860A]">${(product.priceCents / 100).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Other items */}
            {others.length > 0 && (
              <section className="mb-12">
                <h2 className="font-playfair text-2xl font-bold text-[#1C1008] mb-6">🍦 More Favourites</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {others.map(product => (
                    <div key={product.id} className="bg-white rounded-2xl border border-amber-100 p-4 hover:shadow-md transition-shadow">
                      <div className="text-3xl mb-2">{getEmoji(product.name)}</div>
                      <h3 className="font-playfair font-bold text-[#1C1008] mb-1">{product.name}</h3>
                      <p className="text-xs text-[#8B6914] mb-2">{product.shortDescription}</p>
                      <span className="text-sm font-semibold text-[#C8860A]">${(product.priceCents / 100).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* Bulk Pricing Banner */}
        <div className="mt-8 p-8 bg-[#1C1008] rounded-2xl text-white text-center">
          <h3 className="font-playfair text-2xl font-bold mb-2">Bulk & Wholesale Pricing</h3>
          <p className="text-amber-200 mb-2">
            Order 100+ empanadas at just <strong className="text-amber-400">$2.25 each</strong> — perfect for corporate events, catering, and food service.
          </p>
          <p className="text-amber-300 text-sm mb-5">Sysco Canada partner · Available frozen for food service operators</p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href="/catering" className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-6 py-2.5 rounded-full text-sm font-semibold transition-colors">
              Inquire About Catering
            </a>
            <a href="https://order.realempanada.com" target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-amber-400 text-amber-400 hover:bg-amber-400 hover:text-[#1C1008] px-6 py-2.5 rounded-full text-sm font-semibold transition-colors">
              Order Online <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Delivery Platforms */}
        <div className="mt-8 p-6 bg-white rounded-2xl border border-amber-200 text-center">
          <h3 className="font-playfair text-xl font-bold text-[#1C1008] mb-2">Order for Delivery</h3>
          <p className="text-[#8B6914] text-sm mb-4">Available on all major delivery platforms</p>
          <div className="flex flex-wrap justify-center gap-3">
            {[
              { name: "UberEats", url: "https://www.ubereats.com/ca/store/real-empanada", color: "bg-black text-white" },
              { name: "DoorDash", url: "https://www.doordash.com/store/real-empanada", color: "bg-red-600 text-white" },
              { name: "Ritual", url: "https://ritual.co/order/real-empanada", color: "bg-orange-500 text-white" },
              { name: "SkipTheDishes", url: "https://www.skipthedishes.com/real-empanada", color: "bg-yellow-400 text-black" },
            ].map(({ name, url, color }) => (
              <a key={name} href={url} target="_blank" rel="noopener noreferrer"
                className={`px-5 py-2 rounded-full text-sm font-semibold ${color} hover:opacity-90 transition-opacity`}>
                {name}
              </a>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
