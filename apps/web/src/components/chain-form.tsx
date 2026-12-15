"use client";

import { useChainForm } from "@/hooks/use-chain-form";
import { CHAIN_MESSAGES, CHAIN_TEXT, ERROR_MESSAGES } from "@/lib/messages";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Field } from "./ui/field";

export function ChainForm({ code, playerId }: { code: string; playerId: string }) {
  const { words, errors, setWord, submit, pending, errorCode } = useChainForm(code, playerId);

  function handleSubmit(event: React.SyntheticEvent) {
    event.preventDefault();
    submit();
  }

  return (
    <Card title={CHAIN_TEXT.title}>
      <p className="mb-4 text-muted">{CHAIN_TEXT.help}</p>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
        {words.map((word, index) => {
          const reason = errors[index];
          return (
            <Field
              key={index}
              id={`chain-${index}`}
              label={CHAIN_TEXT.fieldLabel(index)}
              value={word}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="uppercase"
              onChange={(event) => setWord(index, event.target.value)}
              error={reason ? CHAIN_MESSAGES[reason] : null}
            />
          );
        })}
        {errorCode ? (
          <p role="alert" className="text-sm text-danger">
            {ERROR_MESSAGES[errorCode].detail}
          </p>
        ) : null}
        <Button type="submit" disabled={pending}>
          {pending ? CHAIN_TEXT.pending : CHAIN_TEXT.submit}
        </Button>
      </form>
    </Card>
  );
}
