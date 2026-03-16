"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";

export default function MarketingError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex items-center justify-center py-24">
      <Card className="max-w-md w-full">
        <CardContent className="p-8 text-center">
          <AlertTriangle className="mx-auto h-10 w-10 text-brand-500" />
          <h2 className="mt-4 text-lg font-bold text-warm-900">Oops — that didn&apos;t work</h2>
          <p className="mt-2 text-sm text-warm-500">
            {error.message || "Something went wrong loading this page. Don\u2019t worry, your empanadas are safe."}
          </p>
          <div className="mt-6 flex gap-2 justify-center">
            <Button onClick={reset}>Try Again</Button>
            <Button variant="outline" onClick={() => window.location.href = "/"}>
              Go Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
