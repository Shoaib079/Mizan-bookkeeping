"use client";

/** Stable Idempotency-Key per submit intent — CURSOR_RULES §1 rule 15, Slice 11.19.
 *
 * Successful submits also broadcast `mizan:ledger-changed` so every money
 * figure (detail stickers, directory columns, hub cards) refetches. One place
 * — not an allowlist of forms. Extra invalidation is harmless; a missed emit
 * leaves a stale book.
 */

import { useCallback, useMemo, useRef } from "react";

import { emitLedgerChanged } from "@/lib/ledger-events";

export function newIdempotencyKey(): string {
  return crypto.randomUUID();
}

export type SubmitIdempotencyStore = {
  beginSubmit: () => string;
  completeSubmit: () => void;
  resetSubmit: () => void;
  /** Alias of resetSubmit — call from every failed-submit catch. */
  failSubmit: () => void;
  peekKey: () => string | null;
};

/** Pure store for tests and non-React callers. */
export function createSubmitIdempotencyStore(): SubmitIdempotencyStore {
  let key: string | null = null;
  const clear = () => {
    key = null;
  };
  return {
    beginSubmit() {
      if (!key) key = newIdempotencyKey();
      return key;
    },
    completeSubmit() {
      key = null;
      emitLedgerChanged();
    },
    resetSubmit: clear,
    // Same clear as resetSubmit. Named for catch blocks so a form that fails
    // validation does not keep minting the same key forever (server also
    // stopped caching 4xx, but client clear keeps intent obvious).
    failSubmit: clear,
    peekKey() {
      return key;
    },
  };
}

export type SubmitIdempotency = SubmitIdempotencyStore;

export function useSubmitIdempotency(): SubmitIdempotency {
  const storeRef = useRef<SubmitIdempotencyStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = createSubmitIdempotencyStore();
  }

  const beginSubmit = useCallback(() => storeRef.current!.beginSubmit(), []);
  const completeSubmit = useCallback(
    () => storeRef.current!.completeSubmit(),
    [],
  );
  const resetSubmit = useCallback(() => storeRef.current!.resetSubmit(), []);
  const failSubmit = useCallback(() => storeRef.current!.failSubmit(), []);
  const peekKey = useCallback(() => storeRef.current!.peekKey(), []);

  return useMemo(
    () => ({ beginSubmit, completeSubmit, resetSubmit, failSubmit, peekKey }),
    [beginSubmit, completeSubmit, resetSubmit, failSubmit, peekKey],
  );
}
