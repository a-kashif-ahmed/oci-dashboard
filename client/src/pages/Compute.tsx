import { useEffect, useState } from "react";
import { Play, Square, RotateCw, Trash2, Plus } from "lucide-react";
import Navbar from "../components/Navbar";
import { computeApi, Instance } from "../services/api";

const stateColor: Record<string, string> = {
  RUNNING: "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
  STOPPED: "text-slate-400 border-slate-400/30 bg-slate-400/10",
  PROVISIONING: "text-console-accent border-console-accent/30 bg-console-accent/10",
  TERMINATED: "text-red-400 border-red-400/30 bg-red-400/10",
};

export default function Compute() {
  const [instances, setInstances] = useState<Instance[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function refresh() {
    const res = await computeApi.list();
    setInstances(res.data);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function act(id: string, action: "start" | "stop" | "restart" | "remove") {
    setBusyId(id);
    try {
      if (action === "start") await computeApi.start(id);
      if (action === "stop") await computeApi.stop(id);
      if (action === "restart") await computeApi.restart(id);
      if (action === "remove") await computeApi.remove(id);
      await refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function createInstance(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await computeApi.create(name.trim(), "VM.Standard.E4.Flex", "AD-1");
    setName("");
    setShowCreate(false);
    await refresh();
  }

  return (
    <div>
      <Navbar title="Compute" subtitle="Manage virtual machine instances" />
      <div className="p-8 space-y-6">
        <div className="flex justify-end">
          <button
            onClick={() => setShowCreate((s) => !s)}
            className="flex items-center gap-2 bg-console-accent text-console-bg text-sm font-medium px-4 py-2 rounded-md hover:opacity-90"
          >
            <Plus size={16} /> Create VM
          </button>
        </div>

        {showCreate && (
          <form onSubmit={createInstance} className="bg-console-panel border border-console-border rounded-lg p-5 flex gap-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Instance display name"
              className="flex-1 bg-console-bg border border-console-border rounded-md px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-console-cyan"
            />
            <button type="submit" className="bg-console-cyan text-console-bg text-sm font-medium px-4 py-2 rounded-md">
              Launch
            </button>
          </form>
        )}

        <div className="bg-console-panel border border-console-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 text-xs uppercase tracking-wide border-b border-console-border">
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Shape</th>
                <th className="px-5 py-3">State</th>
                <th className="px-5 py-3">Public IP</th>
                <th className="px-5 py-3">CPU</th>
                <th className="px-5 py-3">Memory</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {instances.map((inst) => (
                <tr key={inst.id} className="border-b border-console-border last:border-0">
                  <td className="px-5 py-3 text-slate-100">{inst.display_name}</td>
                  <td className="px-5 py-3 font-mono text-xs text-slate-400">{inst.shape}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full border ${stateColor[inst.lifecycle_state] || ""}`}>
                      {inst.lifecycle_state}
                    </span>
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-slate-400">{inst.public_ip || "-"}</td>
                  <td className="px-5 py-3 text-slate-300">{inst.cpu}%</td>
                  <td className="px-5 py-3 text-slate-300">{inst.memory_gb} GB</td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      <IconButton icon={Play} onClick={() => act(inst.id, "start")} disabled={busyId === inst.id} title="Start" />
                      <IconButton icon={Square} onClick={() => act(inst.id, "stop")} disabled={busyId === inst.id} title="Stop" />
                      <IconButton icon={RotateCw} onClick={() => act(inst.id, "restart")} disabled={busyId === inst.id} title="Restart" />
                      <IconButton icon={Trash2} onClick={() => act(inst.id, "remove")} disabled={busyId === inst.id} title="Delete" danger />
                    </div>
                  </td>
                </tr>
              ))}
              {instances.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-slate-500">
                    No instances yet. Create one to get started.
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

function IconButton({
  icon: Icon,
  onClick,
  disabled,
  title,
  danger,
}: {
  icon: any;
  onClick: () => void;
  disabled?: boolean;
  title: string;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`p-2 rounded-md border border-console-border hover:bg-white/5 disabled:opacity-40 ${
        danger ? "text-red-400 hover:border-red-400/40" : "text-slate-300 hover:border-console-cyan/40"
      }`}
    >
      <Icon size={14} />
    </button>
  );
}
