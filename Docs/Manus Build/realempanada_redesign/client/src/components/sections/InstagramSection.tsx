/**
 * InstagramSection — Social Feed
 * Design: Ivory background, grid of real Real Empanada food photos
 * Photos sourced from realempanada.com and blogTO press coverage
 */

import { Instagram, ExternalLink } from "lucide-react";

// Real photos from realempanada.com — authentic brand photography
const posts = [
  {
    image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/empanada_home_eb41702e.jpg",
    caption: "Golden empanadas fresh from the kitchen — cross-section showing the real filling. 🥟 #RealEmpanada",
    alt: "Real Empanada — golden Colombian empanadas with cross-section showing filling, Postobon drinks in background",
  },
  {
    image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/team_photo_33e34ffc.jpg",
    caption: "Colombiana + empanadas = the perfect combo. 🥤 #EatGoodLiveRoyal",
    alt: "Colombiana bottle with Real Empanada black box and salsa cups",
  },
  {
    image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/empanada_fresh_b87261e3.jpg",
    caption: "Every order packed fresh with love. 👑 #FamilyRecipe #Toronto",
    alt: "Real Empanada branded paper bag with gold crown logo label being packed",
  },
  {
    image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/storefront_team_beaches_2bf34462.jpeg",
    caption: "The team at our Beaches Toronto location. Come visit! 📍 #Toronto",
    alt: "Real Empanada team outside the Beaches Toronto storefront with OPEN sign",
  },
  {
    image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/salsa_jars_d3299826.png",
    caption: "Mama's signature salsa — now available in jars. 🌶️ #Salsa #Halal",
    alt: "Real Empanada salsa jars — mild and hot salsas in branded jars",
  },
  {
    image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663506693850/66UchEQwpSeUK8JJotbVmx/hero_richard_eating_35b4fd5f.jpeg",
    caption: "Find out what a REAL empanada tastes like. 👑 #RealEmpanada #GlutenFree",
    alt: "Richard Porras enjoying a Real Empanada — founder and creator",
  },
];

export default function InstagramSection() {
  return (
    <section className="bg-[oklch(0.985_0.012_80)] py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between mb-10 gap-4">
          <div>
            <span className="section-label block mb-2">Follow Along</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[oklch(0.22_0.04_50)]">
              @realempanadaco
            </h2>
          </div>
          <a
            href="https://www.instagram.com/realempanadaco/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-[#f09433] via-[#e6683c] to-[#dc2743] text-white font-label font-700 text-sm uppercase tracking-wide px-5 py-3 rounded-lg hover:opacity-90 transition-opacity"
          >
            <Instagram className="h-4 w-4" />
            Follow on Instagram
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Photo grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {posts.map((post, index) => (
            <a
              key={index}
              href="https://www.instagram.com/realempanadaco/"
              target="_blank"
              rel="noopener noreferrer"
              className="relative group aspect-square overflow-hidden rounded-xl"
            >
              <img
                src={post.image}
                alt={post.alt}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              {/* Hover overlay */}
              <div className="absolute inset-0 bg-[oklch(0.22_0.04_50)/70] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-3">
                <p className="font-body text-xs text-white text-center leading-relaxed">
                  {post.caption}
                </p>
              </div>
              {/* Instagram icon */}
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Instagram className="h-4 w-4 text-white" />
              </div>
            </a>
          ))}
        </div>

        {/* Hashtag */}
        <div className="text-center mt-8">
          <p className="font-body text-[oklch(0.52_0.04_60)]">
            Share your empanada moment with{" "}
            <a
              href="https://www.instagram.com/explore/tags/realempanada/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[oklch(0.65_0.13_72)] font-label font-700 hover:underline"
            >
              #RealEmpanada
            </a>{" "}
            and{" "}
            <a
              href="https://www.instagram.com/explore/tags/eatgoodliveroyal/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[oklch(0.65_0.13_72)] font-label font-700 hover:underline"
            >
              #EatGoodLiveRoyal
            </a>
          </p>
        </div>

      </div>
    </section>
  );
}
