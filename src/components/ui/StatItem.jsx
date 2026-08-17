export default function StatItem({ value, label }) {
  return (
    <div className="text-center px-4">
      <div className="font-display text-4xl md:text-5xl font-normal text-paper">{value}</div>
      <div className="mt-2 text-caption text-grey-400 uppercase">{label}</div>
    </div>
  );
}
