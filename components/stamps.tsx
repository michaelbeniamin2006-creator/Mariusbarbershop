import { PAID_CUTS } from "@/lib/shared";

const TILT = [-8, 5, -3, 9, -6];

export function Stamps({ count }: { count: number }) {
  const ready = count >= PAID_CUTS;
  return (
    <div
      role="img"
      aria-label={`${Math.min(count, PAID_CUTS)} av ${PAID_CUTS} klipp${ready ? ", gratis klipp klart" : ""}`}
      className="grid grid-cols-3 gap-3"
    >
      {TILT.map((tilt, i) => (
        <div
          key={i}
          className="grid aspect-square place-items-center rounded-xl border border-line bg-ink font-sign text-3xl text-steel"
        >
          {i < count ? (
            <div
              className="stamp-new grid size-[80%] place-items-center rounded-full bg-pole text-white"
              style={{ rotate: `${tilt}deg` }}
            >
              <Scissors />
            </div>
          ) : (
            i + 1
          )}
        </div>
      ))}
      <div
        className={`flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-gold text-center ${
          ready ? "gold-ready bg-gold text-ink" : "bg-ink text-gold"
        }`}
      >
        <Crown />
        <span className="font-sign text-base leading-none min-[360px]:text-lg">
          Gratis
          <br />
          klipp
        </span>
      </div>
    </div>
  );
}

function Crown() {
  return (
    <svg viewBox="0 0 24 24" className="w-2/5" fill="currentColor">
      <path d="M3 7.5 7.6 11 12 4l4.4 7L21 7.5 19.2 17H4.8zM4.8 18.5h14.4V21H4.8z" />
    </svg>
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
