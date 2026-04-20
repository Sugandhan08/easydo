import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("overview");
  const [showAddProvider, setShowAddProvider] = useState(false);
  const [providerForm, setProviderForm] = useState({
    name: "", email: "", phone: "", password: "provider123",
    categorySlug: "home-services", bio: "", hourlyRate: 299, city: "Chennai",
  });
  const [addingProvider, setAddingProvider] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get("/admin/stats");
      setStats(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addProvider = async () => {
    setAddingProvider(true);
    try {
      await api.post("/admin/add-provider", providerForm);
      setMessage("✅ Provider added successfully!");
      setShowAddProvider(false);
      setProviderForm({ name: "", email: "", phone: "", password: "provider123", categorySlug: "home-services", bio: "", hourlyRate: 299, city: "Chennai" });
      fetchStats();
    } catch (err) {
      setMessage("❌ " + (err.response?.data?.error || "Failed to add provider"));
    }
    setAddingProvider(false);
  };

  const verifyProvider = async (providerId) => {
    try {
      await api.patch("/admin/verify-provider/" + providerId);
      setMessage("✅ Provider verified!");
      fetchStats();
    } catch (err) {
      setMessage("❌ Failed to verify");
    }
  };

  const toggleAvailability = async (providerId, current) => {
    try {
      await api.patch("/admin/toggle-provider/" + providerId, { isAvailable: !current });
      fetchStats();
    } catch (err) {
      console.error(err);
    }
  };

  const categories = ["home-services", "beauty", "bike", "parcel", "kirana", "ride", "care", "learn"];
  const categoryIcons = { "home-services": "🏠", beauty: "💆", bike: "🛵", ride: "🚗", kirana: "🛒", care: "👴", learn: "📚", parcel: "📦" };

  if (loading) return (
    <div style={{ textAlign: "center", paddingTop: 100 }}>
      <div style={{ fontSize: 48 }}>📊</div>
      <p style={{ marginTop: 12, color: "#888" }}>Loading dashboard...</p>
    </div>
  );

  return (
    <div style={{ paddingBottom: 90, minHeight: "100vh", background: "#f0f0f5" }}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerBg} />
        <div style={styles.headerContent}>
          <div>
            <h2 style={styles.title}>Admin Dashboard</h2>
            <p style={styles.sub}>EasyDo Analytics</p>
          </div>
          <button onClick={() => setShowAddProvider(true)} style={styles.addBtn}>
            + Add Provider
          </button>
        </div>
      </div>

      {message && (
        <div style={{ margin: "12px 16px 0", background: message.includes("✅") ? "#f0fdf4" : "#fef2f2", border: "1px solid " + (message.includes("✅") ? "#86efac" : "#fca5a5"), borderRadius: 12, padding: "10px 14px", fontSize: 13, fontWeight: 600, color: message.includes("✅") ? "#15803d" : "#dc2626" }}>
          {message}
        </div>
      )}

      {/* Add Provider Modal */}
      {showAddProvider && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>Add New Provider</h3>
              <button onClick={() => setShowAddProvider(false)} style={styles.closeBtn}>✕</button>
            </div>

            {[
              { key: "name", placeholder: "Full Name", icon: "👤" },
              { key: "email", placeholder: "Email", icon: "✉️" },
              { key: "phone", placeholder: "Phone", icon: "📱" },
              { key: "password", placeholder: "Password", icon: "🔒" },
              { key: "bio", placeholder: "Bio / Description", icon: "📝" },
              { key: "city", placeholder: "City", icon: "🏙️" },
            ].map((f) => (
              <div key={f.key} style={styles.modalInputWrap}>
                <span style={styles.modalInputIcon}>{f.icon}</span>
                <input
                  style={styles.modalInput}
                  placeholder={f.placeholder}
                  value={providerForm[f.key]}
                  onChange={(e) => setProviderForm({ ...providerForm, [f.key]: e.target.value })}
                />
              </div>
            ))}

            <div style={styles.modalInputWrap}>
              <span style={styles.modalInputIcon}>🔧</span>
              <select
                style={styles.modalInput}
                value={providerForm.categorySlug}
                onChange={(e) => setProviderForm({ ...providerForm, categorySlug: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{categoryIcons[c]} {c.replace(/-/g, " ").toUpperCase()}</option>
                ))}
              </select>
            </div>

            <div style={styles.modalInputWrap}>
              <span style={styles.modalInputIcon}>💰</span>
              <input
                style={styles.modalInput}
                type="number"
                placeholder="Hourly Rate (Rs.)"
                value={providerForm.hourlyRate}
                onChange={(e) => setProviderForm({ ...providerForm, hourlyRate: Number(e.target.value) })}
              />
            </div>

            <button onClick={addProvider} disabled={addingProvider} style={styles.submitBtn}>
              {addingProvider ? "Adding..." : "Add Provider"}
            </button>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div style={styles.statsGrid}>
        {[
          { icon: "👥", label: "Users", value: stats?.totalUsers || 0, color: "#6366f1" },
          { icon: "🔧", label: "Providers", value: stats?.totalProviders || 0, color: "#FF6B35" },
          { icon: "📋", label: "Bookings", value: stats?.totalBookings || 0, color: "#22c55e" },
          { icon: "✅", label: "Completed", value: stats?.completedBookings || 0, color: "#8b5cf6" },
          { icon: "💰", label: "Revenue", value: "Rs." + (stats?.totalRevenue || 0), color: "#f59e0b" },
          { icon: "⭐", label: "Reviews", value: stats?.totalReviews || 0, color: "#ec4899" },
        ].map((s) => (
          <div key={s.label} style={styles.statCard}>
            <div style={{ ...styles.statIcon, background: s.color + "20" }}>
              <span style={{ fontSize: 22 }}>{s.icon}</span>
            </div>
            <p style={{ ...styles.statValue, color: s.color }}>{s.value}</p>
            <p style={styles.statLabel}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={styles.tabs}>
        {["overview", "bookings", "users", "providers"].map((t) => (
          <button key={t} onClick={() => setTab(t)} style={{ ...styles.tab, background: tab === t ? "#FF6B35" : "#fff", color: tab === t ? "#fff" : "#888" }}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === "overview" && stats && (
        <div style={styles.section}>
          <p style={styles.sectionTitle}>Booking Status</p>
          {[
            { label: "Pending", value: stats.pendingBookings || 0, color: "#f59e0b" },
            { label: "Confirmed", value: stats.confirmedBookings || 0, color: "#3b82f6" },
            { label: "Completed", value: stats.completedBookings || 0, color: "#22c55e" },
            { label: "Cancelled", value: stats.cancelledBookings || 0, color: "#ef4444" },
          ].map((item) => {
            const pct = Math.round((item.value / (stats.totalBookings || 1)) * 100);
            return (
              <div key={item.label} style={styles.barRow}>
                <p style={styles.barLabel}>{item.label}</p>
                <div style={styles.barBg}>
                  <div style={{ ...styles.barFill, width: pct + "%", background: item.color }} />
                </div>
                <p style={styles.barVal}>{item.value}</p>
              </div>
            );
          })}

          <p style={{ ...styles.sectionTitle, marginTop: 24 }}>Top Categories</p>
          {(stats.categoryStats || []).map((c) => (
            <div key={c._id} style={styles.categoryRow}>
              <span style={styles.categoryIcon}>{categoryIcons[c._id] || "🔧"}</span>
              <p style={styles.categoryName}>{c._id?.replace(/-/g, " ").toUpperCase()}</p>
              <div style={styles.categoryBar}>
                <div style={{ height: "100%", width: Math.min((c.count / (stats.totalBookings || 1)) * 100, 100) + "%", background: "#FF6B35", borderRadius: 4 }} />
              </div>
              <p style={styles.categoryCount}>{c.count}</p>
            </div>
          ))}
        </div>
      )}

      {/* Bookings Tab */}
      {tab === "bookings" && (
        <div style={styles.section}>
          <p style={styles.sectionTitle}>Recent Bookings</p>
          {(stats?.recentBookings || []).map((b) => (
            <div key={b._id} style={styles.bookingRow}>
              <div>
                <p style={styles.bookingCustomer}>{b.customer?.name || "Unknown"}</p>
                <p style={styles.bookingDetail}>{b.categorySlug?.replace(/-/g, " ")} • {new Date(b.createdAt).toLocaleDateString()}</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <span style={{ ...styles.statusBadge, background: b.status === "COMPLETED" ? "#f0fdf4" : b.status === "PENDING" ? "#fffbe6" : b.status === "CANCELLED" ? "#fef2f2" : "#eff6ff", color: b.status === "COMPLETED" ? "#15803d" : b.status === "PENDING" ? "#b45309" : b.status === "CANCELLED" ? "#b91c1c" : "#1d4ed8" }}>
                  {b.status}
                </span>
                <p style={styles.bookingPrice}>Rs.{b.totalPrice}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Users Tab */}
      {tab === "users" && (
        <div style={styles.section}>
          <p style={styles.sectionTitle}>All Users</p>
          {(stats?.recentUsers || []).map((u) => (
            <div key={u._id} style={styles.userRow}>
              <div style={styles.userAvatar}>{u.name?.[0]?.toUpperCase()}</div>
              <div style={{ flex: 1 }}>
                <p style={styles.userName}>{u.name}</p>
                <p style={styles.userEmail}>{u.email}</p>
              </div>
              <span style={{ ...styles.statusBadge, background: u.role === "PROVIDER" ? "#fff0eb" : u.role === "ADMIN" ? "#f0fdf4" : "#eff6ff", color: u.role === "PROVIDER" ? "#FF6B35" : u.role === "ADMIN" ? "#15803d" : "#1d4ed8" }}>
                {u.role}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Providers Tab */}
      {tab === "providers" && (
        <div style={styles.section}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <p style={styles.sectionTitle}>All Providers</p>
            <button onClick={() => setShowAddProvider(true)} style={styles.addSmallBtn}>+ Add</button>
          </div>
          {(stats?.providers || []).map((p) => (
            <div key={p._id} style={styles.providerCard}>
              <div style={styles.providerTop}>
                <div style={{ ...styles.userAvatar, background: "#FF6B35" }}>
                  {p.user?.name?.[0]?.toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <p style={styles.userName}>{p.user?.name}</p>
                    {p.isVerified && <span style={styles.verifiedBadge}>✔ Verified</span>}
                  </div>
                  <p style={styles.userEmail}>{categoryIcons[p.categorySlug]} {p.categorySlug?.replace(/-/g, " ")} • Rs.{p.hourlyRate}/hr</p>
                  <p style={{ fontSize: 11, color: "#aaa", marginTop: 2 }}>⭐ {p.rating || "New"} • {p.totalReviews || 0} reviews</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span style={{ ...styles.statusBadge, background: p.isAvailable ? "#f0fdf4" : "#fef2f2", color: p.isAvailable ? "#15803d" : "#dc2626" }}>
                    {p.isAvailable ? "Active" : "Offline"}
                  </span>
                </div>
              </div>

              <div style={styles.providerActions}>
                {!p.isVerified && (
                  <button onClick={() => verifyProvider(p._id)} style={{ ...styles.actionBtn, background: "#22c55e", color: "#fff" }}>
                    ✔ Verify
                  </button>
                )}
                <button
                  onClick={() => toggleAvailability(p._id, p.isAvailable)}
                  style={{ ...styles.actionBtn, background: p.isAvailable ? "#fee2e2" : "#f0fdf4", color: p.isAvailable ? "#dc2626" : "#15803d" }}
                >
                  {p.isAvailable ? "Deactivate" : "Activate"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  header: { position: "relative", paddingBottom: 16 },
  headerBg: { position: "absolute", inset: 0, background: "linear-gradient(160deg, #1a1a2e, #16213e)", borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  headerContent: { position: "relative", padding: "52px 20px 20px", display: "flex", justifyContent: "space-between", alignItems: "flex-end" },
  title: { color: "#fff", fontSize: 24, fontWeight: 900 },
  sub: { color: "rgba(255,255,255,0.6)", fontSize: 13, marginTop: 4 },
  addBtn: { background: "#FF6B35", color: "#fff", border: "none", borderRadius: 12, padding: "10px 16px", fontWeight: 700, fontSize: 13, cursor: "pointer" },
  addSmallBtn: { background: "#FF6B35", color: "#fff", border: "none", borderRadius: 10, padding: "6px 14px", fontWeight: 700, fontSize: 13, cursor: "pointer" },
  modalOverlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "flex-end", justifyContent: "center" },
  modal: { background: "#fff", borderRadius: "28px 28px 0 0", padding: 24, width: "100%", maxWidth: 430, maxHeight: "85vh", overflowY: "auto" },
  modalHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: 800 },
  closeBtn: { background: "#f5f5f5", border: "none", borderRadius: 10, width: 32, height: 32, cursor: "pointer", fontSize: 16 },
  modalInputWrap: { position: "relative", marginBottom: 12 },
  modalInputIcon: { position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 16 },
  modalInput: { width: "100%", padding: "12px 12px 12px 40px", borderRadius: 12, border: "1.5px solid #e5e7eb", fontSize: 14, outline: "none", fontFamily: "inherit", boxSizing: "border-box" },
  submitBtn: { width: "100%", padding: 14, borderRadius: 14, background: "linear-gradient(135deg, #FF6B35, #ff8c5a)", color: "#fff", border: "none", fontWeight: 800, fontSize: 15, cursor: "pointer", marginTop: 8 },
  statsGrid: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, padding: "16px 16px 0" },
  statCard: { background: "#fff", borderRadius: 16, padding: "14px 10px", textAlign: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" },
  statIcon: { width: 44, height: 44, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 8px" },
  statValue: { fontSize: 18, fontWeight: 900 },
  statLabel: { fontSize: 10, color: "#aaa", marginTop: 2 },
  tabs: { display: "flex", gap: 8, padding: "16px 16px 0", overflowX: "auto" },
  tab: { padding: "8px 16px", borderRadius: 20, border: "none", fontSize: 13, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" },
  section: { padding: "16px" },
  sectionTitle: { fontWeight: 800, fontSize: 16, marginBottom: 14, color: "#1a1a1a" },
  barRow: { display: "flex", alignItems: "center", gap: 10, marginBottom: 12 },
  barLabel: { width: 80, fontSize: 13, fontWeight: 600, color: "#555" },
  barBg: { flex: 1, height: 10, background: "#f0f0f0", borderRadius: 5, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 5 },
  barVal: { width: 30, fontSize: 13, fontWeight: 700, textAlign: "right" },
  categoryRow: { display: "flex", alignItems: "center", gap: 10, marginBottom: 10 },
  categoryIcon: { fontSize: 20 },
  categoryName: { width: 100, fontSize: 11, fontWeight: 600, color: "#555" },
  categoryBar: { flex: 1, height: 8, background: "#f0f0f0", borderRadius: 4, overflow: "hidden" },
  categoryCount: { width: 24, fontSize: 12, fontWeight: 700, textAlign: "right" },
  bookingRow: { display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fff", borderRadius: 14, padding: 14, marginBottom: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.05)" },
  bookingCustomer: { fontWeight: 700, fontSize: 14 },
  bookingDetail: { fontSize: 12, color: "#888", marginTop: 3, textTransform: "capitalize" },
  statusBadge: { fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, display: "inline-block" },
  bookingPrice: { fontWeight: 700, fontSize: 13, marginTop: 4, color: "#FF6B35" },
  userRow: { display: "flex", alignItems: "center", gap: 12, background: "#fff", borderRadius: 14, padding: 14, marginBottom: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.05)" },
  userAvatar: { width: 44, height: 44, borderRadius: 14, background: "#6366f1", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 800, flexShrink: 0 },
  userName: { fontWeight: 700, fontSize: 14 },
  userEmail: { fontSize: 12, color: "#888", marginTop: 2, textTransform: "capitalize" },
  providerCard: { background: "#fff", borderRadius: 16, padding: 14, marginBottom: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.05)" },
  providerTop: { display: "flex", alignItems: "center", gap: 12, marginBottom: 12 },
  verifiedBadge: { background: "#f0fdf4", color: "#15803d", fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20 },
  providerActions: { display: "flex", gap: 8 },
  actionBtn: { flex: 1, padding: "8px", borderRadius: 10, border: "none", fontWeight: 700, fontSize: 12, cursor: "pointer" },
};