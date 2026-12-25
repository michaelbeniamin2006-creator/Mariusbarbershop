import { MAX_STAMPS } from "@/lib/shared";

const TILT = [-8, 5, -3, 9, 4, -7, 7, -4];

export function Stamps({ count }: { count: number }) {
  return (
    <div
      role="img"
      aria-label={`${count} av ${MAX_STAMPS} stempler`}
      className="grid grid-cols-4 gap-2.5"
    >
      {TILT.map((tilt, i) => (
        <div
          key={i}
          className="grid aspect-square place-items-center rounded-xl border border-line bg-ink font-sign text-2xl text-steel"
        >
          {i < count ? (
            <div
              className="stamp-new grid size-[82%] place-items-center rounded-full bg-pole text-white"
              style={{ rotate: `${tilt}deg` }}
            >
              <Scissors />
            </div>
          ) : (
            i + 1
          )}
        </div>
      ))}
    </div>
  );
}

function Scissors() {
  return (
    <svg viewBox="0 0 24 24" className="size-3/5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="6" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="M8.2 8.1 20 19M8.2 15.9 20 5" />
    </svg>
  );
}
