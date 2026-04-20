import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import ProvidersMap from "../components/ProvidersMap";

export default function CategoryPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/providers?category=" + slug)
      .then((res) => setProviders(res.data))
      .finally(() => setLoading(false));
  }, [slug]);

  const label = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div style={{ paddingBottom: 90, minHeight: "100vh", background: "#f0f0f5" }}>
      <div style={styles.header}>
        <div style={styles.headerBg} />
        <div style={styles.headerContent}>
          <button onClick={() => navigate(-1)} style={styles.back}>←</button>
          <h2 style={styles.title}>{label}</h2>
          <div style={{ width: 36 }} />
        </div>
        <p style={styles.count}>{providers.length} providers available</p>
      </div>

      <div style={{ padding: "16px" }}>
        <ProvidersMap category={slug} />
        {loading ? (
          <div style={styles.loadingWrap}>
            <p style={styles.loadingText}>Finding providers...</p>
          </div>
        ) : providers.length === 0 ? (
          <div style={styles.emptyWrap}>
            <span style={{ fontSize: 48 }}>😕</span>
            <p style={styles.emptyTitle}>No providers available</p>
            <p style={styles.emptySubtitle}>Check back soon!</p>
          </div>
        ) : (
          providers.map((p) => (
            <div key={p._id} style={styles.card}>
              <div style={styles.cardTop}>
                <div style={styles.avatar}>
                  {p.user?.name?.[0]?.toUpperCase() ?? "?"}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <p style={styles.name}>{p.user?.name}</p>
                    {p.isVerified && (
                      <span style={styles.verified}>✔ Verified</span>
                    )}
                  </div>
                  <p style={styles.city}>📍 {p.city}</p>
                  <p style={styles.bio}>{p.bio}</p>
                </div>
              </div>

              <div style={styles.cardBottom}>
                <div style={styles.statsRow}>
                  <div style={styles.stat}>
                    <p style={styles.statVal}>⭐ {p.rating > 0 ? Number(p.rating).toFixed(1) : "New"}</p>
                    <p style={styles.statLabel}>{p.totalReviews || 0} reviews</p>
                  </div>
                  <div style={styles.divider} />
                  <div style={styles.stat}>
                    <p style={styles.statVal}>Rs.{p.hourlyRate}</p>
                    <p style={styles.statLabel}>per hour</p>
                  </div>
                  <div style={styles.divider} />
                  <div style={styles.stat}>
                    <p style={styles.statVal}>{p.isAvailable ? "✅" : "❌"}</p>
                    <p style={styles.statLabel}>{p.isAvailable ? "Available" : "Busy"}</p>
                  </div>
                </div>
                <button
                  style={styles.bookBtn}
                  onClick={() => navigate("/book/" + p._id, { state: { provider: p } })}
                >
                  Book Now
                </button>
              </div>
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
  headerContent: { position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "52px 20px 8px" },
  back: { width: 36, height: 36, borderRadius: 12, background: "rgba(255,255,255,0.25)", border: "none", color: "#fff", fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" },
  title: { color: "#fff", fontSize: 20, fontWeight: 800 },
  count: { position: "relative", color: "rgba(255,255,255,0.85)", fontSize: 13, textAlign: "center", paddingBottom: 8 },
  loadingWrap: { textAlign: "center", paddingTop: 80 },
  loadingText: { color: "#888", fontSize: 15 },
  emptyWrap: { textAlign: "center", paddingTop: 60 },
  emptyTitle: { fontSize: 18, fontWeight: 700, marginTop: 12 },
  emptySubtitle: { color: "#888", fontSize: 14, marginTop: 4 },
  card: { background: "#fff", borderRadius: 20, padding: 16, marginBottom: 14, boxShadow: "0 4px 16px rgba(0,0,0,0.07)", border: "1px solid #f0f0f0" },
  cardTop: { display: "flex", gap: 14, marginBottom: 14 },
  avatar: { width: 56, height: 56, borderRadius: 18, background: "linear-gradient(135deg, #FF6B35, #ff8c5a)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 800, flexShrink: 0 },
  name: { fontWeight: 700, fontSize: 16, color: "#1a1a1a" },
  verified: { background: "#ecfdf5", color: "#059669", fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 20 },
  city: { color: "#888", fontSize: 12, marginTop: 3 },
  bio: { color: "#666", fontSize: 12, marginTop: 4, lineHeight: 1.4 },
  cardBottom: { borderTop: "1px solid #f5f5f5", paddingTop: 14, display: "flex", alignItems: "center", justifyContent: "space-between" },
  statsRow: { display: "flex", alignItems: "center", gap: 12 },
  stat: { textAlign: "center" },
  statVal: { fontSize: 14, fontWeight: 700, color: "#1a1a1a" },
  statLabel: { fontSize: 10, color: "#aaa", marginTop: 2 },
  divider: { width: 1, height: 30, background: "#f0f0f0" },
  bookBtn: { background: "linear-gradient(135deg, #FF6B35, #ff8c5a)", color: "#fff", border: "none", borderRadius: 14, padding: "12px 20px", fontWeight: 800, fontSize: 14, cursor: "pointer", boxShadow: "0 4px 16px rgba(255,107,53,0.35)" },
};