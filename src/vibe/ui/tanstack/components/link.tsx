import { Link as TanstackLink } from "@tanstack/react-router";
import type { JSX, MouseEvent, ReactNode } from "react";

import { switchOnPageChange } from "../../../logger/stale-build";
import { crawlLinkRel } from "../../crawl-link-rel";

export interface LinkProps {
  children?: ReactNode;
  href: string;
  ariaLabel?: string;
  ariaCurrent?: "page";
  dataAttributes?: Record<`data-${string}`, string>;
  target?: "_blank" | "_self" | "_parent" | "_top";
  rel?: string;
  onClick?: () => void;
  onNavigate?: () => void;
  className?: string;
  download?: string | boolean;
  title?: string;
  exactActiveMatch?: boolean;
  prefetch?: boolean;
}

function opensInThisTab(
  event: MouseEvent,
  target: LinkProps["target"],
): boolean {
  return (
    event.button === 0 &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.shiftKey &&
    (!target || target === "_self")
  );
}

/**
 * TanStack Start implementation of Link - uses @tanstack/react-router Link.
 */
export function Link({
  ariaLabel,
  ariaCurrent,
  dataAttributes,
  className,
  children,
  href,
  target,
  rel,
  onClick,
  onNavigate,
  title,
  exactActiveMatch,
}: LinkProps): JSX.Element {
  // In-page anchors stay `href="#id"` like next/link renders them. The router
  // would resolve "#id" against the route path ("/page/#id"): a different URL
  // that navigates instead of scrolling to the section.
  if (href.startsWith("#") || onNavigate) {
    return (
      <a
        {...dataAttributes}
        aria-label={ariaLabel}
        aria-current={ariaCurrent}
        href={href}
        className={className}
        target={target}
        rel={crawlLinkRel(href, rel)}
        onClick={(event) => {
          onClick?.();
          if (
            onNavigate &&
            opensInThisTab(event, target) &&
            !event.defaultPrevented
          ) {
            event.preventDefault();
            if (!switchOnPageChange(href)) {
              onNavigate();
            }
          }
        }}
        title={title}
      >
        {children}
      </a>
    );
  }
  return (
    <TanstackLink
      {...dataAttributes}
      aria-label={ariaLabel}
      {...(ariaCurrent ? { "aria-current": ariaCurrent } : {})}
      to={href}
      className={className}
      target={target}
      rel={crawlLinkRel(href, rel)}
      onClick={(event) => {
        onClick?.();
        if (opensInThisTab(event, target) && switchOnPageChange(href)) {
          event.preventDefault();
        }
      }}
      title={title}
      activeOptions={
        exactActiveMatch === undefined ? undefined : { exact: exactActiveMatch }
      }
    >
      {children}
    </TanstackLink>
  );
}

Link.displayName = "Link";

export interface ExternalLinkProps {
  children?: ReactNode;
  href: string;
  ariaLabel?: string;
  dataAttributes?: Record<`data-${string}`, string>;
  target?: "_blank" | "_self" | "_parent" | "_top";
  rel?: string;
  onClick?: () => void;
  className?: string;
  download?: string | boolean;
  title?: string;
}

/**
 * ExternalLink for TanStack - uses plain <a> for external URLs
 */
export function ExternalLink({
  ariaLabel,
  dataAttributes,
  className,
  children,
  href,
  target,
  rel,
  onClick,
  download,
  title,
}: ExternalLinkProps): JSX.Element {
  return (
    <a
      {...dataAttributes}
      aria-label={ariaLabel}
      className={className}
      href={href}
      target={target}
      rel={rel}
      {...(onClick ? { onClick } : {})}
      download={download}
      title={title}
    >
      {children}
    </a>
  );
}

ExternalLink.displayName = "ExternalLink";

export default Link;
