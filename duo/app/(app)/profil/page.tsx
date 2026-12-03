"use client";

import { Icon } from "@/components/Icon";
import { PersonPhoto } from "@/components/PersonPhoto";
import { useSession } from "@/components/Session";

export default function Profil() {
  const { me, leave } = useSession();
  return (
    <main className="safe-top flex flex-1 flex-col items-center gap-3 overflow-y-auto px-6 pb-6">
      <h1 className="self-start text-[30px] font-black tracking-[-0.02em]">Profil</h1>
      <PersonPhoto src={me.photo} name={me.display_name} width={150} height={184} radius={26} border={5} className="mt-2" />
      <p className="text-sm font-bold text-muted">C&apos;est toi. Version originale, sans filtre.</p>
      <div className="w-full rounded-[24px] border border-line bg-white p-5 text-base leading-[1.45] text-muted">
        Prénom, couleur de page et photos : ça arrive à l&apos;étape 6.
      </div>
      <button
        type="button"
        onClick={leave}
        className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-[18px] border border-line bg-white text-base font-extrabold"
        style={{ color: "var(--accent)" }}
      >
        <Icon name="swap" size={18} />
        Changer de personne
      </button>
    </main>
  );
}
