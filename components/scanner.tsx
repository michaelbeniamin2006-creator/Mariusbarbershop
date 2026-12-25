"use client";

import jsQR from "jsqr";
import { useEffect, useRef, useState } from "react";

export type Scan = { phone: string } | { id: string };

function parse(text: string): Scan | null {
  const phone = text.match(PHONE_URL)?.[1];
  if (phone) return { phone: phone.replace(/%2B/i, "+") };
  const id = text.match(CARD_URL)?.[1];
  return id ? { id } : null;
}

// Nye QR-koder peker til /admin?phone=…, eldre til /kort/<id>.
const PHONE_URL = /\/admin\?phone=([^&#]+)/;
const CARD_URL = /\/kort\/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})/i;

export function Scanner({ onScan, onClose }: { onScan: (scan: Scan) => void; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const callback = useRef(onScan);
  const [message, setMessage] = useState("Hold kundens QR-kode foran kameraet");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    callback.current = onScan;
  });

  useEffect(() => {
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    function scan() {
      const el = video.current;
      if (stopped || !el || !ctx) return;
      if (el.videoWidth) {
        const scale = Math.min(1, 640 / Math.max(el.videoWidth, el.videoHeight));
        canvas.width = Math.round(el.videoWidth * scale);
        canvas.height = Math.round(el.videoHeight * scale);
        ctx.drawImage(el, 0, 0, canvas.width, canvas.height);
        const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(image.data, image.width, image.height, { inversionAttempts: "dontInvert" });
        const found = code && parse(code.data);
        if (found) {
          navigator.vibrate?.(60);
          callback.current(found);
          return;
        }
        if (code?.data) setMessage("Dette er ikke et stempelkort. Prøv kundens QR-kode.");
      }
      timer = setTimeout(scan, 120);
    }

    async function start() {
      try {
        if (!navigator.mediaDevices) throw new Error("insecure");
        const s = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: "environment", width: { ideal: 1280 } },
        });
        if (stopped || !video.current) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        video.current.srcObject = s;
        await video.current.play();
        scan();
      } catch (e) {
        if (stopped) return;
        setFailed(true);
        const name = e instanceof Error ? e.name : "";
        setMessage(
          name === "NotAllowedError"
            ? "Kameraet er blokkert. Gi nettleseren tilgang til kameraet, eller søk opp kunden."
            : "Fikk ikke åpnet kameraet. Det krever https. Du kan søke opp kunden i stedet.",
        );
      }
    }
    start();

    return () => {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <section className="space-y-3">
      {!failed && (
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-black">
          <video ref={video} playsInline muted className="size-full object-cover" />
          <div aria-hidden className="absolute inset-[18%] rounded-2xl border-4 border-white/90" />
        </div>
      )}
      <p role="status" className={failed ? "text-alarm" : "text-center text-steel"}>
        {message}
      </p>
      <button className="btn btn-quiet" onClick={onClose}>
        Lukk kameraet
      </button>
    </section>
  );
}
