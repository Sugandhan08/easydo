import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import ProvidersMap from "../components/ProvidersMap";

const categories = [
  { slug: "home-services", icon: "🏠", name: "Home Services", desc: "Cleaning & repairs", color: "#fff0eb" },
  { slug: "beauty", icon: "💆", name: "Beauty", desc: "Spa & grooming", color: "#fdf0ff" },
  { slug: "bike", icon: "🛵", name: "Bike Repair", desc: "Doorstep service", color: "#fff7eb" },
  { slug: "parcel", icon: "📦", name: "Parcel", desc: "Local delivery", color: "#ebf5ff" },
  { slug: "kirana", icon: "🛒", name: "Kirana", desc: "Grocery delivery", color: "#ebffef" },
  { slug: "ride", icon: "🚗", name: "Ride", desc: "Cab & auto", color: "#fff0eb" },
  { slug: "care", icon: "👴", name: "Care", desc: "Elder & child care", color: "#fff7eb" },
  { slug: "learn", icon: "📚", name: "Learn", desc: "Tutors & coaches", color: "#ebf5ff" },
];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div style={{ paddingBottom: 90, background: "#f0f0f5", minHeight: "100vh" }}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerBg} />
        <div style={styles.headerContent}>
          <div>
            <p style={styles.greeting}>{greeting},</p>
            <h2 style={styles.name}>{user?.name?.split(" ")[0]} 👋</h2>
            <p style={styles.subtitle}>What service do you need?</p>
          </div>
          <div style={styles.avatarCircle}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
        </div>

        {/* Search */}
        <div style={styles.searchBox}>
          <span style={styles.searchIcon}>🔍</span>
          <input style={styles.searchInput} placeholder="Search for services..." />
        </div>
      </div>

      {/* Banner */}
      <div style={styles.banner}>
        <div>
          <p style={styles.bannerTitle}>Get 20% off</p>
          <p style={styles.bannerSub}>Your first home service booking</p>
          <button style={styles.bannerBtn}>Book Now</button>
        </div>
        <span style={{ fontSize: 64 }}>🏠</span>
      </div>

      {/* Categories */}
      <div style={styles.section}>
        <p style={styles.sectionTitle}>Our Services</p>
        <div style={styles.grid}>
          {categories.map((cat) => (
            <div
              key={cat.slug}
              style={{ ...styles.card, background: cat.color }}
              onClick={() => navigate("/category/" + cat.slug)}
            >
              <span style={styles.cardIcon}>{cat.icon}</span>
              <p style={styles.cardName}>{cat.name}</p>
              <p style={styles.cardDesc}>{cat.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Popular */}
      <div style={styles.section}>
        <p style={styles.sectionTitle}>Popular Right Now 🔥</p>
        <div style={styles.popularRow}>
          {categories.slice(0, 4).map((cat) => (
            <div
              key={cat.slug}
              style={styles.popularCard}
              onClick={() => navigate("/category/" + cat.slug)}
            >
              <span style={{ fontSize: 28 }}>{cat.icon}</span>
              <p style={styles.popularName}>{cat.name}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  header: { position: "relative", paddingBottom: 24 },
  headerBg: { position: "absolute", inset: 0, background: "linear-gradient(160deg, #FF6B35, #ff8c5a)", borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  headerContent: { position: "relative", display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "52px 20px 16px" },
  greeting: { color: "rgba(255,255,255,0.85)", fontSize: 14 },
  name: { color: "#fff", fontSize: 26, fontWeight: 800, letterSpacing: -0.5 },
  subtitle: { color: "rgba(255,255,255,0.8)", fontSize: 13, marginTop: 2 },
  avatarCircle: { width: 46, height: 46, borderRadius: "50%", background: "rgba(255,255,255,0.25)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 800, border: "2px solid rgba(255,255,255,0.4)" },
  searchBox: { position: "relative", margin: "8px 20px 0", background: "#fff", borderRadius: 16, display: "flex", alignItems: "center", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" },
  searchIcon: { padding: "0 12px", fontSize: 16 },
  searchInput: { flex: 1, padding: "14px 14px 14px 0", border: "none", outline: "none", fontSize: 14, fontFamily: "inherit", background: "transparent", borderRadius: 16 },
  banner: { margin: "20px 16px 0", background: "linear-gradient(135deg, #1a1a2e, #16213e)", borderRadius: 20, padding: "20px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  bannerTitle: { color: "#fff", fontSize: 20, fontWeight: 800 },
  bannerSub: { color: "rgba(255,255,255,0.7)", fontSize: 12, marginTop: 4 },
  bannerBtn: { marginTop: 12, background: "#FF6B35", color: "#fff", border: "none", borderRadius: 10, padding: "8px 16px", fontWeight: 700, fontSize: 13, cursor: "pointer" },
  section: { padding: "20px 16px 0" },
  sectionTitle: { fontSize: 17, fontWeight: 800, marginBottom: 14, color: "#1a1a1a" },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
  card: { borderRadius: 20, padding: "16px 14px", cursor: "pointer", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.04)" },
  cardIcon: { fontSize: 34 },
  cardName: { fontWeight: 700, fontSize: 14, marginTop: 10, color: "#1a1a1a" },
  cardDesc: { color: "#888", fontSize: 12, marginTop: 3 },
  popularRow: { display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4 },
  popularCard: { minWidth: 90, background: "#fff", borderRadius: 16, padding: "14px 10px", textAlign: "center", cursor: "pointer", boxShadow: "0 2px 8px rgba(0,0,0,0.06)", border: "1px solid #f0f0f0" },
  popularName: { fontSize: 11, fontWeight: 600, marginTop: 6, color: "#1a1a1a" },
};