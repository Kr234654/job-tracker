import { useEffect, useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const STATUS = { applied: "#3b82f6", interview: "#a855f7", offer: "#22c55e", rejected: "#f87171" };
type Status = keyof typeof STATUS;
type Job = { id: number; company: string; role: string; status: Status; created_at: string };
const names = Object.keys(STATUS) as Status[];

async function api(path: string, method = "GET", body?: object) {
  const token = localStorage.getItem("token");
  const res = await fetch(`/api/${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Token ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok && !text.startsWith("{")) throw new Error("Server not reachable. Start the Django backend.");
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(data.detail ?? data.non_field_errors?.[0] ?? [data.error].flat().join(" "));
  return data;
}

function Login({ onLogin }: { onLogin: () => void }) {
  const [username, setU] = useState("");
  const [password, setP] = useState("");
  const [isNew, setNew] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      if (isNew) await api("register/", "POST", { username, password });
      const { token } = await api("login/", "POST", { username, password });
      localStorage.setItem("token", token);
      onLogin();
    } catch (err) { setError((err as Error).message); }
  }
  return (
    <div className="auth">
      <section className="hero">
        <h2>Track every application.<br />Land your next role.</h2>
        <svg viewBox="0 0 400 220" role="img" aria-label="Office buildings and a rising career graph">
          <g fill="#1e3a6e">{[[20,90],[80,50],[140,110],[290,70],[345,120]].map(([x, y]) => <rect key={x} x={x} y={y} width="45" height={220 - y} rx="4" />)}</g>
          <g fill="#7dd3fc">{[[32,105],[92,66],[92,96],[152,126],[302,86],[302,116],[357,136]].map(([x, y]) => <rect className="win" key={`${x}-${y}`} x={x} y={y} width="21" height="10" />)}</g>
          <path className="graph" d="M10 200 L90 165 L160 180 L240 110 L300 125 L385 25" fill="none" stroke="#2dd4bf" strokeWidth="5" strokeLinecap="round" />
          <circle className="win" cx="385" cy="25" r="9" fill="#2dd4bf" />
        </svg>
        <div className="chips"><span>Applied</span><span>Interview</span><span>Offer</span></div>
      </section>
      <form className="login" onSubmit={submit}>
        <h1>Job Tracker</h1>
        <p>{isNew ? "Create your account" : "Sign in to continue"}</p>
        <input placeholder="Username" value={username} onChange={(e) => setU(e.target.value)} required />
        <input placeholder="Password" type="password" value={password} onChange={(e) => setP(e.target.value)} required />
        {error && <p role="alert">{error}</p>}
        <button>{isNew ? "Sign up" : "Sign in"}</button>
        <button type="button" className="link" onClick={() => setNew(!isNew)}>{isNew ? "Back to sign in" : "Create account"}</button>
      </form>
    </div>
  );
}

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  async function run(action?: () => Promise<unknown>) {
    try {
      await action?.();
      setJobs(await api("jobs/"));
      setError("");
    } catch (err) { setError((err as Error).message); }
  }
  useEffect(() => { run(); }, []);

  const count = (s: Status) => jobs.filter((j) => j.status === s).length;
  const rate = jobs.length ? Math.round(((jobs.length - count("applied")) / jobs.length) * 100) : 0;
  let at = 0;
  const slices = names.map((s) => `${STATUS[s]} ${at}% ${(at += (count(s) / (jobs.length || 1)) * 100)}%`).join(",");
  const shown = jobs.filter((j) => `${j.company} ${j.role}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="app">
      <aside>
        <h1>Job Tracker</h1>
        <a href="#top">Dashboard</a><a href="#list">Applications</a>
        <button className="link" onClick={onLogout}>Logout</button>
      </aside>
      <main id="top">
        <header><h2>Dashboard</h2><input placeholder="Search company or role" value={search} onChange={(e) => setSearch(e.target.value)} /></header>
        {error && <p role="alert">{error}</p>}
        <div className="stats">
          {[["Applications", jobs.length, "#3b82f6"], ["Interviews", count("interview"), "#a855f7"], ["Offers", count("offer"), "#22c55e"], ["Response Rate", `${rate}%`, "#f59e0b"]].map(([label, value, color]) => (
            <div className="card stat" key={label} style={{ borderTopColor: String(color) }}><span>{label}</span><strong style={{ color: String(color) }}>{value}</strong></div>
          ))}
        </div>
        <div className="charts">
          <section className="card">
            <h3>By status</h3>
            <div className="row">
              <div className="donut" style={{ background: jobs.length ? `conic-gradient(${slices})` : "#24344f" }} />
              <ul>{names.map((s) => <li key={s}><i style={{ background: STATUS[s] }} />{s} ({count(s)})</li>)}</ul>
            </div>
          </section>
          <section className="card">
            <h3>Application funnel</h3>
            {([["Applied", jobs.length], ["Interview", count("interview") + count("offer")], ["Offer", count("offer")]] as const).map(([label, n], i) => (
              <div className="bar" key={label}><span>{label}</span><div><i style={{ width: `${(n / (jobs.length || 1)) * 100}%`, background: STATUS[names[i]] }} /></div><b>{n}</b></div>
            ))}
          </section>
        </div>
        <section className="card" id="list">
          <h3>Applications</h3>
          <form onSubmit={(e) => { e.preventDefault(); run(async () => { await api("jobs/", "POST", { company, role }); setCompany(""); setRole(""); }); }}>
            <input placeholder="Company" value={company} onChange={(e) => setCompany(e.target.value)} required />
            <input placeholder="Role" value={role} onChange={(e) => setRole(e.target.value)} required />
            <button>Add job</button>
          </form>
          <div className="scroll"><table>
            <thead><tr><th>Company</th><th>Role</th><th>Status</th><th>Date</th><th /></tr></thead>
            <tbody>{shown.map((j) => (
              <tr key={j.id}>
                <td><em>{j.company[0].toUpperCase()}</em>{j.company}</td><td>{j.role}</td>
                <td><select aria-label="Status" value={j.status} style={{ color: STATUS[j.status] }} onChange={(e) => run(() => api(`jobs/${j.id}/`, "PATCH", { status: e.target.value }))}>{names.map((s) => <option key={s}>{s}</option>)}</select></td>
                <td>{new Date(j.created_at).toLocaleDateString("en-IN")}</td>
                <td><button className="link" onClick={() => run(() => api(`jobs/${j.id}/`, "DELETE"))}>Delete</button></td>
              </tr>
            ))}</tbody>
          </table></div>
          {!shown.length && <p>No jobs found. Add one above.</p>}
        </section>
      </main>
    </div>
  );
}

function App() {
  const [logged, setLogged] = useState(!!localStorage.getItem("token"));
  return logged ? <Dashboard onLogout={() => { localStorage.removeItem("token"); setLogged(false); }} /> : <Login onLogin={() => setLogged(true)} />;
}
createRoot(document.getElementById("root")!).render(<App />);
