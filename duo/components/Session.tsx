"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { PEOPLE, accentVars, type Person } from "@/lib/people";
import { getStayPerson, getUnlocked, setUnlocked } from "@/lib/device";
import { readDevice, refreshDevice, type Profile } from "@/lib/photos";

type Me = Profile & { photo: string | null };
type SessionValue = { me: Me; partner: Me; leave: () => Promise<void> };

const Ctx = createContext<SessionValue | null>(null);

export function useSession() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSession outside SessionGate");
  return v;
}

/**
 * Lets the page render only for the person whose code was typed in this
 * visit, or who chose "Rester connecté(e)" on this device.
 */
export function SessionGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [value, setValue] = useState<SessionValue | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const db = supabase();
      const { data } = await db.auth.getSession();
      const email = data.session?.user.email;
      const person = (Object.keys(PEOPLE) as Person[]).find((p) => PEOPLE[p].email === email);
      if (!person || (person !== getStayPerson() && person !== getUnlocked())) {
        router.replace("/");
        return;
      }

      const { data: rows, error: dbError } = await db
        .from("profiles")
        .select("id, person, display_name, accent_color, photo_path");
      if (dbError || !rows) {
        if (alive) setError("La base ne répond pas. Elle fait peut-être la sieste : réessaie dans une minute.");
        return;
      }
      await refreshDevice().catch(() => {});
      const device = await readDevice();
      const withPhoto = (p: Person): Me => {
        const row = (rows as Profile[]).find((r) => r.person === p);
        const base: Profile = row ?? {
          id: "",
          person: p,
          display_name: PEOPLE[p].name,
          accent_color: PEOPLE[p].accent,
          photo_path: null,
        };
        return { ...base, photo: device.profiles[p]?.photo ?? null };
      };

      const leave = async () => {
        setUnlocked(null);
        if (getStayPerson() !== person) await db.auth.signOut({ scope: "local" });
        router.replace("/");
      };

      if (alive) setValue({ me: withPhoto(person), partner: withPhoto(PEOPLE[person].partner), leave });
    })();
    return () => {
      alive = false;
    };
  }, [router]);

  if (error) {
    return (
      <main className="safe-top mx-auto flex min-h-full max-w-[560px] flex-col gap-3 px-6">
        <h1 className="text-[28px] font-black">Oups</h1>
        <p className="text-base text-muted">{error}</p>
        <button
          type="button"
          onClick={() => location.reload()}
          className="mt-2 h-12 self-start rounded-full bg-ink px-6 font-extrabold text-white"
        >
          Réessayer
        </button>
      </main>
    );
  }
  if (!value) return <div className="h-full bg-bg" aria-busy="true" />;

  return (
    <Ctx.Provider value={value}>
      <div style={accentVars(value.me.accent_color)} className="contents">
        {children}
      </div>
    </Ctx.Provider>
  );
}
