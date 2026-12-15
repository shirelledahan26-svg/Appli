/* eslint-disable @next/next/no-img-element -- blob: URLs from the device cache */

/** Vertical rounded frame with a white border. Falls back to the initial. */
export function PersonPhoto({
  src,
  name,
  width,
  height,
  radius,
  border = 4,
  className = "",
}: {
  src: string | null | undefined;
  name: string;
  width: number;
  height: number;
  radius: number;
  border?: number;
  className?: string;
}) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden border-white bg-white/60 ${className}`}
      style={{ width, height, borderRadius: radius, borderWidth: border }}
    >
      {src ? (
        <img src={src} alt={`Photo de ${name}`} className="size-full object-cover object-top" />
      ) : (
        <span className="text-[40px] font-black text-[var(--accent)]" aria-label={`Photo de ${name}`}>
          {name.slice(0, 1)}
        </span>
      )}
    </div>
  );
}
