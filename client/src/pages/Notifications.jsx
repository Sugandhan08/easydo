import { useNavigate } from "react-router-dom";
import { useSocket } from "../context/SocketContext";

export default function Notifications() {
  const navigate = useNavigate();
  const { notifications, markAllRead, unreadCount } = useSocket();

  const icons = {
    new_booking: "📋",
    CONFIRMED: "✅",
    CANCELLED: "❌",
    IN_PROGRESS: "🔧",
    COMPLETED: "⭐",
  };

  return (
    <div style={{ paddingBottom: 90, minHeight: "100vh", background: "#f0f0f5" }}>
      <div style={styles.header}>
        <div style={styles.headerBg} />
        <div style={styles.headerContent}>
          <button onClick={() => navigate(-1)} style={styles.back}>←</button>
          <h2 style={styles.title}>Notifications</h2>
          {unreadCount > 0 && (
            <button onClick={markAllRead} style={styles.readAll}>
              Read all
            </button>
          )}
          {unreadCount === 0 && <div style={{ width: 64 }} />}
        </div>
      </div>

      <div style={{ padding: "16px" }}>
        {notifications.length === 0 ? (
          <div style={styles.empty}>
            <span style={{ fontSize: 56 }}>🔔</span>
            <p style={styles.emptyTitle}>No notifications yet</p>
            <p style={styles.emptySub}>Real-time updates will appear here</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              style={{
                ...styles.card,
                background: n.read ? "#fff" : "#fff8f5",
                borderLeft: n.read ? "3px solid #f0f0f0" : "3px solid #FF6B35",
              }}
            >
              <div style={styles.notifIcon}>
                {icons[n.type] || "🔔"}
              </div>
              <div style={{ flex: 1 }}>
                <p style={styles.notifMsg}>{n.message}</p>
                <p style={styles.notifTime}>Just now</p>
              </div>
              {!n.read && <div style={styles.dot} />}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const styles = {
  header: { position: "relative", paddingBottom: 20 },
  headerBg: { position: "absolute", inset: 0, background: "linear-gradient(160deg, #FF6B35, #ff8c5a)", borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  headerContent: { position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "52px 20px 16px" },
  back: { width: 36, height: 36, borderRadius: 12, background: "rgba(255,255,255,0.25)", border: "none", color: "#fff", fontSize: 18, cursor: "pointer" },
  title: { color: "#fff", fontSize: 20, fontWeight: 800 },
  readAll: { background: "rgba(255,255,255,0.2)", border: "none", color: "#fff", fontSize: 12, fontWeight: 700, padding: "6px 14px", borderRadius: 20, cursor: "pointer" },
  empty: { textAlign: "center", paddingTop: 80, display: "flex", flexDirection: "column", alignItems: "center" },
  emptyTitle: { fontSize: 18, fontWeight: 700, marginTop: 16, color: "#1a1a1a" },
  emptySub: { color: "#888", fontSize: 14, marginTop: 6 },
  card: { display: "flex", alignItems: "center", gap: 12, borderRadius: 16, padding: 16, marginBottom: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.05)" },
  notifIcon: { width: 46, height: 46, borderRadius: 14, background: "#fff0eb", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 },
  notifMsg: { fontSize: 14, fontWeight: 600, color: "#1a1a1a", lineHeight: 1.4 },
  notifTime: { fontSize: 11, color: "#aaa", marginTop: 3 },
  dot: { width: 10, height: 10, borderRadius: "50%", background: "#FF6B35", flexShrink: 0 },
};