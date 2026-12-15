// Creates the couple, the two accounts and uploads the starting photos.
// Run once, from duo/:
//   SEED_CODE_YOEL=xxxxxx SEED_CODE_SHIRELLE=xxxxxx \
//   node --env-file=.env.local scripts/seed-users.ts /path/to/photos
//
// The photos folder must contain profil/yoel.jpg, profil/shirelle.jpg and
// couple/*.jpg (uploaded in alphabetical order). It must live OUTSIDE the repo.
// Safe to re-run: existing users get their code updated, photos are replaced.

import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";

const PEOPLE = [
  { person: "yoel", name: "Yoel", email: "yoel@duo.local", accent: "vert", codeVar: "SEED_CODE_YOEL" },
  { person: "shirelle", name: "Shirelle", email: "shirelle@duo.local", accent: "lavande", codeVar: "SEED_CODE_SHIRELLE" },
] as const;

function fail(msg: string): never {
  console.error(`\n✗ ${msg}\n`);
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url) fail("NEXT_PUBLIC_SUPABASE_URL manquant (Supabase > Project Settings > API).");
if (!serviceKey) fail("SUPABASE_SERVICE_ROLE_KEY manquant (Supabase > Project Settings > API > service_role).");

const photosDir = process.argv[2];
if (!photosDir) fail("Donne le dossier des photos en argument (ex. ~/Downloads/Duo-pour-Claude-Code/photos).");

for (const p of PEOPLE) {
  const code = process.env[p.codeVar];
  if (!code || !/^\d{6}$/.test(code)) fail(`${p.codeVar} doit contenir exactement 6 chiffres.`);
}
if (process.env.SEED_CODE_YOEL === process.env.SEED_CODE_SHIRELLE) fail("Les deux codes doivent être différents.");

const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

async function findUserByEmail(email: string) {
  for (let page = 1; page < 20; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 100 });
    if (error) fail(`Lecture des comptes impossible : ${error.message}`);
    const hit = data.users.find((u) => u.email === email);
    if (hit) return hit;
    if (data.users.length < 100) return null;
  }
  return null;
}

async function upload(path: string, file: string) {
  const body = await readFile(file);
  const { error } = await admin.storage.from("photos").upload(path, body, { contentType: "image/jpeg", upsert: true });
  if (error) fail(`Envoi de ${file} impossible : ${error.message}`);
}

async function main() {
  // couple (single row)
  const { data: couples, error: cErr } = await admin.from("couples").select("id").limit(1);
  if (cErr) fail(`Table couples introuvable. As-tu lancé la migration SQL ? (${cErr.message})`);
  let coupleId = couples?.[0]?.id as string | undefined;
  if (!coupleId) {
    const { data, error } = await admin.from("couples").insert({}).select("id").single();
    if (error) fail(error.message);
    coupleId = data.id;
  }
  console.log("✓ Couple prêt");

  for (const p of PEOPLE) {
    const password = process.env[p.codeVar]!;
    let user = await findUserByEmail(p.email);
    if (user) {
      const { error } = await admin.auth.admin.updateUserById(user.id, { password });
      if (error) fail(error.message);
    } else {
      const { data, error } = await admin.auth.admin.createUser({ email: p.email, password, email_confirm: true });
      if (error) fail(`Création du compte ${p.name} impossible : ${error.message}`);
      user = data.user;
    }

    const photoPath = `${coupleId}/profil/${p.person}.jpg`;
    await upload(photoPath, join(photosDir, "profil", `${p.person}.jpg`));

    const { error: pErr } = await admin.from("profiles").upsert({
      id: user.id,
      couple_id: coupleId,
      person: p.person,
      display_name: p.name,
      accent_color: p.accent,
      photo_path: photoPath,
    });
    if (pErr) fail(pErr.message);
    console.log(`✓ ${p.name} : compte, code et photo`);
  }

  const coupleDir = join(photosDir, "couple");
  const files = (await readdir(coupleDir)).filter((f) => /\.jpe?g$/i.test(f)).sort();
  await admin.from("couple_photos").delete().eq("couple_id", coupleId);
  for (const [i, f] of files.entries()) {
    const path = `${coupleId}/couple/${f}`;
    await upload(path, join(coupleDir, f));
    const { error } = await admin.from("couple_photos").insert({ couple_id: coupleId, photo_path: path, position: i });
    if (error) fail(error.message);
  }
  console.log(`✓ ${files.length} photos du couple`);
  console.log("\nTout est prêt. Pense à désactiver les inscriptions (voir README).\n");
}

main();
