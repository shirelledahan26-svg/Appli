export function Soon({ title, line }: { title: string; line: string }) {
  return (
    <main className="safe-top flex flex-1 flex-col gap-2 overflow-y-auto px-6">
      <h1 className="text-[30px] font-black tracking-[-0.02em]">{title}</h1>
      <div className="mt-4 rounded-[24px] border border-line bg-white p-5">
        <p className="text-base leading-[1.45] text-muted">{line}</p>
      </div>
    </main>
  );
}
