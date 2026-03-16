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
      {/* Left panel — StoryBrand value reinforcement */}
      <div className="hidden lg:flex lg:w-1/2 lg:flex-col lg:justify-between bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 p-12 text-white">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20 text-xl font-bold">
              R
            </div>
            <span className="text-xl font-bold">Real Empanada</span>
          </div>
        </div>

        <div>
          <h1 className="text-4xl font-bold leading-tight">
            Skip the cooking.<br />
            Never skip the quality.
          </h1>
          <p className="mt-4 text-lg text-brand-100">
            Authentic Colombian empanadas — hand-crafted with three generations
            of family recipes — delivered fresh to your door.
          </p>

          {/* Trust badges */}
          <div className="mt-8 grid grid-cols-2 gap-3">
            {trustPoints.map((tp) => (
              <div
                key={tp.text}
                className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm"
              >
                <tp.icon className="h-4 w-4 shrink-0 text-brand-200" />
                <span>{tp.text}</span>
              </div>
            ))}
          </div>

          {/* Testimonial */}
          <div className="mt-8 rounded-xl bg-white/10 p-5">
            <p className="text-sm italic text-brand-100">
              &ldquo;These are the best empanadas I&apos;ve ever had outside of
              Colombia. My kids ask for them every week now.&rdquo;
            </p>
            <p className="mt-3 text-xs font-semibold text-brand-200">
              — Sarah M., Toronto
            </p>
          </div>
        </div>

        <p className="text-sm text-brand-200">
          &copy; {new Date().getFullYear()} Real Empanada Corporation. Toronto, Canada.
        </p>
      </div>

      {/* Right panel — form */}
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
