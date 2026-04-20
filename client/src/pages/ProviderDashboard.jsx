import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const statusColors = {
  PENDING: { bg: "#fffbe6", color: "#b45309" },
  CONFIRMED: { bg: "#eff6ff", color: "#1d4ed8" },
  IN_PROGRESS: { bg: "#fff7ed", color: "#c2410c" },
  COMPLETED: { bg: "#f0fdf4", color: "#15803d" },
  CANCELLED: { bg: "#fef2f2", color: "#b91c1c" },
};

export default function ProviderDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("PENDING");

  useEffect(() => {
    if (user?.role !== "PROVIDER") {
      navigate("/");
      return;
    }
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await api.get("/bookings/provider");
      setBookings(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch("/bookings/" + id + "/status", { status });
      fetchBookings();
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const filtered = bookings.filter((b) => b.status === tab);

  const earnings = bookings
    .filter((b) => b.status === "COMPLETED")
    .reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  return (
    <div style={{ paddingBottom: 80 }}>
      <div style={styles.header}>
        <h2 style={styles.title}>Provider Dashboard</h2>
        <p style={styles.sub}>Welcome, {user?.name?.split(" ")[0]}</p>
      </div>

      <div style={styles.statsRow}>
        <div style={styles.statBox}>
          <p style={styles.statNum}>{bookings.filter((b) => b.status === "PENDING").length}</p>
          <p style={styles.statLabel}>Pending</p>
        </div>
        <div style={styles.statBox}>
          <p style={styles.statNum}>{bookings.filter((b) => b.status === "COMPLETED").length}</p>
          <p style={styles.statLabel}>Completed</p>
        </div>
        <div style={{ ...styles.statBox, background: "#fff8f5", border: "1px solid #ffe0d0" }}>
          <p style={{ ...styles.statNum, color: "#FF6B35" }}>Rs.{earnings}</p>
          <p style={styles.statLabel}>Earned</p>
        </div>
      </div>

      <div style={styles.tabs}>
        {["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              ...styles.tab,
              background: tab === t ? "#FF6B35" : "#f5f5f5",
              color: tab === t ? "#fff" : "#888",
            }}
          >
            {t.replace("_", " ")}
          </button>
        ))}
      </div>

      {loading ? (
        <p style={styles.empty}>Loading...</p>
      ) : filtered.length === 0 ? (
        <p style={styles.empty}>No {tab.toLowerCase()} bookings.</p>
      ) : (
        <div style={{ padding: "0 16px" }}>
          {filtered.map((b) => {
            const sc = statusColors[b.status] || statusColors.PENDING;
            return (
              <div key={b._id} style={styles.card}>
                <div style={styles.cardTop}>
                  <div>
                    <p style={styles.customerName}>{b.customer?.name}</p>
                    <p style={styles.cardDetail}>{b.categorySlug?.replace(/-/g, " ").toUpperCase()}</p>
                    <p style={styles.cardDetail}>{b.address}</p>
                    <p style={styles.cardDetail}>{new Date(b.scheduledAt).toLocaleString()}</p>
                    {b.notes && <p style={styles.notes}>Note: {b.notes}</p>}
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span style={{ ...styles.badge, background: sc.bg, color: sc.color }}>
                      {b.status}
                    </span>
                    <p style={styles.price}>Rs.{b.totalPrice}</p>
                  </div>
                </div>

                <div style={styles.actions}>
                  {b.status === "PENDING" && (
                    <>
                      <button
                        style={{ ...styles.actionBtn, background: "#22c55e", color: "#fff" }}
                        onClick={() => updateStatus(b._id, "CONFIRMED")}
                      >
                        Accept
                      </button>
                      <button
                        style={{ ...styles.actionBtn, background: "#ef4444", color: "#fff" }}
                        onClick={() => updateStatus(b._id, "CANCELLED")}
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {b.status === "CONFIRMED" && (
                    <button
                      style={{ ...styles.actionBtn, background: "#f97316", color: "#fff" }}
                      onClick={() => updateStatus(b._id, "IN_PROGRESS")}
                    >
                      Start Job
                    </button>
                  )}
                  {b.status === "IN_PROGRESS" && (
                    <button
                      style={{ ...styles.actionBtn, background: "#8b5cf6", color: "#fff" }}
                      onClick={() => updateStatus(b._id, "COMPLETED")}
                    >
                      Mark Complete
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const styles = {
  header: { padding: "20px 16px 8px" },
  title: { fontSize: 20, fontWeight: 700 },
  sub: { color: "#888", fontSize: 13, marginTop: 2 },
  statsRow: { display: "flex", gap: 10, padding: "12px 16px" },
  statBox: { flex: 1, background: "#f9f9f9", borderRadius: 12, padding: "12px 8px", textAlign: "center", border: "1px solid #f0f0f0" },
  statNum: { fontSize: 22, fontWeight: 800, color: "#1a1a1a" },
  statLabel: { fontSize: 11, color: "#888", marginTop: 2 },
  tabs: { display: "flex", gap: 8, padding: "8px 16px 16px", overflowX: "auto" },
  tab: { padding: "6px 14px", borderRadius: 20, border: "none", fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" },
  empty: { textAlign: "center", color: "#888", marginTop: 60 },
  card: { background: "#fff", borderRadius: 16, padding: 16, marginBottom: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", border: "1px solid #f0f0f0" },
  cardTop: { display: "flex", justifyContent: "space-between", alignItems: "flex-start" },
  customerName: { fontWeight: 700, fontSize: 15 },
  cardDetail: { fontSize: 12, color: "#888", marginTop: 3 },
  notes: { fontSize: 12, color: "#FF6B35", marginTop: 4, fontStyle: "italic" },
  badge: { fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 20 },
  price: { fontWeight: 700, fontSize: 15, marginTop: 6, color: "#1a1a1a" },
  actions: { display: "flex", gap: 8, marginTop: 12 },
  actionBtn: { flex: 1, padding: "10px", borderRadius: 10, border: "none", fontWeight: 700, fontSize: 13, cursor: "pointer" },
};