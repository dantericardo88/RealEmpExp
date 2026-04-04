import Image from "next/image";
import { Wheat, BadgeCheck, Clock, Star } from "lucide-react";

const trustPoints = [
  { icon: Wheat, text: "100% Gluten-Free" },
  { icon: BadgeCheck, text: "Halal Certified" },
  { icon: Clock, text: "Skip or Pause Anytime" },
  { icon: Star, text: "Chef's Picks Auto-Fill" },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      {/* Left panel — espresso dark with real food photo background */}
      <div className="relative hidden lg:flex lg:w-1/2 lg:flex-col lg:justify-between overflow-hidden bg-warm-900 p-12 text-warm-100">
        {/* Background food photo with dark overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: "url('https://realempanada.com/wp-content/uploads/2020/06/colombian-Empanadas.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-warm-900/90 via-warm-900/70 to-brand-900/50" />

        {/* Content — above the overlay */}
        <div className="relative">
          <Image
            src="/brand/logo-stacked-dark.png"
            alt="Real Empanada"
            width={120}
            height={80}
            className="h-16 w-auto"
          />
        </div>

        <div className="relative">
          <h1 className="text-4xl font-bold leading-tight text-warm-50">
            Skip the cooking.<br />
            <span className="text-brand-400">Never skip the quality.</span>
          </h1>
          <p className="mt-4 text-lg text-warm-300">
            Authentic Colombian empanadas — hand-crafted with three generations
            of family recipes — delivered fresh to your door.
          </p>

          {/* Trust badges */}
          <div className="mt-8 grid grid-cols-2 gap-3">
            {trustPoints.map((tp) => (
              <div
                key={tp.text}
                className="flex items-center gap-2 rounded-lg border border-warm-700 bg-warm-800/60 px-3 py-2 text-sm backdrop-blur-sm"
              >
                <tp.icon className="h-4 w-4 shrink-0 text-brand-400" />
                <span className="text-warm-200">{tp.text}</span>
              </div>
            ))}
          </div>

          {/* Testimonial */}
          <div className="mt-8 rounded-xl border border-warm-700 bg-warm-800/60 p-5 backdrop-blur-sm">
            <p className="text-sm italic text-warm-300">
              &ldquo;These are the best empanadas I&apos;ve ever had outside of
              Colombia. My kids ask for them every week now.&rdquo;
            </p>
            <p className="mt-3 text-xs font-semibold text-brand-400">
              — Sarah M., Toronto
            </p>
          </div>
        </div>

        <p className="relative text-sm text-warm-500">
          &copy; {new Date().getFullYear()} Real Empanada Corporation. Toronto, Canada.
        </p>
      </div>

      {/* Right panel — ivory form area */}
      <div className="flex flex-1 items-center justify-center bg-warm-50 px-4 py-12">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
