import { PLAY_TEXT } from "@/lib/messages";
import { toUpper } from "@/lib/utils";
import { Button } from "./ui/button";

interface GuessFormProps {
  visible: string;
  missing: number;
  value: string;
  myTurn: boolean;
  pending: boolean;
  rival: string;
  onChange: (value: string, composing?: boolean) => void;
  onSubmit: () => void;
}

/** La inicial y las pistas van fijas; solo se escribe el resto. */
export function GuessForm({ visible, missing, value, myTurn, pending, rival, onChange, onSubmit }: GuessFormProps) {
  function handleSubmit(event: React.SyntheticEvent) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
      <label htmlFor="guess" className="text-sm font-medium text-muted">
        <span className="sr-only">Completa la palabra que empieza por {toUpper(visible)}. </span>
        {PLAY_TEXT.guessLabel(missing)}
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <span aria-hidden className="max-w-full break-all font-medium tracking-widest">
          {toUpper(visible)}
        </span>
        <input
          id="guess"
          value={value}
          maxLength={missing}
          readOnly={!myTurn}
          aria-disabled={!myTurn}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          onChange={(event) => onChange(event.target.value, (event.nativeEvent as InputEvent).isComposing)}
          onCompositionEnd={(event) => onChange(event.currentTarget.value)}
          className="min-h-11 w-0 min-w-32 flex-1 rounded-xl border border-line bg-paper px-4 py-3 uppercase tracking-widest focus-visible:outline-2 focus-visible:outline-accent aria-disabled:opacity-60"
        />
        <Button type="submit" aria-disabled={!myTurn || pending}>
          {PLAY_TEXT.guess}
        </Button>
      </div>
      {myTurn ? null : <p className="text-sm text-muted">{PLAY_TEXT.waitTurn(rival)}</p>}
    </form>
  );
}
