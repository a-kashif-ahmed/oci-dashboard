import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { logsApi, LogEntry } from "../services/api";

export default function Logs() {
  const [logs, setLogs] = useState<LogEntry[]>([]);

  useEffect(() => {
    logsApi.list().then((r) => setLogs(r.data));
  }, []);

  return (
    <div>
      <Navbar title="Audit Logs" subtitle="Login activity, compute actions, and API events" />
      <div className="p-8">
        <div className="bg-console-panel border border-console-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 text-xs uppercase tracking-wide border-b border-console-border">
                <th className="px-5 py-3">Time</th>
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Action</th>
                <th className="px-5 py-3">Detail</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id} className="border-b border-console-border last:border-0">
                  <td className="px-5 py-3 font-mono text-xs text-slate-500">
                    {l.created_at ? new Date(l.created_at).toLocaleString() : "-"}
                  </td>
                  <td className="px-5 py-3 text-slate-200">{l.username}</td>
                  <td className="px-5 py-3 text-console-cyan font-mono text-xs">{l.action}</td>
                  <td className="px-5 py-3 text-slate-400">{l.detail || "-"}</td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-slate-500">
                    No activity yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
