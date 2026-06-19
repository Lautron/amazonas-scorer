import { Check, Megaphone } from 'lucide-react';

type AmazonasToggleProps = {
  selected: boolean;
  onClick: () => void;
};

export function AmazonasToggle({ selected, onClick }: AmazonasToggleProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={
        'flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-4 text-base font-bold transition-all duration-150 active:scale-95 ' +
        (selected
          ? 'bg-amber-400 text-emerald-950 shadow-md hover:bg-amber-300'
          : 'bg-emerald-900 text-stone-50 hover:bg-emerald-800')
      }
    >
      {selected ? (
        <>
          <Check className="h-5 w-5" strokeWidth={2.5} />
          Said Amazonas
        </>
      ) : (
        <>
          <Megaphone className="h-5 w-5" strokeWidth={2.5} />
          Mark Amazonas
        </>
      )}
    </button>
  );
}
