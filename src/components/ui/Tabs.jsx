import clsx from "clsx";
import * as Icons from "lucide-react";

export default function Tabs({ items, activeId, onChange }) {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {items.map((item) => {
        const Icon = item.icon ? Icons[item.icon] : null;
        const isActive = activeId === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            className={clsx(
              "inline-flex items-center gap-2 rounded-pill px-5 py-2.5 text-sm font-semibold transition-colors duration-300 ease-default border",
              isActive
                ? "bg-brand-red text-white border-brand-red"
                : "bg-transparent text-grey-300 border-surface-border hover:border-brand-red hover:text-paper"
            )}
          >
            {Icon && <Icon size={16} />}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
