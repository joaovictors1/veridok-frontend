import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./button.module.css";

type Variant = "primary" | "outline" | "danger" | "light";
type Size = "md" | "sm";

interface CommonProps {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  className?: string;
}

type NativeButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> & {
    href?: undefined;
    /**
     * Work in progress: the button refuses clicks and reads as disabled, but keeps focus, so a keyboard user who
     * pressed it is not dropped back to the top of the page. Prefer it to `disabled` for a button that waits.
     */
    busy?: boolean;
  };

type LinkButtonProps = CommonProps & {
  href: string;
  external?: boolean;
  /** View-transition types for the navigation (see `lib/view-transitions`). */
  transitionTypes?: string[];
};

export function Button(props: NativeButtonProps | LinkButtonProps) {
  const { variant = "primary", size = "md", className = "", children } = props;
  const classes = `${styles.button} ${styles[variant]} ${styles[size]} ${className}`;

  if (props.href !== undefined) {
    if (props.external) {
      return (
        <a className={classes} href={props.href} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      );
    }
    return (
      <Link className={classes} href={props.href} transitionTypes={props.transitionTypes}>
        {children}
      </Link>
    );
  }

  const {
    variant: _variant,
    size: _size,
    className: _className,
    children: _children,
    href: _href,
    type,
    busy,
    onClick,
    ...rest
  } = props;
  void [_variant, _size, _className, _children, _href];
  return (
    <button
      className={classes}
      type={type ?? "button"}
      aria-disabled={busy || undefined}
      aria-busy={busy || undefined}
      onClick={(e) => {
        if (busy) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Inline text-style action used inside tables and lists. */
export function TextButton({ children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={styles.text} {...rest}>
      {children}
    </button>
  );
}
