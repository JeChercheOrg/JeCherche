"use client";

import { useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Menu, X } from "lucide-react";

interface HeaderNavigationProps {
  menuLabel: string;
  navigationLabel: string;
  toolbar: ReactNode;
  children: ReactNode;
}

export function HeaderNavigation({ menuLabel, navigationLabel, toolbar, children }: HeaderNavigationProps) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  function closeMenu() {
    button.current?.focus();
    setOpen(false);
  }

  function handleLinkClick(event: MouseEvent<HTMLDivElement>) {
    if (
      open && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey &&
      event.target instanceof Element && event.target.closest("a[href]")
    ) {
      closeMenu();
    }
  }

  return (
    <div
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onClick={handleLinkClick}
      onKeyDown={(event) => {
        if (!open || event.key !== "Escape") return;
        event.preventDefault();
        closeMenu();
      }}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:h-16 sm:gap-4">
        {toolbar}
        <button
          ref={button}
          type="button"
          aria-controls={id}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md text-text-primary hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-primary lg:hidden"
        >
          {open ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
          <span className="sr-only">{menuLabel}</span>
        </button>
      </div>
      <nav
        id={id}
        aria-label={navigationLabel}
        className={`${open ? "block" : "hidden"} absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-y border-border bg-surface shadow-lg lg:static lg:block lg:max-h-none lg:overflow-visible lg:border-b-0 lg:shadow-none`}
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-2 lg:flex-row lg:flex-wrap lg:items-center">
          {children}
        </div>
      </nav>
    </div>
  );
}
