/** Decorative flowing "threads" behind the hero. Purely visual. */
export function ThreadBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="bg-grid absolute inset-0" />

      <div className="glow inset-s-[-8%] top-[-18%] h-104 w-104 bg-brand/35" />
      <div className="glow animate-float inset-e-[-10%] top-[8%] h-120 w-120 bg-cta/25" />
      <div className="glow inset-s-[28%] bottom-[-24%] h-96 w-96 bg-secondary/30" />

      <svg
        viewBox="0 0 1440 760"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <g fill="none" strokeLinecap="round">
          <path
            className="thread-draw"
            d="M-60 220C220 96 430 336 720 256S1240 136 1500 246"
            stroke="var(--brand)"
            strokeWidth="1.8"
            opacity="0.32"
          />
          <path
            className="thread-draw [animation-delay:220ms]"
            d="M-60 340C260 206 470 476 760 386S1260 256 1500 356"
            stroke="var(--secondary)"
            strokeWidth="1.6"
            opacity="0.36"
          />
          <path
            className="thread-draw [animation-delay:440ms]"
            d="M-60 470C240 346 500 616 800 506S1280 386 1500 486"
            stroke="var(--cta)"
            strokeWidth="1.6"
            opacity="0.3"
          />
        </g>
      </svg>

      <div className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-background to-transparent" />
    </div>
  );
}
