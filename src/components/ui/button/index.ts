import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";

export { default as Button } from "./Button.vue";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full text-center font-black leading-snug transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-primary disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--gold)] text-foreground hover:bg-[var(--gold-hover)] disabled:bg-[var(--gold-pale)] disabled:text-foreground/60",
        secondary:
          "bg-primary text-primary-foreground hover:bg-[var(--ink-hover)] disabled:opacity-50",
        outline:
          "border-2 border-primary bg-white text-foreground hover:bg-muted disabled:opacity-50",
        ghost:
          "font-bold underline underline-offset-[3px] hover:no-underline disabled:opacity-50",
        destructive:
          "bg-destructive text-destructive-foreground hover:brightness-110 disabled:opacity-50",
        link: "font-bold underline underline-offset-[3px] hover:no-underline disabled:opacity-50",
      },
      size: {
        default: "min-h-12 px-7 py-2 text-base",
        xs: "min-h-9 px-3 text-sm",
        sm: "min-h-11 px-5 py-1 text-[15px]",
        lg: "min-h-[60px] px-8 py-2 text-xl",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export type ButtonVariants = VariantProps<typeof buttonVariants>;
