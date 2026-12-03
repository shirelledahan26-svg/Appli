"use client";

import { supabase } from "@/lib/supabase/client";
import { isPerson, type AccentId, type Person } from "@/lib/people";

// The bucket is private: photos are only downloaded with a valid session,
// through short-lived signed URLs. A copy is kept in this device's Cache
// Storage so the "Qui es-tu ?" screen can show them before anyone types a code.

const CACHE = "duo-photos-v1";
const META_KEY = "duo-meta";

export type Profile = {
  id: string;
  person: Person;
  display_name: string;
  accent_color: AccentId;
  photo_path: string | null;
};

type Meta = {
  profiles: Partial<Record<Person, Pick<Profile, "display_name" | "accent_color" | "photo_path">>>;
  couple: string[];
};

const cacheKey = (path: string) => `/__duo-photo/${encodeURIComponent(path)}`;

function readMeta(): Meta {
  try {
    const m = JSON.parse(window.localStorage.getItem(META_KEY) ?? "");
    if (m && typeof m === "object" && Array.isArray(m.couple)) return m;
  } catch {}
  return { profiles: {}, couple: [] };
}

async function cachedUrl(path: string | null | undefined): Promise<string | null> {
  if (!path || !("caches" in window)) return null;
  const res = await (await caches.open(CACHE)).match(cacheKey(path));
  return res ? URL.createObjectURL(await res.blob()) : null;
}

export type DeviceView = {
  profiles: Partial<Record<Person, { name: string; accent: AccentId; photo: string | null }>>;
  couple: string[];
};

/** What this device remembers (works without a session). */
export async function readDevice(): Promise<DeviceView> {
  const meta = readMeta();
  const profiles: DeviceView["profiles"] = {};
  for (const [person, p] of Object.entries(meta.profiles)) {
    if (!isPerson(person) || !p) continue;
    profiles[person] = { name: p.display_name, accent: p.accent_color, photo: await cachedUrl(p.photo_path) };
  }
  const couple = (await Promise.all(meta.couple.map(cachedUrl))).filter((u): u is string => !!u);
  return { profiles, couple };
}

/** Downloads profiles and photos with the current session and stores them on the device. */
export async function refreshDevice(): Promise<boolean> {
  const db = supabase();
  const { data: session } = await db.auth.getSession();
  if (!session.session) return false;

  const [{ data: profiles, error: e1 }, { data: photos, error: e2 }] = await Promise.all([
    db.from("profiles").select("id, person, display_name, accent_color, photo_path"),
    db.from("couple_photos").select("photo_path, position").order("position"),
  ]);
  if (e1 || e2 || !profiles) throw e1 ?? e2 ?? new Error("no profiles");

  const meta: Meta = { profiles: {}, couple: (photos ?? []).map((p) => p.photo_path) };
  for (const p of profiles as Profile[]) {
    meta.profiles[p.person] = { display_name: p.display_name, accent_color: p.accent_color, photo_path: p.photo_path };
  }

  const paths = [...Object.values(meta.profiles).map((p) => p?.photo_path), ...meta.couple].filter(
    (p): p is string => !!p,
  );
  if (paths.length && "caches" in window) {
    const cache = await caches.open(CACHE);
    const { data: signed } = await db.storage.from("photos").createSignedUrls(paths, 120);
    await Promise.all(
      (signed ?? []).map(async (s) => {
        if (!s.signedUrl || !s.path) return;
        const res = await fetch(s.signedUrl);
        if (res.ok) await cache.put(cacheKey(s.path), res);
      }),
    );
    // drop photos that are no longer used
    const keep = new Set(paths.map(cacheKey));
    for (const req of await cache.keys()) {
      if (!keep.has(new URL(req.url).pathname)) await cache.delete(req);
    }
  }
  window.localStorage.setItem(META_KEY, JSON.stringify(meta));
  return true;
}
