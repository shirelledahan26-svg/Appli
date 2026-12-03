export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative h-7 w-[42px]" aria-hidden="true">
        <div className="absolute left-0 top-0 size-7 rounded-full bg-[#4E8A68]" />
        <div className="absolute left-3.5 top-0 size-7 rounded-full bg-[#B9A2EE] mix-blend-multiply" />
      </div>
      <span className="text-[22px] font-black tracking-[-0.02em]">Duo</span>
    </div>
  );
}
