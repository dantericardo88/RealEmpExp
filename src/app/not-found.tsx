import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-warm-50 px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500/15 text-brand-500 text-3xl font-bold">
        R
      </div>
      <h1 className="mt-6 text-4xl font-bold text-warm-900">
        This page got lost on the way
      </h1>
      <p className="mt-3 max-w-md text-lg text-warm-500">
        Don&apos;t worry — your empanadas are still safe. Let&apos;s get you
        back on track.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/">
          <Button size="lg">
            Back to Home
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
        <Link href="/menu">
          <Button size="lg" variant="outline">
            Browse the Menu
          </Button>
        </Link>
      </div>
      <p className="mt-8 text-sm text-warm-400">
        Looking for something specific?{" "}
        <Link
          href="/support"
          className="font-medium text-brand-500 hover:text-brand-400"
        >
          Contact us
        </Link>
      </p>
    </div>
  );
}
