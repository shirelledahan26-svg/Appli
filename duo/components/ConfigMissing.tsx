export function ConfigMissing() {
  return (
    <main className="safe-top mx-auto flex min-h-full max-w-[560px] flex-col gap-3 px-6">
      <h1 className="text-[28px] font-black">Il manque la config</h1>
      <p className="text-base text-muted">
        Ajoute <code>NEXT_PUBLIC_SUPABASE_URL</code> et <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> (Supabase &gt;
        Project Settings &gt; API) dans <code>.env.local</code> ou dans Vercel, puis relance.
      </p>
    </main>
  );
}
