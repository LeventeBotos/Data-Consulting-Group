import * as React from "react";
import { ArrowRight } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-zinc-900 text-zinc-50 hover:bg-zinc-900/90",
        secondary:
          "border border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-100",
        // The same two buttons for dark sections.
        primaryOnDark: "bg-white text-zinc-900 hover:bg-white/90",
        secondaryOnDark:
          "border border-white/20 bg-transparent text-white hover:bg-white/10",
        // Admin / utility variants (no arrow, neutral styling).
        ghost: "hover:bg-accent hover:text-accent-foreground",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 px-3",
        lg: "h-11 px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  showArrow?: boolean;
}

const getTextLabel = (node: React.ReactNode): string => {
  if (typeof node === "string" || typeof node === "number") {
    return String(node).trim();
  }

  if (Array.isArray(node)) {
    return node
      .map((child) => getTextLabel(child))
      .filter(Boolean)
      .join(" ")
      .trim();
  }

  if (React.isValidElement(node)) {
    const props = node.props as {
      children?: React.ReactNode;
      "aria-hidden"?: boolean | "true" | "false";
    };

    if (props["aria-hidden"] === true || props["aria-hidden"] === "true") {
      return "";
    }

    return getTextLabel(props.children);
  }

  return "";
};

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      showArrow,
      children,
      ...props
    },
    ref
  ) => {
    const shouldShowArrow = showArrow ?? false;
    const classes = cn(buttonVariants({ variant, size }), className);
    const explicitAriaLabel = props["aria-label"];
    const inferredAriaLabel =
      explicitAriaLabel ?? (getTextLabel(children) || undefined);

    if (asChild && React.isValidElement(children)) {
      const childElement = children as React.ReactElement<
        Record<string, unknown>
      >;
      const childProps = childElement.props as {
        children?: React.ReactNode;
        className?: string;
        "aria-label"?: string;
      };
      const existingChildContent = childProps.children || childElement;

      const mergedChildren = (
        <>
          {existingChildContent}
          {shouldShowArrow ? (
            <ArrowRight
              aria-hidden
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
            />
          ) : null}
        </>
      );

      return React.cloneElement(
        childElement,
        {
          ...props,
          "aria-label":
            explicitAriaLabel ??
            childProps["aria-label"] ??
            (getTextLabel(existingChildContent) || undefined),
          className: cn(classes, childProps.className),
          ref,
        },
        mergedChildren
      );
    }

    return (
      <button className={classes} ref={ref} aria-label={inferredAriaLabel} {...props}>
        {children}
        {shouldShowArrow ? (
          <ArrowRight
            aria-hidden
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
          />
        ) : null}
      </button>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
