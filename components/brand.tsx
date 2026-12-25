export function Brand({ small = false }: { small?: boolean }) {
  return (
    <div className="flex items-stretch gap-4">
      <div aria-hidden className={`pole shrink-0 rounded-full ${small ? "w-2" : "w-3"}`} />
      <p className={`font-sign leading-[0.9] ${small ? "text-2xl" : "text-6xl"}`}>
        Marius
        <br />
        barbershop
      </p>
    </div>
  );
}
