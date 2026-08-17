import { useState } from "react";
import { ChevronDown } from "lucide-react";
import clsx from "clsx";

export default function Accordion({ items }) {
  const [openId, setOpenId] = useState(null);

  return (
    <div className="divide-y divide-surface-border border-y border-surface-border">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="w-full flex items-center justify-between py-5 text-left"
              aria-expanded={isOpen}
            >
              <span className="font-display text-lg md:text-xl text-paper pr-6">
                {item.question}
              </span>
              <ChevronDown
                size={20}
                className={clsx(
                  "shrink-0 text-brand-red transition-transform duration-300 ease-default",
                  isOpen && "rotate-180"
                )}
              />
            </button>
            <div
              className={clsx(
                "grid transition-all duration-300 ease-default overflow-hidden",
                isOpen ? "grid-rows-[1fr] pb-5" : "grid-rows-[0fr]"
              )}
            >
              <div className="overflow-hidden">
                <p className="text-grey-300 text-sm md:text-base leading-relaxed">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
