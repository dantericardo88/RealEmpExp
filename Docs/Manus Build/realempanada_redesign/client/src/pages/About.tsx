import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Badge } from "@/components/ui/badge";
import { Heart, Award, Users, Leaf, ShieldCheck, Star } from "lucide-react";
import { Link } from "wouter";

const LOGO_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/logo-horizontal-light_1383c358.png";

// Real brand photos — all from realempanada.com
const PHOTOS = {
  storefront: "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/storefront_team_beaches_2bf34462.jpeg",
  empanadasHero: "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/hero_richard_eating_35b4fd5f.jpeg",
  packaging: "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/empanada_fresh_b87261e3.jpg",
  colombiana: "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/team_photo_33e34ffc.jpg",
  salsaJars: "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/salsa_jars_d3299826.png",
  empanadasHome: "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/empanada_home_eb41702e.jpg",
};

const MILESTONES = [
  {
    year: "Age 13",
    title: "The Recipe Is Born",
    desc: "Growing up at Motivos, his parents' restaurant in Toronto, Richard combined two competing chefs' recipes into what customers called the best empanadas they'd ever eaten.",
  },
  {
    year: "2012",
    title: "Motivos Closes",
    desc: "Richard's parents close Motivos. He goes corporate, but the requests never stop. Friends, family, and former Motivos regulars keep asking: 'When are you making empanadas again?'",
  },
  {
    year: "2019",
    title: "Real Empanada Is Born",
    desc: "Richard answers the call. Real Empanada launches at Toronto farmers markets. The same recipe. The same love. The community falls in love all over again.",
  },
  {
    year: "Now",
    title: "Growing the Royal Family",
    desc: "From our kitchen at 4190 Steeles Ave W, Unit B9 in Woodbridge, we serve the GTA and beyond — through our storefront, delivery platforms, catering, Sysco Canada wholesale, and weekly subscription boxes.",
  },
];

const VALUES = [
  {
    icon: Heart,
    title: "Family Recipe, Family Business",
    desc: "Every empanada is made from the same recipe Richard perfected at age 13 — the one that made customers at Motivos say 'best they'd ever eaten.'",
  },
  {
    icon: Leaf,
    title: "Fresh Daily, Never Frozen",
    desc: "We never freeze our fresh empanadas. Each batch is hand-crafted the morning of, using locally sourced ingredients.",
  },
  {
    icon: ShieldCheck,
    title: "Certified Quality",
    desc: "Halal-certified meats, gluten-free corn masa dough, and rigorous food safety standards — because everyone deserves to eat well.",
  },
  {
    icon: Award,
    title: "Authentic Colombian Recipes",
    desc: "Our recipes carry the tradition of authentic Colombian empanadas. No shortcuts, no compromises — the real deal.",
  },
  {
    icon: Users,
    title: "Community First",
    desc: "We're proud to be part of the Woodbridge community. Local ingredients, local staff, and a deep commitment to the people we serve.",
  },
  {
    icon: Star,
    title: "Royal Standard",
    desc: "We believe everyone deserves to eat like royalty. That's why we put the same care into every single empanada.",
  },
];

export default function About() {
  return (
    <div className="min-h-screen bg-[#FEFAF4]">
      <Navbar />

      {/* Hero — full-width photo with overlay */}
      <section className="relative h-[60vh] min-h-[420px] overflow-hidden">
        <img
          src={PHOTOS.empanadasHero}
          alt="Real Empanada — golden cornmeal pastry"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1008]/80 via-[#1C1008]/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16 max-w-3xl">
          <Badge className="mb-3 bg-amber-400/20 text-amber-200 border-amber-400/30 backdrop-blur-sm">Our Story</Badge>
          <h1 className="font-playfair text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
            Three Generations.<br />One Recipe.<br />The Real Deal.
          </h1>
          <p className="text-amber-100 text-lg leading-relaxed max-w-xl">
            Real Empanada isn't a brand invented in a boardroom. It started in a family kitchen — and it's still made the same way today.
          </p>
        </div>
      </section>

      {/* Founder Story — editorial split layout */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-start">

            {/* Left — story text */}
            <div className="md:sticky md:top-24">
              <Badge className="mb-4 bg-amber-100 text-amber-800 border-amber-200">The Founder</Badge>
              <h2 className="font-playfair text-3xl md:text-4xl font-bold text-[#1C1008] mb-6 leading-tight">
                It started at his parents' restaurant
              </h2>
              <div className="space-y-5 text-[#5C3D1E] leading-relaxed">
                <p>
                  Richard Porras grew up in the kitchen at <strong>Motivos</strong>, his parents' family
                  restaurant in Toronto. As a young boy, he worked alongside two competing chefs —
                  each with their own closely guarded family recipe for Colombian empanadas.
                </p>
                <p>
                  One Saturday, when Richard was just 13, both chefs called in sick. His father
                  turned to him: <em>"You're up."</em> Instead of picking one recipe, Richard did
                  something no one expected — he combined the best of both.
                </p>
                <p>
                  Customers that night called them <em>"the best empanadas they'd ever eaten."</em>{" "}
                  From that day forward, Richard was Motivos' empanada maker. He called his
                  creation <strong>"Richard's Super Empanada."</strong>
                </p>
                <p>
                  When Motivos closed in 2012, Richard moved into corporate life. But the requests
                  kept coming — friends, former customers, colleagues. Everyone wanted those empanadas.
                  After a standout summer at Toronto's farmers markets in 2019, he made his decision:
                  leave corporate behind and dedicate himself to the craft full-time.
                </p>
              </div>
              <blockquote className="mt-8 border-l-4 border-amber-400 pl-5 italic text-[#8B6914]">
                "I want every family to experience the empanadas I grew up making — the real deal."
                <footer className="mt-2 text-sm font-semibold text-[#5C3D1E] not-italic">— Richard Porras, Founder</footer>
              </blockquote>

              {/* Stat row */}
              <div className="mt-8 grid grid-cols-3 gap-4">
                {[
                  { num: "16+", label: "Flavours" },
                  { num: "3", label: "Generations" },
                  { num: "2019", label: "Founded" },
                ].map(({ num, label }) => (
                  <div key={label} className="bg-white rounded-xl border border-amber-200 p-4 text-center shadow-sm">
                    <div className="font-playfair text-2xl font-bold text-[#C8860A]">{num}</div>
                    <div className="text-xs text-[#8B6914] mt-1">{label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — photo collage */}
            <div className="flex flex-col gap-4">
              {/* Main storefront photo */}
              <div className="relative rounded-2xl overflow-hidden aspect-[4/3] shadow-lg">
                <img
                  src={PHOTOS.storefront}
                  alt="The Real Empanada team outside the storefront"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                  <p className="text-white text-sm font-medium">The team — Real Empanada storefront</p>
                </div>
              </div>

              {/* Two-column row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="relative rounded-2xl overflow-hidden aspect-square shadow-md">
                  <img
                    src={PHOTOS.packaging}
                    alt="Hand-labeling a Real Empanada paper bag"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                    <p className="text-white text-xs font-medium">Packed with care, daily</p>
                  </div>
                </div>
                <div className="relative rounded-2xl overflow-hidden aspect-square shadow-md">
                  <img
                    src={PHOTOS.salsaJars}
                    alt="Mama's signature salsa jars"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                    <p className="text-white text-xs font-medium">Mama's signature salsa</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width photo break — the product */}
      <section className="relative py-0 overflow-hidden">
        <div className="grid md:grid-cols-2 min-h-[400px]">
          <div className="relative overflow-hidden">
            <img
              src={PHOTOS.empanadasHome}
              alt="Golden empanadas with cross-section showing filling"
              className="w-full h-full object-cover min-h-[300px]"
            />
          </div>
          <div className="bg-[#1C1008] flex items-center p-10 md:p-16">
            <div>
              <Badge className="mb-4 bg-amber-400/20 text-amber-300 border-amber-400/30">The Product</Badge>
              <h2 className="font-playfair text-3xl md:text-4xl font-bold text-white mb-5 leading-tight">
                Golden outside.<br />Bursting inside.
              </h2>
              <p className="text-amber-100 leading-relaxed mb-6">
                Crispy golden cornmeal pastry. Seasoned meat or vegetable filling. Mama's signature salsa.
                Every empanada is hand-crafted the morning it's served — never frozen, never rushed.
              </p>
              <div className="flex flex-wrap gap-3">
                {["Gluten-Free Dough", "Halal Certified", "Fresh Never Frozen", "16+ Flavours"].map(tag => (
                  <span key={tag} className="px-3 py-1.5 bg-amber-400/10 border border-amber-400/30 rounded-full text-amber-300 text-sm">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Photo gallery — the experience */}
      <section className="py-20 bg-[#FFF8EE]">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="mb-3 bg-amber-100 text-amber-800 border-amber-200">In the Kitchen & Beyond</Badge>
            <h2 className="font-playfair text-3xl md:text-4xl font-bold text-[#1C1008]">
              The Real Empanada Experience
            </h2>
            <p className="mt-3 text-[#5C3D1E] max-w-xl mx-auto">
              From our kitchen to your table — every detail matters.
            </p>
          </div>

          {/* Masonry-style gallery */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {/* Large featured — top left */}
            <div className="col-span-2 md:col-span-1 row-span-2 relative rounded-2xl overflow-hidden shadow-lg group">
              <img
                src={PHOTOS.storefront}
                alt="Real Empanada team at the storefront"
                className="w-full h-full object-cover min-h-[300px] group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                <p className="text-white font-semibold text-sm">Our crew — the people behind every empanada</p>
              </div>
            </div>

            {/* Top right */}
            <div className="relative rounded-2xl overflow-hidden shadow-md group aspect-[4/3]">
              <img
                src={PHOTOS.empanadasHero}
                alt="Golden empanadas overhead flat-lay"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                <p className="text-white text-xs font-medium">The full spread — empanadas & salsa</p>
              </div>
            </div>

            {/* Middle right */}
            <div className="relative rounded-2xl overflow-hidden shadow-md group aspect-[4/3]">
              <img
                src={PHOTOS.packaging}
                alt="Hand-labeling Real Empanada packaging"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                <p className="text-white text-xs font-medium">Packed fresh — every single order</p>
              </div>
            </div>

            {/* Bottom row */}
            <div className="relative rounded-2xl overflow-hidden shadow-md group aspect-[4/3]">
              <img
                src={PHOTOS.colombiana}
                alt="Colombiana bottle with empanadas and salsa"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                <p className="text-white text-xs font-medium">The full Colombian experience</p>
              </div>
            </div>

            <div className="relative rounded-2xl overflow-hidden shadow-md group aspect-[4/3]">
              <img
                src={PHOTOS.salsaJars}
                alt="Mama's signature salsa jars"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                <p className="text-white text-xs font-medium">Mama's salsa — the secret weapon</p>
              </div>
            </div>

            <div className="relative rounded-2xl overflow-hidden shadow-md group aspect-[4/3]">
              <img
                src={PHOTOS.empanadasHome}
                alt="Empanada cross-section showing the filling"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                <p className="text-white text-xs font-medium">Real ingredients — no shortcuts</p>
              </div>
            </div>
          </div>

          {/* Instagram CTA below gallery */}
          <div className="mt-8 text-center">
            <a
              href="https://www.instagram.com/realempanadaco/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[#C8860A] hover:text-[#A06A08] font-semibold transition-colors"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
              Follow @realempanadaco for more
            </a>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-10">
            <Badge className="mb-3 bg-amber-100 text-amber-800 border-amber-200">What We Stand For</Badge>
            <h2 className="font-playfair text-3xl font-bold text-[#1C1008]">Our Values</h2>
            <p className="mt-3 text-[#5C3D1E]">Every empanada carries these promises.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {VALUES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-white rounded-2xl p-6 border border-amber-100 hover:shadow-md transition-shadow">
                <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-amber-600" />
                </div>
                <h3 className="font-playfair font-bold text-[#1C1008] mb-2">{title}</h3>
                <p className="text-sm text-[#5C3D1E] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-16 bg-[#FFF8EE]">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center mb-10">
            <Badge className="mb-3 bg-amber-100 text-amber-800 border-amber-200">Our Journey</Badge>
            <h2 className="font-playfair text-3xl font-bold text-[#1C1008]">How We Got Here</h2>
          </div>
          <div className="relative">
            <div className="absolute left-16 top-0 bottom-0 w-0.5 bg-amber-200" />
            <div className="space-y-8">
              {MILESTONES.map(({ year, title, desc }) => (
                <div key={year} className="flex gap-6">
                  <div className="w-12 text-right flex-shrink-0">
                    <span className="font-playfair font-bold text-[#C8860A] text-sm">{year}</span>
                  </div>
                  <div className="w-8 flex-shrink-0 flex items-start justify-center pt-1">
                    <div className="w-3 h-3 rounded-full bg-amber-400 border-2 border-white shadow-sm z-10" />
                  </div>
                  <div className="flex-1 pb-2">
                    <h3 className="font-playfair font-bold text-[#1C1008] mb-1">{title}</h3>
                    <p className="text-sm text-[#5C3D1E] leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section className="py-12 bg-[#1C1008] text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-playfair text-2xl font-bold mb-2">Certified Quality You Can Trust</h2>
          <p className="text-amber-200 mb-8">We hold ourselves to the highest standards so you never have to worry.</p>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { icon: ShieldCheck, title: "Halal Certified", desc: "All our meats are sourced from certified halal suppliers" },
              { icon: Leaf, title: "Gluten-Free Dough", desc: "Traditional corn masa — naturally gluten-free, never an afterthought" },
              { icon: Award, title: "Sysco Canada Partner", desc: "Distributed through Sysco Canada for food service operators across Ontario" },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="p-6 bg-white/5 rounded-2xl border border-white/10">
                <Icon className="w-8 h-8 text-amber-400 mx-auto mb-3" />
                <h3 className="font-playfair font-bold mb-2">{title}</h3>
                <p className="text-sm text-amber-200">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 text-center bg-[#FEFAF4]">
        <div className="max-w-xl mx-auto px-4">
          <h2 className="font-playfair text-3xl font-bold text-[#1C1008] mb-4">
            Ready to Taste the Difference?
          </h2>
          <p className="text-[#5C3D1E] mb-6">
            Three generations of family recipe. Delivered fresh to your door.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/menu">
              <a className="bg-[#C8860A] hover:bg-[#A06A08] text-white px-8 py-3 rounded-full font-semibold transition-colors">
                View Our Menu
              </a>
            </Link>
            <Link href="/subscribe">
              <a className="border border-[#C8860A] text-[#C8860A] hover:bg-amber-50 px-8 py-3 rounded-full font-semibold transition-colors">
                Subscribe Weekly
              </a>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
