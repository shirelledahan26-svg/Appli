"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { PersonPhoto } from "@/components/PersonPhoto";
import { useSession } from "@/components/Session";
import { supabase } from "@/lib/supabase/client";

export default function MaPage() {
  const { me, partner, leave } = useSession();
  const [openDispute, setOpenDispute] = useState(false);

  useEffect(() => {
    supabase()
      .from("disputes")
      .select("id", { count: "exact", head: true })
      .neq("status", "resolved")
      .then(({ count }) => setOpenDispute((count ?? 0) > 0));
  }, []);

  return (
    <div className="flex min-h-0 flex-1 flex-col landscape:flex-row lg:flex-row">
      {/* header: photo */}
      <section
        className="safe-top relative flex shrink-0 flex-col rounded-b-[36px] px-5 pb-0 landscape:rounded-br-[36px] landscape:rounded-bl-none landscape:pb-6 lg:w-[380px] lg:rounded-bl-none lg:pb-6"
        style={{ background: "var(--accent-tint)", height: undefined }}
      >
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <h1 className="text-2xl font-black leading-[1.2] tracking-[-0.02em]">Salut {me.display_name}</h1>
            <span className="text-sm font-bold" style={{ color: "var(--accent-dark)" }}>
              Ta page, rien qu&apos;à toi
            </span>
          </div>
          <button
            type="button"
            onClick={leave}
            className="flex h-11 items-center gap-1.5 rounded-full bg-white px-3.5 text-sm font-extrabold"
            style={{ color: "var(--accent)" }}
          >
            <Icon name="swap" size={18} />
            Changer
          </button>
        </div>
        <div className="mt-2.5 flex justify-center">
          <PersonPhoto
            src={me.photo}
            name={me.display_name}
            width={122}
            height={150}
            radius={24}
            border={5}
            className="translate-y-0 shadow-[0_6px_18px_rgba(47,93,70,0.18)]"
          />
        </div>
        <div className="h-0 landscape:hidden lg:hidden" />
      </section>

      <section className="flex min-h-0 flex-1 flex-col">
        {/* shortcuts */}
        <div className={`grid shrink-0 gap-2.5 px-4 pb-1.5 pt-3.5 ${openDispute ? "grid-cols-2" : "grid-cols-1"}`}>
          {openDispute && (
            <Link
              href="/dispute"
              className="flex h-12 items-center justify-center gap-2 rounded-[18px] bg-dispute text-[15px] font-extrabold text-dispute-ink"
            >
              <Icon name="bolt" size={18} />
              Dispute en cours
            </Link>
          )}
          <Link
            href="/ecrire"
            className="flex h-12 items-center justify-center gap-2 rounded-[18px] border border-line bg-white text-[15px] font-extrabold"
          >
            <Icon name="pen" size={18} className="text-[var(--accent)]" />
            Écrire à {partner.display_name}
          </Link>
        </div>

        {/* chat (étape 2) */}
        <div className="flex min-h-0 flex-1 flex-col justify-end gap-2.5 overflow-y-auto px-4 py-2">
          <div className="max-w-[88%] self-start rounded-[22px_22px_22px_6px] border border-line bg-white px-[15px] py-3 text-base leading-[1.4]">
            Salut {me.display_name} ! Je suis encore en train de m&apos;installer. Le chat arrive très vite, promis.
          </div>
        </div>

        <form className="flex shrink-0 items-center gap-2 px-3 pb-3 pt-2" onSubmit={(e) => e.preventDefault()}>
          <button
            type="button"
            aria-label="Historique des conversations"
            disabled
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-white text-[#4A4656] disabled:opacity-50"
          >
            <Icon name="history" size={20} stroke={2} />
          </button>
          <label className="flex min-w-0 flex-1">
            <span className="sr-only">Ton message</span>
            <input
              type="text"
              disabled
              placeholder="Dis-moi tout…"
              className="h-11 w-full rounded-[22px] border border-line bg-white px-4 text-base placeholder:text-[#7A7585] disabled:opacity-60"
            />
          </label>
          <button
            type="submit"
            aria-label="Envoyer"
            disabled
            className="flex size-11 shrink-0 items-center justify-center rounded-full text-white disabled:opacity-50"
            style={{ background: "var(--accent)" }}
          >
            <Icon name="send" size={20} stroke={2.4} />
          </button>
        </form>
      </section>
    </div>
  );
}
