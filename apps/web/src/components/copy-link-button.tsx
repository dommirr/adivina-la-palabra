"use client";

import { useEffect, useState } from "react";
import { Button } from "./ui/button";

type CopyState = "idle" | "copied" | "manual";

export function CopyLinkButton({ link }: { link: string }) {
  const [state, setState] = useState<CopyState>("idle");

  useEffect(() => {
    if (state !== "copied") return;
    const timer = setTimeout(() => setState("idle"), 3000);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setState("copied");
    } catch {
      setState("manual");
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <Button onClick={copy}>Copiar enlace</Button>
      <p role="status" aria-live="polite" className="min-h-6 text-sm text-success">
        {state === "copied" ? "¡Enlace copiado!" : null}
        {state === "manual" ? "No pudimos copiarlo solo. Copia el enlace de abajo." : null}
      </p>
      {state === "manual" ? (
        <input
          readOnly
          aria-label="Enlace de la partida"
          value={link}
          onFocus={(event) => event.currentTarget.select()}
          className="rounded-xl border border-line bg-paper px-3 py-2 text-sm"
        />
      ) : null}
    </div>
  );
}
