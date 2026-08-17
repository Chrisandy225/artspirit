import * as Icons from "lucide-react";
import clsx from "clsx";

// Plus de blob rond coloré — un cadre fin, discret, cohérent avec les crochets
// de cadrage utilisés ailleurs sur le site.
export default function IconBadge({ icon, size = "md", className }) {
  const Icon = Icons[icon] || Icons.Camera;
  const sizes = {
    sm: "w-9 h-9",
    md: "w-11 h-11",
    lg: "w-14 h-14",
  };
  const iconSizes = { sm: 16, md: 20, lg: 24 };

  return (
    <div
      className={clsx(
        "flex items-center justify-center rounded-card border border-surface-border text-brand-red",
        sizes[size],
        className
      )}
    >
      <Icon size={iconSizes[size]} strokeWidth={1.5} />
    </div>
  );
}
