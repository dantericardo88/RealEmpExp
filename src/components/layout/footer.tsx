import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-warm-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* One-liner banner */}
        <div className="mb-10 rounded-2xl bg-brand-50 p-6 text-center">
          <p className="text-sm font-medium text-brand-800">
            We help busy food lovers skip the cooking without skipping the quality — authentic Colombian
            empanadas delivered fresh to your door so every meal feels like a celebration.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div>
            <h3 className="text-sm font-semibold text-warm-900">Subscribe</h3>
            <ul className="mt-4 space-y-2">
              <li><Link href="/menu" className="text-sm text-warm-500 hover:text-warm-700">This Week&apos;s Menu</Link></li>
              <li><Link href="/#plans" className="text-sm text-warm-500 hover:text-warm-700">Plans & Pricing</Link></li>
              <li><Link href="/#how-it-works" className="text-sm text-warm-500 hover:text-warm-700">How It Works</Link></li>
              <li><Link href="/signup" className="text-sm font-medium text-brand-600 hover:text-brand-700">Get Started</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-warm-900">Account</h3>
            <ul className="mt-4 space-y-2">
              <li><Link href="/dashboard" className="text-sm text-warm-500 hover:text-warm-700">Dashboard</Link></li>
              <li><Link href="/account" className="text-sm text-warm-500 hover:text-warm-700">Settings</Link></li>
              <li><Link href="/account/referrals" className="text-sm text-warm-500 hover:text-warm-700">Refer a Friend</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-warm-900">Support</h3>
            <ul className="mt-4 space-y-2">
              <li><Link href="/support" className="text-sm text-warm-500 hover:text-warm-700">Help Center</Link></li>
              <li><Link href="/support" className="text-sm text-warm-500 hover:text-warm-700">Report an Issue</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-warm-900">Company</h3>
            <ul className="mt-4 space-y-2">
              <li><Link href="/about" className="text-sm text-warm-500 hover:text-warm-700">Our Story</Link></li>
              <li><Link href="/privacy" className="text-sm text-warm-500 hover:text-warm-700">Privacy Policy</Link></li>
              <li><Link href="/terms" className="text-sm text-warm-500 hover:text-warm-700">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-warm-100 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-600 text-white text-xs font-bold">
              R
            </div>
            <span className="text-sm font-semibold text-warm-700">Real Empanada</span>
          </div>
          <p className="text-sm text-warm-400">
            &copy; {new Date().getFullYear()} Real Empanada Corporation. Toronto, Canada.
          </p>
          <div className="flex items-center gap-4">
            <a
              href="https://www.instagram.com/realempanadaco/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-warm-400 hover:text-brand-600"
            >
              Instagram
            </a>
            <a
              href="tel:+14165754421"
              className="text-sm text-warm-400 hover:text-brand-600"
            >
              (416) 575-4421
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
