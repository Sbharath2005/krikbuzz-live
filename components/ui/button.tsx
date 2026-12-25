import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap text-small font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
  {
    variants: {
      variant: {
        primary: "bg-accent text-accent-ink hover:bg-accent-soft",
        secondary: "border border-border-strong bg-elevated text-white hover:bg-elevated-hover",
        ghost: "px-0 text-accent underline-offset-4 hover:underline",
        danger: "border border-live/40 bg-live-bg text-live-text hover:bg-live/20",
      },
      size: {
        sm: "h-9 rounded-control px-4 text-meta",
        md: "h-10 rounded-control px-5",
        lg: "h-11 rounded-control px-6",
        pill: "h-8 rounded-full px-4 text-meta",
        icon: "size-10 rounded-control",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;

export function Button({
  className,
  variant,
  size,
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & ButtonVariantProps) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
