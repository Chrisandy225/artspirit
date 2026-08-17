import clsx from "clsx";

// Eyebrow éditorial : trait fin + texte capitale espacée, pas de pastille colorée.
export default function Badge({ children, className }) {
  return (
    <span className={clsx("inline-flex items-center gap-3", className)}>
      <span className="w-6 h-px bg-brand-red" aria-hidden="true" />
      <span className="text-caption text-grey-400 uppercase">{children}</span>
    </span>
  );
}
