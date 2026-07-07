import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Server, HardDrive, AlertTriangle, DollarSign } from "lucide-react";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";
import { monitoringApi, Summary, MetricPoint } from "../services/api";

export default function Dashboard() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [cpu, setCpu] = useState<MetricPoint[]>([]);
  const [memory, setMemory] = useState<MetricPoint[]>([]);

  useEffect(() => {
    monitoringApi.summary().then((r) => setSummary(r.data));
    monitoringApi.cpu().then((r) => setCpu(r.data));
    monitoringApi.memory().then((r) => setMemory(r.data));
  }, []);

  return (
    <div>
      <Navbar title="Dashboard" subtitle="Cloud health at a glance" />
      <div className="p-8 space-y-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Running Instances" value={summary?.running_instances ?? "-"} icon={Server} tone="cyan" />
          <StatCard label="Stopped Instances" value={summary?.stopped_instances ?? "-"} icon={Server} />
          <StatCard
            label="Storage Used"
            value={summary ? `${summary.storage_used_gb} / ${summary.total_storage_gb} GB` : "-"}
            icon={HardDrive}
          />
          <StatCard label="Open Alerts" value={summary?.open_alerts ?? "-"} icon={AlertTriangle} tone="accent" />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <ChartPanel title="CPU Usage (%)" data={cpu} color="#34D3C9" />
          <ChartPanel title="Memory Usage (%)" data={memory} color="#FF7A33" />
        </div>

        <div className="bg-console-panel border border-console-border rounded-lg p-5 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Estimated Monthly Cost</p>
            <p className="text-2xl font-mono font-semibold text-slate-100 mt-1">
              ${summary?.monthly_cost_estimate_usd?.toFixed(2) ?? "-"}
            </p>
          </div>
          <DollarSign className="text-slate-600" size={28} />
        </div>
      </div>
    </div>
  );
}

function ChartPanel({ title, data, color }: { title: string; data: MetricPoint[]; color: string }) {
  return (
    <div className="bg-console-panel border border-console-border rounded-lg p-5">
      <p className="text-sm text-slate-300 mb-4">{title}</p>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1E2A42" />
          <XAxis dataKey="timestamp" stroke="#475569" fontSize={11} />
          <YAxis stroke="#475569" fontSize={11} />
          <Tooltip
            contentStyle={{ background: "#111A2C", border: "1px solid #1E2A42", fontSize: 12 }}
            labelStyle={{ color: "#94A3B8" }}
          />
          <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
