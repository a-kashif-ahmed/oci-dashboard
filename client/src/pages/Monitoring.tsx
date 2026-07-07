import { useEffect, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import Navbar from "../components/Navbar";
import { monitoringApi, MetricPoint } from "../services/api";

export default function Monitoring() {
  const [cpu, setCpu] = useState<MetricPoint[]>([]);
  const [memory, setMemory] = useState<MetricPoint[]>([]);
  const [storage, setStorage] = useState<MetricPoint[]>([]);

  useEffect(() => {
    monitoringApi.cpu().then((r) => setCpu(r.data));
    monitoringApi.memory().then((r) => setMemory(r.data));
    monitoringApi.storage().then((r) => setStorage(r.data));
  }, []);

  return (
    <div>
      <Navbar title="Monitoring" subtitle="Live-ish resource metrics across your fleet" />
      <div className="p-8 space-y-6">
        <MetricChart title="CPU Usage (%)" data={cpu} color="#34D3C9" />
        <MetricChart title="Memory Usage (%)" data={memory} color="#FF7A33" />
        <MetricChart title="Disk Usage (%)" data={storage} color="#818CF8" />
      </div>
    </div>
  );
}

function MetricChart({ title, data, color }: { title: string; data: MetricPoint[]; color: string }) {
  const gradientId = `grad-${title.replace(/\s/g, "")}`;
  return (
    <div className="bg-console-panel border border-console-border rounded-lg p-5">
      <p className="text-sm text-slate-300 mb-4">{title}</p>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.4} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1E2A42" />
          <XAxis dataKey="timestamp" stroke="#475569" fontSize={11} />
          <YAxis stroke="#475569" fontSize={11} />
          <Tooltip contentStyle={{ background: "#111A2C", border: "1px solid #1E2A42", fontSize: 12 }} />
          <Area type="monotone" dataKey="value" stroke={color} fill={`url(#${gradientId})`} strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
