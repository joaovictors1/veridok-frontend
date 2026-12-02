import type { AnchorHTMLAttributes, ReactNode } from "react";
import { vi } from "vitest";

let pathname = "/";

export function setPathname(path: string): void {
  pathname = path;
}

export const routerPush = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useRouter: () => ({ push: routerPush, replace: vi.fn(), refresh: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
  useParams: () => ({}),
}));

interface LinkMockProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  transitionTypes?: string[];
  prefetch?: unknown;
  scroll?: unknown;
  replace?: unknown;
  children?: ReactNode;
}

vi.mock("next/link", () => ({
  default: function Link(props: LinkMockProps) {
    const { href, transitionTypes, ...rest } = props;
    // Next-only props must not reach the DOM.
    for (const key of ["prefetch", "scroll", "replace"]) delete (rest as Record<string, unknown>)[key];
    return <a href={href} data-transition-types={transitionTypes?.join(",")} {...rest} />;
  },
}));
