"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";

export function ConversionLink({
  href,
  children,
  secondary = false,
  eventName,
}: {
  href: string;
  children: ReactNode;
  secondary?: boolean;
  eventName?: string;
}) {
  return (
    <Link prefetch={false}
      href={href}
      onClick={eventName ? () => track(eventName) : undefined}
      className={`inline-flex min-h-11 items-center justify-center rounded-full border px-5 py-2.5 text-center text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-text-primary ${
        secondary
          ? "border-border bg-surface text-text-primary hover:bg-background"
          : "border-transparent bg-primary text-text-primary hover:bg-primary-hover"
      }`}
    >
      {children}
    </Link>
  );
}
