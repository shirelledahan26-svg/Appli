"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { Icon } from "@/components/Icon";
import { PersonPhoto } from "@/components/PersonPhoto";
import { Slideshow } from "@/components/Slideshow";
import { ConfigMissing } from "@/components/ConfigMissing";
import { ACCENTS, PEOPLE, accentVars, type Person } from "@/lib/people";
import { readDevice, refreshDevice, type DeviceView } from "@/lib/photos";
import { getStayPerson, getUnlocked } from "@/lib/device";
import { isConfigured, supabase } from "@/lib/supabase/client";

const ORDER: Person[] = ["yoel", "shirelle"];

export default function WhoAreYou() {
  const router = useRouter();
  const [view, setView] = useState<DeviceView>({ profiles: {}, couple: [] });
  const [opensDirectly, setOpensDirectly] = useState<Person | null>(null);

  useEffect(() => {
    if (!isConfigured()) return;
    let alive = true;
    readDevice().then((v) => alive && setView(v));
    supabase()
      .auth.getSession()
      .then(async ({ data }) => {
        const email = data.session?.user.email;
        const owner = ORDER.find((p) => PEOPLE[p].email === email) ?? null;
        const stay = getStayPerson();
        if (owner && (owner === stay || owner === getUnlocked())) {
          if (alive) setOpensDirectly(owner);
        }
        if (owner && (await refreshDevice().catch(() => false))) {
          const v = await readDevice();
          if (alive) setView(v);
        }
      });
    return () => {
      alive = false;
    };
  }, []);

  if (!isConfigured()) return <ConfigMissing />;

  const open = (p: Person) => router.push(opensDirectly === p ? "/ma-page" : `/code/${p}`);

  return (
    <main className="safe-top mx-auto flex min-h-full max-w-[560px] flex-col gap-5 px-6 pb-10">
      <Logo />
      <div className="flex flex-col gap-2">
        <h1 className="text-[38px] font-black leading-[1.1] tracking-[-0.02em]">Qui es-tu ?</h1>
        <p className="text-[17px] leading-[1.45] text-muted">Touche ta carte. Pas celle de l&apos;autre, petit malin.</p>
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        {ORDER.map((p) => {
          const prof = view.profiles[p];
          const name = prof?.name ?? PEOPLE[p].name;
          const accent = ACCENTS[prof?.accent ?? PEOPLE[p].accent];
          const direct = opensDirectly === p;
          return (
            <button
              key={p}
              type="button"
              onClick={() => open(p)}
              style={{ ...accentVars(prof?.accent ?? PEOPLE[p].accent), background: accent.tint }}
              className="flex flex-col items-center gap-3 rounded-[30px] px-2.5 pb-3.5 pt-4 transition-transform active:scale-[0.98]"
            >
              <PersonPhoto src={prof?.photo} name={name} width={122} height={148} radius={22} />
              <span className="text-2xl font-black">{name}</span>
              <span
                className="flex items-center gap-1.5 rounded-full bg-white px-3 py-[7px] text-sm font-extrabold"
                style={{ color: accent.deep }}
              >
                <Icon name={direct ? "check" : "lock"} size={15} stroke={direct ? 2.6 : 2.4} />
                {direct ? "Cet iPhone" : "Code"}
              </span>
            </button>
          );
        })}
      </div>

      <Slideshow photos={view.couple} />

      <p className="flex items-start gap-2 text-sm font-bold leading-[1.45] text-muted">
        <Icon name="shield" size={18} className="mt-px shrink-0 text-yoel" />
        Chaque page est privée : la carte de l&apos;autre demande toujours son code.
      </p>
    </main>
  );
}
