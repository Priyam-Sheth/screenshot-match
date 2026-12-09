import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { translateText, useCopy } from "@/i18n/language";

const buttonVariants = cva("tr-button [&_svg]:pointer-events-none [&_svg]:shrink-0", {
  variants: {
    variant: {
      default: "tr-button-primary",
      primary: "tr-button-primary",
      destructive: "bg-destructive text-destructive-foreground",
      outline: "border border-input bg-background hover:bg-accent",
      secondary: "tr-button-secondary",
      ghost: "tr-button-text",
      link: "tr-button-text",
      text: "tr-button-text",
    },
    size: {
      default: "",
      sm: "",
      lg: "",
      icon: "tr-button-icon",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
});

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, children, "aria-label": label, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    const t = useCopy();
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        aria-label={label ? t(label) : undefined}
        {...props}
      >
        {asChild ? children : translateText(t, children)}
      </Comp>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
