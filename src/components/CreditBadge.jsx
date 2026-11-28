const GDGOC_LETTERS = [
  { char: 'G', color: 'text-google-blue' },
  { char: 'D', color: 'text-google-red' },
  { char: 'G', color: 'text-google-yellow' },
  { char: 'o', color: 'text-google-green' },
  { char: 'C', color: 'text-google-blue' },
]

export default function CreditBadge() {
  return (
    <aside
      aria-label="Developed by GDGoC: PolyU"
      className="pointer-events-none fixed right-4 top-4 z-[60] hidden lg:block"
    >
      <div className="relative">
        <div aria-hidden="true" className="gdg-glow absolute -inset-1 rounded-[24px] opacity-70 blur-lg" />
        <div
          className="gdg-border"
          style={{ '--gdg-border-radius': '20px', '--gdg-border-face': '#1b1b24' }}
        >
          <div className="flex aspect-square w-[clamp(7rem,8.5vw,9rem)] flex-col items-center justify-center gap-1 bg-gradient-to-b from-white/[0.07] to-transparent px-2 text-center leading-none">
            <span className="text-[clamp(0.9rem,1.05vw,1.1rem)] uppercase tracking-[0.05em] text-neutral-400">
              Developed by
            </span>
            <span className="text-[clamp(2rem,2.6vw,2.6rem)] drop-shadow-[0_0_10px_rgba(255,255,255,0.25)]">
              {GDGOC_LETTERS.map(({ char, color }, i) => (
                <span key={i} className={color}>
                  {char}
                </span>
              ))}
              <span className="text-neutral-300">:</span>
            </span>
            <span className="text-[clamp(1.4rem,1.8vw,1.8rem)] text-neutral-50 drop-shadow-[0_0_8px_rgba(255,255,255,0.35)]">
              PolyU
            </span>
          </div>
        </div>
      </div>
    </aside>
  )
}
