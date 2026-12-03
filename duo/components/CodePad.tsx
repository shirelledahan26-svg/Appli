"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icon";
import { PersonPhoto } from "@/components/PersonPhoto";
import { ACCENTS, PEOPLE, accentVars, type AccentId, type Person } from "@/lib/people";
import { readDevice, refreshDevice } from "@/lib/photos";
import {
  clearFailures,
  getStayPerson,
  lockRemaining,
  registerFailure,
  setStayPerson,
  setUnlocked,
} from "@/lib/device";
import { supabase } from "@/lib/supabase/client";

const LETTERS: Record<string, string> = {
  "2": "ABC", "3": "DEF", "4": "GHI", "5": "JKL", "6": "MNO", "7": "PQRS", "8": "TUV", "9": "WXYZ",
};

type Status = "typing" | "checking" | "wrong" | "ok" | "error";

export function CodePad({ person }: { person: Person }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<Status>("typing");
  const [stay, setStay] = useState(false);
  const [lockLeft, setLockLeft] = useState(0);
  const [photo, setPhoto] = useState<string | null>(null);
  const [name, setName] = useState<string>(PEOPLE[person].name);
  const [accentId, setAccentId] = useState<AccentId>(PEOPLE[person].accent);
  const busy = useRef(false);

  const accent = ACCENTS[accentId];
  const female = person === "shirelle";

  useEffect(() => {
    readDevice().then((v) => {
      setStay(getStayPerson() === person);
      setLockLeft(lockRemaining());
      const p = v.profiles[person];
      if (!p) return;
      setPhoto(p.photo);
      setName(p.name);
      setAccentId(p.accent);
    });
  }, [person]);

  // countdown while locked
  useEffect(() => {
    if (lockLeft <= 0) return;
    const t = setInterval(() => setLockLeft(lockRemaining()), 500);
    return () => clearInterval(t);
  }, [lockLeft]);

  async function submit(full: string) {
    if (busy.current) return;
    busy.current = true;
    setStatus("checking");

    // decide where the session will be stored before signing in
    const previousStay = getStayPerson();
    if (stay) setStayPerson(person);
    else if (previousStay === person) setStayPerson(null);

    const db = supabase();
    const { error } = await db.auth.signInWithPassword({ email: PEOPLE[person].email, password: full });
    busy.current = false;

    if (error) {
      setStayPerson(previousStay);
      const wrongCode = error.status === 400 || /invalid/i.test(error.message);
      if (wrongCode) {
        setLockLeft(registerFailure());
        setStatus("wrong");
      } else {
        setStatus("error");
      }
      setTimeout(() => {
        setCode("");
        setStatus("typing");
      }, wrongCode ? 600 : 2500);
      return;
    }

    clearFailures();
    setUnlocked(person);
    setStatus("ok");
    refreshDevice().catch(() => {});
    setTimeout(() => router.replace("/ma-page"), 700);
  }

  function press(d: string) {
    if (status !== "typing" || lockLeft > 0 || code.length >= 6) return;
    const next = code + d;
    setCode(next);
    if (next.length === 6) submit(next);
  }

  const locked = lockLeft > 0;
  const subtitle =
    status === "ok"
      ? "Code bon. Bienvenue chez toi !"
      : status === "wrong"
        ? "Raté. Respire, et réessaie."
        : status === "error"
          ? "Pas de réponse du serveur. Réessaie dans un instant."
          : locked
            ? `Pause : encore ${Math.ceil(lockLeft / 1000)} s`
            : "Ton code à 6 chiffres";

  return (
    <main
      style={{ ...accentVars(accentId), background: accent.soft }}
      className="safe-top flex min-h-full flex-col items-center px-6"
    >
      <div className="flex w-full max-w-[420px] flex-1 flex-col items-center" style={{ paddingBottom: "max(34px, env(safe-area-inset-bottom))" }}>
        <Link
          href="/"
          className="flex h-11 items-center gap-1 self-start text-base font-extrabold"
          style={{ color: accent.deep }}
        >
          <Icon name="back" size={20} stroke={2.4} />
          Changer de personne
        </Link>

        <PersonPhoto
          src={photo}
          name={name}
          width={96}
          height={116}
          radius={20}
          className="mt-1.5"
        />
        <h1 className="mt-3 text-[28px] font-black tracking-[-0.02em]">Salut {name}</h1>
        <p className="mt-1 text-base text-muted" role="status" aria-live="polite">
          {subtitle}
        </p>

        <div className={`mt-6 flex gap-4 ${status === "wrong" ? "shake" : ""}`} aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span
              key={i}
              className="size-3.5 rounded-full border-2"
              style={{ borderColor: accent.deep, background: i < code.length ? accent.deep : "transparent" }}
            />
          ))}
        </div>

        <div className={`mt-7 grid w-[272px] grid-cols-3 gap-x-[22px] gap-y-3 ${locked ? "opacity-40" : ""}`}>
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((n) => (
            <Key key={n} onPress={() => press(n)} disabled={locked}>
              <span className="text-[30px] font-bold leading-none">{n}</span>
              <span className="h-3 text-[10px] font-extrabold tracking-[0.12em] text-muted">{LETTERS[n] ?? ""}</span>
            </Key>
          ))}
          <span />
          <Key onPress={() => press("0")} disabled={locked}>
            <span className="text-[30px] font-bold leading-none">0</span>
          </Key>
          <button
            type="button"
            aria-label="Effacer un chiffre"
            onClick={() => status === "typing" && setCode((c) => c.slice(0, -1))}
            className="flex size-[76px] items-center justify-center justify-self-center rounded-full text-[#4A4656]"
          >
            <Icon name="erase" size={28} stroke={2} />
          </button>
        </div>

        <div className="min-h-6 flex-1" />

        {status === "ok" ? (
          <div
            className="flex w-full items-center gap-3 rounded-[20px] px-4 py-3.5"
            style={{ background: accent.tint }}
          >
            <Icon name="check" size={26} stroke={2.6} className="shrink-0 text-[var(--accent)]" />
            <span className="flex-1 text-base font-extrabold" style={{ color: accent.dark }}>
              C&apos;est bien toi. Ta page s&apos;ouvre…
            </span>
          </div>
        ) : (
          <div className="flex w-full flex-col gap-3">
            <div className="flex items-center justify-between gap-3 rounded-[20px] border border-line bg-white py-2.5 pl-4 pr-3">
              <span className="text-base font-bold">Rester {female ? "connectée" : "connecté"} sur cet iPhone</span>
              <button
                type="button"
                role="switch"
                aria-checked={stay}
                aria-label={`Rester ${female ? "connectée" : "connecté"} sur cet iPhone`}
                onClick={() => setStay((s) => !s)}
                className="relative h-8 w-[52px] shrink-0 rounded-full transition-colors"
                style={{ background: stay ? accent.deep : "#CFC8DA" }}
              >
                <span
                  className="absolute top-[3px] size-[26px] rounded-full bg-white shadow-[0_1px_3px_rgba(38,34,56,0.25)] transition-[left]"
                  style={{ left: stay ? 23 : 3 }}
                />
              </button>
            </div>
            <p className="text-center text-sm font-bold text-muted">
              5 codes faux = 1 minute de pause. Le temps de respirer.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

function Key({ children, onPress, disabled }: { children: React.ReactNode; onPress: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      onClick={onPress}
      disabled={disabled}
      className="flex size-[76px] flex-col items-center justify-center gap-px justify-self-center rounded-full bg-white shadow-[0_1px_0_#E2D9F2] transition-transform active:scale-95 active:bg-[var(--accent-tint)]"
    >
      {children}
    </button>
  );
}
