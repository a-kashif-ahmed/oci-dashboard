import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Cloud } from "lucide-react";

export default function Login() {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(username, password);
      navigate("/");
    } catch {
      setError("Invalid username or password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-console-bg px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 mb-8 justify-center">
          <Cloud className="text-console-cyan" size={22} />
          <span className="font-mono text-console-cyan tracking-widest text-sm">OCI // CONSOLE</span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-console-panel border border-console-border rounded-lg p-7"
        >
          <h2 className="text-lg font-semibold text-slate-100 mb-1">Sign in</h2>
          <p className="text-sm text-slate-500 mb-6">Access the cloud management console.</p>

          <label className="block text-xs uppercase tracking-wide text-slate-500 mb-1">Username</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full mb-4 bg-console-bg border border-console-border rounded-md px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-console-cyan"
          />

          <label className="block text-xs uppercase tracking-wide text-slate-500 mb-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full mb-2 bg-console-bg border border-console-border rounded-md px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-console-cyan"
          />

          {error && <p className="text-console-accent text-xs mt-2">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-6 bg-console-accent text-console-bg font-medium rounded-md py-2 text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>

          <p className="text-xs text-slate-600 mt-4 text-center">
            Demo accounts: admin/admin123 · dev/dev123 · viewer/viewer123
          </p>
        </form>
      </div>
    </div>
  );
}
