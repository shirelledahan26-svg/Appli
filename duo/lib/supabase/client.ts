"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getStayPerson } from "@/lib/device";
import { PEOPLE } from "@/lib/people";

const STORAGE_KEY = "duo-auth";

/**
 * Session storage that follows the "Rester connecté(e)" switch:
 * - stay on  -> localStorage (survives closing the app)
 * - stay off -> sessionStorage (gone when the app is closed)
 */
const authStorage = {
  getItem(key: string) {
    return window.sessionStorage.getItem(key) ?? window.localStorage.getItem(key);
  },
  setItem(key: string, value: string) {
    // Only the person who chose "Rester connecté(e)" keeps a lasting session.
    const stay = getStayPerson();
    let email: string | undefined;
    try {
      email = JSON.parse(value)?.user?.email;
    } catch {}
    if (stay && email === PEOPLE[stay].email) {
      window.localStorage.setItem(key, value);
      window.sessionStorage.removeItem(key);
    } else {
      window.sessionStorage.setItem(key, value);
      window.localStorage.removeItem(key);
    }
  },
  removeItem(key: string) {
    window.sessionStorage.removeItem(key);
    window.localStorage.removeItem(key);
  },
};

let client: SupabaseClient | null = null;

export function isConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function supabase(): SupabaseClient {
  if (!client) {
    client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { storage: authStorage, storageKey: STORAGE_KEY, persistSession: true, autoRefreshToken: true },
    });
  }
  return client;
}
