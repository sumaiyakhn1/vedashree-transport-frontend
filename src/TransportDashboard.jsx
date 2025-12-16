import { useEffect, useRef, useState } from "react";
import "./TransportDashboard.css";

const API_URL = "https://vedashree-transport-backend.onrender.com";

/* ---------- Animated Number ---------- */
function AnimatedNumber({ value }) {
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);

  useEffect(() => {
    const start = prev.current;
    const end = value;
    const duration = 300;
    const startTime = performance.now();

    const animate = (time) => {
      const progress = Math.min((time - startTime) / duration, 1);
      const current = Math.round(start + (end - start) * progress);
      setDisplay(current);
      if (progress < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
    prev.current = value;
  }, [value]);

  return <span>{display}</span>;
}

export default function TransportDashboard() {
  const [routes, setRoutes] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingRoute, setUpdatingRoute] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    loadRoutes();
  }, []);

  const loadRoutes = async () => {
    setLoading(true);
    const res = await fetch(`${API_URL}/transport/routes`);
    const data = await res.json();
    setRoutes(data);
    setFiltered(data);
    setLoading(false);
  };

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(routes.filter(r => r.route.toLowerCase().includes(q)));
  }, [search, routes]);

  const updateSeat = async (route, change) => {
    try {
      setUpdatingRoute(route);

      await fetch(`${API_URL}/transport/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ route, type: "student", change })
      });

      setRoutes(prev =>
        prev.map(r => {
          if (r.route === route) {
            const occupied = r.occupied + change;
            return {
              ...r,
              occupied,
              vacant: r.capacity - occupied
            };
          }
          return r;
        })
      );

      setToast("Seat updated successfully");
      setTimeout(() => setToast(""), 2000);
    } finally {
      setUpdatingRoute(null);
    }
  };

  return (
    <div className="app fade-in">

      {/* HEADER */}
      <header className="header">
        <div className="logo-left">
          <img src="/school-logo.webp" alt="Vedashree" />
          <div>
            <h1>Vedashree International School</h1>
            <p>Transport Seat Dashboard</p>
          </div>
        </div>

        <div className="header-right">
          <input
            className="search"
            placeholder="Search route…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <img src="/logo.webp" alt="Okie Dokie" className="logo-right" />
        </div>
      </header>

      {/* TABLE */}
      <div className="table-wrapper">
        <table className="routes-table">
        <thead>
          <tr>
            <th>S.No</th>
            <th>Route</th>
            <th>Capacity</th>
            <th>Occupied</th>
            <th>Vacant</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr>
              <td colSpan="7">
                <div className="bus-loader">
                  <div className="bus">🚌</div>
                  <p>Loading routes…</p>
                </div>
              </td>
            </tr>
          ) : (
            filtered.map((r, i) => (
              <tr key={i} className={r.vacant < 0 ? "overflow" : ""}>
                <td>{i + 1}</td>
                <td>{r.route}</td>
                <td>{r.capacity}</td>
                <td><AnimatedNumber value={r.occupied} /></td>
                <td className={r.vacant < 0 ? "red" : "green"}>
                  <AnimatedNumber value={r.vacant} />
                </td>
                <td><StatusBadge vacant={r.vacant} /></td>
                <td className="actions">
                  {updatingRoute === r.route ? (
                    <div className="bus-loader-mini">
                      <div className="bus-mini">🚌</div>
                    </div>
                  ) : (
                    <>
                      <button onClick={() => updateSeat(r.route, 1)}>+</button>
                      <button onClick={() => updateSeat(r.route, -1)}>−</button>
                    </>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
      </div>

      {/* TOAST */}
      {toast && <div className="toast">{toast}</div>}

      {/* FOOTER */}
      <footer className="footer">
        Crafted with ❤️ by <span>Okie Dokie</span>
      </footer>
    </div>
  );
}

function StatusBadge({ vacant }) {
  if (vacant < 0) return <span className="badge red">OVERFLOW</span>;
  if (vacant === 0) return <span className="badge yellow">FULL</span>;
  return <span className="badge green">AVAILABLE</span>;
}
