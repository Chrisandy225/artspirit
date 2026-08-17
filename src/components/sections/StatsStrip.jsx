import Reveal from "../ui/Reveal";
import StatItem from "../ui/StatItem";
import { stats } from "../../data/services";

export default function StatsStrip() {
  return (
    <section className="border-b border-surface-border">
      <div className="container-app py-12">
        <Reveal>
          <div className="grid grid-cols-3 divide-x divide-surface-border">
            {stats.map((stat) => (
              <StatItem key={stat.id} value={stat.value} label={stat.label} />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
