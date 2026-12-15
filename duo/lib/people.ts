export type Person = "yoel" | "shirelle";

export const PEOPLE: Record<Person, { name: string; email: string; accent: AccentId; partner: Person }> = {
  yoel: { name: "Yoel", email: "yoel@duo.local", accent: "vert", partner: "shirelle" },
  shirelle: { name: "Shirelle", email: "shirelle@duo.local", accent: "lavande", partner: "yoel" },
};

export function isPerson(v: unknown): v is Person {
  return v === "yoel" || v === "shirelle";
}

export type AccentId = "vert" | "lavande" | "peche" | "ciel" | "beurre" | "rose";

/** name, light tint, deep accent, soft page background (values from Profil.dc.html / Code.dc.html) */
export const ACCENTS: Record<AccentId, { name: string; tint: string; deep: string; soft: string; dark: string }> = {
  vert: { name: "Vert forêt", tint: "#DDEBE2", deep: "#2F5D46", soft: "#F3F7F4", dark: "#2B5741" },
  lavande: { name: "Lavande", tint: "#ECE4FA", deep: "#6A4CB4", soft: "#F7F4FC", dark: "#4E3590" },
  peche: { name: "Pêche", tint: "#FFE3D9", deep: "#B54A31", soft: "#FFF6F2", dark: "#8E3722" },
  ciel: { name: "Ciel", tint: "#DCEFFC", deep: "#1E5F8C", soft: "#F2F9FE", dark: "#164A6E" },
  beurre: { name: "Beurre", tint: "#FFF0CC", deep: "#6E4A00", soft: "#FFFAEE", dark: "#573A00" },
  rose: { name: "Rose", tint: "#FCE1EC", deep: "#A23A6A", soft: "#FEF4F8", dark: "#802C53" },
};

export function accentVars(id: AccentId | undefined | null): React.CSSProperties {
  const a = ACCENTS[id ?? "vert"] ?? ACCENTS.vert;
  return {
    "--accent": a.deep,
    "--accent-tint": a.tint,
    "--accent-soft": a.soft,
    "--accent-dark": a.dark,
  } as React.CSSProperties;
}
