import { type HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-brand-500/20 text-brand-400",
        secondary: "border-transparent bg-warm-200 text-warm-800",
        success: "border-transparent bg-green-500/20 text-green-400",
        warning: "border-transparent bg-amber-500/20 text-amber-400",
        destructive: "border-transparent bg-red-500/20 text-red-400",
        outline: "border-warm-300 text-warm-700",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

interface BadgeProps extends HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
