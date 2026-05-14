import Link from "next/link";
import Image from "next/image";
import { MapPin, Instagram, Phone, Mail } from "lucide-react";

const linkClass = "text-sm text-warm-400 hover:text-brand-400 transition-colors";

export function Footer() {
  return (
    <footer className="bg-warm-900 text-warm-300">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-8 sm:px-6 lg:px-8">

        {/* Logo + tagline */}
        <div className="mb-10 flex flex-col items-center gap-3 text-center">
          <Image
            src="/brand/logo-stacked-dark.png"
            alt="Real Empanada"
            width={140}
            height={100}
            className="h-20 w-auto"
          />
          <p className="text-xs uppercase tracking-widest text-warm-500">
            Eat Good · Live Royal
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 gap-8 border-t border-warm-800 pt-10 md:grid-cols-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-warm-200 font-sans">Eat With Us</h3>
            <ul className="mt-4 space-y-2.5">
              <li><Link href="/menu" className={linkClass}>Our Menu</Link></li>
              <li><Link href="/catering" className={linkClass}>Catering</Link></li>
              <li><Link href="/wholesale" className={linkClass}>Wholesale</Link></li>
              <li><Link href="/events" className={linkClass}>Find Us at Markets</Link></li>
              <li><Link href="/#subscribe" className={linkClass}>Subscription Plans</Link></li>
              <li>
                <a href="https://www.ubereats.com/ca/store/real-empanada" target="_blank" rel="noopener noreferrer" className={linkClass}>
                  Order on UberEats
                </a>
              </li>
              <li>
                <a href="https://www.doordash.com/store/real-empanada" target="_blank" rel="noopener noreferrer" className={linkClass}>
                  Order on DoorDash
                </a>
              </li>
              <li>
                <a href="https://www.skipthedishes.com/real-empanada" target="_blank" rel="noopener noreferrer" className={linkClass}>
                  Order on SkipTheDishes
                </a>
              </li>
              <li><span className="text-sm text-warm-600">Frozen Packs In-Store</span></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-warm-200 font-sans">Account</h3>
            <ul className="mt-4 space-y-2.5">
              <li><Link href="/dashboard" className={linkClass}>Dashboard</Link></li>
              <li><Link href="/account" className={linkClass}>Settings</Link></li>
              <li><Link href="/account/billing" className={linkClass}>Billing</Link></li>
              <li><Link href="/account/referrals" className={linkClass}>Refer a Friend</Link></li>
              <li><Link href="/support" className={linkClass}>Help Center</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-warm-200 font-sans">Visit Us</h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href="https://maps.app.goo.gl/poDELWKobkaiQC6H9"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-1.5 text-sm text-warm-400 hover:text-brand-400 transition-colors"
                >
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500" />
                  <span>4190 Steeles Ave West, Unit B9<br />Woodbridge, ON L4L 3S8</span>
                </a>
              </li>
              <li className="text-sm text-warm-500">Mon–Fri: 11AM–7PM</li>
              <li className="text-sm text-warm-500">Sat: 11AM–6PM · Sun: Closed</li>
              <li>
                <a href="tel:+14165754421" className="flex items-center gap-1.5 text-sm text-warm-400 hover:text-brand-400 transition-colors">
                  <Phone className="h-3.5 w-3.5 text-brand-500" />
                  (416) 575-4421
                </a>
              </li>
              <li>
                <a href="mailto:richard.porras@realempanada.com" className="flex items-center gap-1.5 text-sm text-warm-400 hover:text-brand-400 transition-colors">
                  <Mail className="h-3.5 w-3.5 text-brand-500" />
                  richard.porras@realempanada.com
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-warm-200 font-sans">Company</h3>
            <ul className="mt-4 space-y-2.5">
              <li><Link href="/about" className={linkClass}>Our Story</Link></li>
              <li><Link href="/privacy" className={linkClass}>Privacy Policy</Link></li>
              <li><Link href="/terms" className={linkClass}>Terms of Service</Link></li>
            </ul>
            <div className="mt-6">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-warm-200 font-sans">Follow Us</h3>
              <div className="mt-3 flex gap-3">
                <a
                  href="https://www.instagram.com/realempanadaco/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-sm text-warm-400 hover:text-brand-400 transition-colors"
                >
                  <Instagram className="h-4 w-4" />
                  @realempanadaco
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 border-t border-warm-800 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs text-warm-600">
            &copy; {new Date().getFullYear()} Real Empanada Corporation · Toronto, Canada
          </p>
          <p className="text-xs text-warm-600 italic">
            Eat Good · Live Royal
          </p>
        </div>
      </div>
    </footer>
  );
}
