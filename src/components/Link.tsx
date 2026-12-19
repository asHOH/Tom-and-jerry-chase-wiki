'use client';

import React, { forwardRef } from 'react';
import NextLink, { LinkProps as NextLinkProps } from 'next/link';

import { cn } from '@/lib/design';
import { useNavigation } from '@/hooks/useNavigation';
import { useNavigationProgress } from '@/hooks/useNavigationProgress';
import { stripEditParam } from '@/hooks/useSearchParamEditMode';

type LinkProps = NextLinkProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
    children: React.ReactNode;
    /** If true, preserves edit param when navigating (default: false) */
    preserveEditParam?: boolean;
  };

const Link = forwardRef<HTMLAnchorElement, LinkProps>(
  ({ href, onClick, replace, preserveEditParam = false, ...props }, ref) => {
    const { navigate } = useNavigation();
    const { isNavigatingTo } = useNavigationProgress();

    const resolveHref = (input: LinkProps['href']): string => {
      if (typeof input === 'string') {
        return input;
      }
      const { pathname, query } = input;
      let targetPath = pathname || '';
      if (query) {
        const queryString =
          typeof query === 'string'
            ? query
            : new URLSearchParams(query as Record<string, string>).toString();

        if (queryString) {
          targetPath += `?${queryString}`;
        }
      }
      return targetPath;
    };

    const targetPath = resolveHref(href);
    const isNavigating = isNavigatingTo(targetPath);
    // Avoid speculative matrix downloads and duplicate faction traffic during offline warmup.
    const deferPrefetch = /^\/(?:factions\/(?:cat|mouse)|relations)\/?$/.test(targetPath);

    const handleClick = async (e: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => {
      if (onClick) {
        onClick(e);
      }

      if (e.defaultPrevented) {
        return;
      }
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }

      if (props.target === '_blank') {
        return;
      }

      e.preventDefault();

      // Strip edit param when navigating to different pages (unless preserveEditParam is true)
      await navigate(preserveEditParam ? targetPath : stripEditParam(targetPath), {
        replace: replace ?? false,
      });
    };

    return (
      <NextLink
        href={href}
        onClick={handleClick}
        replace={replace ?? false}
        ref={ref}
        aria-disabled={props['aria-disabled'] ?? isNavigating}
        data-nav-loading={isNavigating || undefined}
        className={cn(
          props.className,
          isNavigating && 'pointer-events-none cursor-progress opacity-60'
        )}
        {...(deferPrefetch ? { prefetch: false } : {})}
        {...props}
      />
    );
  }
);

Link.displayName = 'Link';

export default Link;
