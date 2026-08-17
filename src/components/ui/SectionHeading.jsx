import clsx from "clsx";
import Badge from "./Badge";

export default function SectionHeading({
  eyebrow,
  title,
  accent,
  description,
  align = "left",
  className,
}) {
  return (
    <div
      className={clsx(
        "max-w-xl",
        align === "center" ? "mx-auto text-center" : "text-left",
        className
      )}
    >
      {eyebrow && <Badge className={clsx("mb-5", align === "center" && "justify-center")}>{eyebrow}</Badge>}
      <h2 className="text-h2 text-paper font-display">
        {title}
        {accent && <span className="block italic text-brand-red">{accent}</span>}
      </h2>
      {description && (
        <p className="mt-4 text-grey-300 text-[15px] leading-relaxed">{description}</p>
      )}
    </div>
  );
}
