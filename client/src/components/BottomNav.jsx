import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { unreadCount } = useSocket();

  const tabs = [
    { path: "/", icon: "🏠", label: "Home" },
    { path: "/bookings", icon: "📋", label: "Bookings" },
    { path: "/notifications", icon: "🔔", label: "Alerts", badge: unreadCount },
    ...(user?.role === "PROVIDER" ? [{ path: "/provider", icon: "🛠️", label: "Dashboard" }] : []),
    { path: "/profile", icon: "👤", label: "Profile" },
  ];

  return (
    <div style={styles.wrap}>
      <div style={styles.nav}>
        {tabs.map((tab) => {
          const active = location.pathname === tab.path;
          return (
            <button key={tab.path} onClick={() => navigate(tab.path)} style={styles.tab}>
              <div style={{ ...styles.iconWrap, background: active ? "#FF6B35" : "transparent", position: "relative" }}>
                <span style={{ fontSize: 20 }}>{tab.icon}</span>
                {tab.badge > 0 && (
                  <div style={styles.badge}>{tab.badge > 9 ? "9+" : tab.badge}</div>
                )}
              </div>
              <span style={{ ...styles.label, color: active ? "#FF6B35" : "#aaa", fontWeight: active ? 700 : 500 }}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  wrap: { position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 430, padding: "0 12px 12px", zIndex: 100 },
  nav: { background: "#fff", borderRadius: 24, display: "flex", justifyContent: "space-around", padding: "10px 8px", boxShadow: "0 -4px 30px rgba(0,0,0,0.1)", border: "1px solid #f0f0f0" },
  tab: { display: "flex", flexDirection: "column", alignItems: "center", gap: 3, background: "none", border: "none", cursor: "pointer", padding: "4px 8px" },
  iconWrap: { width: 36, height: 36, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" },
  badge: { position: "absolute", top: -4, right: -4, background: "#ef4444", color: "#fff", fontSize: 9, fontWeight: 800, width: 16, height: 16, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" },
  label: { fontSize: 10 },
};