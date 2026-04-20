import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [avatar, setAvatar] = useState(user?.avatar || null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleAvatarUpload = (url) => {
    setAvatar(url);
    const updated = { ...user, avatar: url };
    localStorage.setItem("user", JSON.stringify(updated));
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      await api.patch("/auth/update-profile", { name, phone });
      const updated = { ...user, name, phone };
      localStorage.setItem("user", JSON.stringify(updated));
      setSaved(true);
      setEditing(false);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
    }
    setSaving(false);
  };

  return (
    <div style={{ paddingBottom: 90, minHeight: "100vh", background: "#f0f0f5" }}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerBg} />
        <div style={styles.headerContent}>
          <div style={styles.avatarWrap}>
            {avatar ? (
              <img
                src={`http://localhost:5000${avatar}`}
                alt="avatar"
                style={styles.avatarImg}
              />
            ) : (
              <div style={styles.avatarLarge}>
                {user?.name?.[0]?.toUpperCase()}
              </div>
            )}
           <div style={styles.cameraBtn} onClick={() => {
  setEditing(true);
  setTimeout(() => {
    document.getElementById("avatar-input")?.click();
  }, 100);
}}>
  📷
</div>
          </div>
          <h2 style={styles.name}>{user?.name}</h2>
          <p style={styles.email}>{user?.email}</p>
          <span style={styles.roleBadge}>
            {user?.role === "PROVIDER" ? "🔧 Service Provider" : "🛍️ Customer"}
          </span>
        </div>
      </div>

      <div style={{ padding: "20px 16px" }}>
        {saved && (
          <div style={styles.savedBox}>✅ Profile updated successfully!</div>
        )}

        {/* Edit Profile Card */}
        <div style={styles.editCard}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <p style={styles.cardTitle}>Profile Details</p>
            <button
              onClick={() => editing ? saveProfile() : setEditing(true)}
              style={styles.editBtn}
            >
              {saving ? "Saving..." : editing ? "💾 Save" : "✏️ Edit"}
            </button>
          </div>

      {editing && (
  <div style={{ marginBottom: 16 }}>
    <p style={styles.fieldLabel}>Profile Photo</p>
    <input
      id="avatar-input"
      type="file"
      accept="image/*"
      style={{ display: "none" }}
      onChange={async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const formData = new FormData();
        formData.append("avatar", file);
        try {
          const res = await api.post("/upload/avatar", formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });
          handleAvatarUpload(res.data.imageUrl);
        } catch (err) {
          console.error("Upload failed", err);
        }
      }}
    />
    <div
      style={styles.uploadBox}
      onClick={() => document.getElementById("avatar-input").click()}
    >
      {avatar ? (
        <img
          src={"http://localhost:5000" + avatar}
          alt="avatar"
          style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 14 }}
        />
      ) : (
        <div style={{ textAlign: "center" }}>
          <span style={{ fontSize: 32 }}>📷</span>
          <p style={{ fontSize: 13, color: "#888", marginTop: 8 }}>Tap to upload photo</p>
        </div>
      )}
    </div>
  </div>
)}

          <div style={styles.field}>
            <span style={styles.fieldIcon}>👤</span>
            <div style={{ flex: 1 }}>
              <p style={styles.fieldLabel}>Full Name</p>
              {editing ? (
                <input
                  style={styles.fieldInput}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              ) : (
                <p style={styles.fieldValue}>{user?.name}</p>
              )}
            </div>
          </div>

          <div style={styles.field}>
            <span style={styles.fieldIcon}>✉️</span>
            <div style={{ flex: 1 }}>
              <p style={styles.fieldLabel}>Email</p>
              <p style={styles.fieldValue}>{user?.email}</p>
            </div>
          </div>

          <div style={styles.field}>
            <span style={styles.fieldIcon}>📱</span>
            <div style={{ flex: 1 }}>
              <p style={styles.fieldLabel}>Phone</p>
              {editing ? (
                <input
                  style={styles.fieldInput}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Add phone number"
                />
              ) : (
                <p style={styles.fieldValue}>{user?.phone || "Not added"}</p>
              )}
            </div>
          </div>
        </div>

        {/* Menu Items */}
        {[
          { icon: "📋", label: "My Bookings", path: "/bookings" },
          ...(user?.role === "PROVIDER" ? [{ icon: "🛠️", label: "Provider Dashboard", path: "/provider" }] : []),
          { icon: "🔔", label: "Notifications", path: "/notifications" },
          { icon: "🗺️", label: "Map View", path: "/" },
        ].map((item) => (
          <div key={item.label} style={styles.menuItem} onClick={() => navigate(item.path)}>
            <div style={styles.menuIcon}>{item.icon}</div>
            <p style={styles.menuLabel}>{item.label}</p>
            <span style={styles.arrow}>›</span>
          </div>
        ))}

        <button onClick={handleLogout} style={styles.logoutBtn}>
          🚪 Sign Out
        </button>

        <p style={styles.version}>EasyDo v1.0 • Made with ❤️ Sugan </p>
      </div>
    </div>
  );
}

const styles = {
  header: { position: "relative" },
  headerBg: { position: "absolute", inset: 0, background: "linear-gradient(160deg, #FF6B35, #ff8c5a)", borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  headerContent: { position: "relative", display: "flex", flexDirection: "column", alignItems: "center", padding: "52px 20px 32px" },
  avatarWrap: { position: "relative", marginBottom: 12 },
  avatarImg: { width: 84, height: 84, borderRadius: 28, objectFit: "cover", border: "3px solid rgba(255,255,255,0.5)" },
  avatarLarge: { width: 84, height: 84, borderRadius: 28, background: "rgba(255,255,255,0.25)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 900, border: "3px solid rgba(255,255,255,0.5)" },
  cameraBtn: { position: "absolute", bottom: -4, right: -4, background: "#fff", borderRadius: 10, width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, boxShadow: "0 2px 8px rgba(0,0,0,0.15)", cursor: "pointer" },
  name: { color: "#fff", fontSize: 22, fontWeight: 800 },
  email: { color: "rgba(255,255,255,0.8)", fontSize: 13, marginTop: 4 },
  roleBadge: { marginTop: 10, background: "rgba(255,255,255,0.2)", color: "#fff", fontSize: 12, fontWeight: 700, padding: "6px 16px", borderRadius: 20, border: "1px solid rgba(255,255,255,0.3)" },
  savedBox: { background: "#f0fdf4", border: "1px solid #86efac", borderRadius: 12, padding: "10px 14px", fontSize: 13, color: "#15803d", fontWeight: 600, marginBottom: 16 },
  editCard: { background: "#fff", borderRadius: 20, padding: 20, marginBottom: 16, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" },
  cardTitle: { fontWeight: 800, fontSize: 16 },
  editBtn: { background: "#fff0eb", border: "1px solid #ffe0d0", color: "#FF6B35", fontSize: 13, fontWeight: 700, padding: "6px 14px", borderRadius: 10, cursor: "pointer" },
  field: { display: "flex", alignItems: "center", gap: 12, paddingBottom: 14, marginBottom: 14, borderBottom: "1px solid #f5f5f5" },
  fieldIcon: { width: 36, height: 36, background: "#fff0eb", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 },
  fieldLabel: { fontSize: 11, color: "#aaa", marginBottom: 2 },
  fieldValue: { fontSize: 14, fontWeight: 600, color: "#1a1a1a" },
  fieldInput: { width: "100%", padding: "8px 12px", borderRadius: 10, border: "1.5px solid #e5e7eb", fontSize: 14, outline: "none", fontFamily: "inherit" },
  menuItem: { display: "flex", alignItems: "center", gap: 14, background: "#fff", borderRadius: 16, padding: "16px", marginBottom: 10, cursor: "pointer", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" },
  menuIcon: { width: 40, height: 40, borderRadius: 12, background: "#fff0eb", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 },
  menuLabel: { flex: 1, fontWeight: 600, fontSize: 14, color: "#1a1a1a" },
  arrow: { color: "#ccc", fontSize: 22 },
  logoutBtn: { width: "100%", padding: 16, borderRadius: 16, background: "#fee2e2", color: "#dc2626", border: "none", fontWeight: 800, fontSize: 15, cursor: "pointer", marginTop: 6 },
  version: { textAlign: "center", color: "#bbb", fontSize: 12, marginTop: 20 },
  uploadBox: { width: "100%", height: 120, borderRadius: 14, border: "2px dashed #e5e7eb", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", overflow: "hidden" },
};