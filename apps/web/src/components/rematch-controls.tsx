"use client";

import Link from "next/link";
import type { ResultView } from "@adivina/shared";
import { useRematch } from "@/hooks/use-rematch";
import { ERROR_MESSAGES, RESULT_TEXT, TEXT } from "@/lib/messages";
import { Button } from "./ui/button";

interface RematchControlsProps {
  code: string;
  playerId: string;
  rematch: ResultView["rematch"];
  rival: string;
}

export function RematchControls({ code, playerId, rematch, rival }: RematchControlsProps) {
  const { propose, decline, pending, errorCode } = useRematch(code, playerId);

  return (
    <div className="flex flex-col items-center gap-3">
      {rematch.rival ? (
        <>
          <p>{RESULT_TEXT.offered(rival)}</p>
          <div className="flex gap-3">
            <Button type="button" aria-disabled={pending} onClick={propose}>
              {RESULT_TEXT.accept}
            </Button>
            <Button type="button" variant="secondary" aria-disabled={pending} onClick={decline}>
              {RESULT_TEXT.decline}
            </Button>
          </div>
        </>
      ) : (
        <Button type="button" aria-disabled={pending || rematch.me} onClick={rematch.me ? undefined : propose}>
          {rematch.me ? RESULT_TEXT.waiting : RESULT_TEXT.propose}
        </Button>
      )}
      {errorCode ? (
        <p role="alert" className="text-sm text-danger">
          {ERROR_MESSAGES[errorCode].detail}
        </p>
      ) : null}
      <Link href="/" className="font-medium text-accent underline underline-offset-4">
        {TEXT.backHome}
      </Link>
    </div>
  );
}
