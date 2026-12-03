"use client";

import { isPerson, type Person } from "@/lib/people";

// Everything here is per-device (this iPhone), never synced.

const STAY_KEY = "duo-stay";
const LOCK_KEY = "duo-lock";
const UNLOCKED_KEY = "duo-unlocked";

export const MAX_TRIES = 5;
export const LOCK_MS = 60_000;

/** Who chose "Rester connecté(e) sur cet iPhone" on this device. */
export function getStayPerson(): Person | null {
  if (typeof window === "undefined") return null;
  const v = window.localStorage.getItem(STAY_KEY);
  return isPerson(v) ? v : null;
}

export function setStayPerson(p: Person | null) {
  if (p) window.localStorage.setItem(STAY_KEY, p);
  else window.localStorage.removeItem(STAY_KEY);
}

/** Person whose code was typed during this app visit. */
export function getUnlocked(): Person | null {
  if (typeof window === "undefined") return null;
  const v = window.sessionStorage.getItem(UNLOCKED_KEY);
  return isPerson(v) ? v : null;
}

export function setUnlocked(p: Person | null) {
  if (p) window.sessionStorage.setItem(UNLOCKED_KEY, p);
  else window.sessionStorage.removeItem(UNLOCKED_KEY);
}

type Lock = { fails: number; until: number };

function readLock(): Lock {
  try {
    const v = JSON.parse(window.localStorage.getItem(LOCK_KEY) ?? "");
    if (typeof v?.fails === "number" && typeof v?.until === "number") return v;
  } catch {}
  return { fails: 0, until: 0 };
}

/** Milliseconds left before a new code can be tried (0 = free). */
export function lockRemaining(): number {
  return Math.max(0, readLock().until - Date.now());
}

export function registerFailure(): number {
  const l = readLock();
  const fails = l.until > Date.now() ? l.fails : l.fails + 1;
  const next: Lock = fails >= MAX_TRIES ? { fails: 0, until: Date.now() + LOCK_MS } : { fails, until: 0 };
  window.localStorage.setItem(LOCK_KEY, JSON.stringify(next));
  return next.until ? LOCK_MS : 0;
}

export function clearFailures() {
  window.localStorage.removeItem(LOCK_KEY);
}
