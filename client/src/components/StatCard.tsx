import { LucideIcon } from "lucide-react";

interface Props {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "accent" | "cyan" | "default";
}

const toneMap = {
  accent: "text-console-accent border-console-accent/30",
  cyan: "text-console-cyan border-console-cyan/30",
  default: "text-slate-200 border-console-border",
};

export default function StatCard({ label, value, icon: Icon, tone = "default" }: Props) {
  return (
    <div className={`bg-console-panel border rounded-lg p-5 ${toneMap[tone]}`}>
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
        <Icon size={16} className={toneMap[tone].split(" ")[0]} />
      </div>
      <p className="text-2xl font-mono font-semibold mt-2 text-slate-100">{value}</p>
    </div>
  );
}
