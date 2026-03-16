import { Card, CardContent } from "@/components/ui/card";

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-warm-100 ${className ?? ""}`} />;
}

export default function AuthLoading() {
  return (
    <div className="flex items-center justify-center py-24">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 space-y-6">
          <div className="text-center">
            <Skeleton className="mx-auto h-8 w-40" />
            <Skeleton className="mx-auto mt-2 h-4 w-56" />
          </div>
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}
