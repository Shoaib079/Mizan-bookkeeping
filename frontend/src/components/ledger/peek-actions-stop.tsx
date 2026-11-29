"use client";

/** Wrap Edit/Void controls so a row-level peek click does not fire. */

export function PeekActionsStop({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="presentation"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      {children}
    </div>
  );
}
