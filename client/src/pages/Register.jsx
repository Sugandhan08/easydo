import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", role: "CUSTOMER" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await register(form.name, form.email, form.password, form.phone, form.role);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed");
    }
    setLoading(false);
  };

  return (
    <div style={styles.page}>
      <div style={styles.content}>
        <div style={styles.logoWrap}>
          <div style={styles.logoIcon}>⚡</div>
          <h1 style={styles.logo}>EasyDo</h1>
        </div>

        <div style={styles.card}>
          <h2 style={styles.title}>Create account ✨</h2>
          <p style={styles.subtitle}>Join thousands of users</p>

          {error && (
            <div style={styles.errorBox}>⚠️ {error}</div>
          )}

          <form onSubmit={handleSubmit}>
            {[
              { icon: "👤", key: "name", placeholder: "Full Name", type: "text" },
              { icon: "✉️", key: "email", placeholder: "Email address", type: "email" },
              { icon: "📱", key: "phone", placeholder: "Phone number", type: "text" },
              { icon: "🔒", key: "password", placeholder: "Password (min 8 chars)", type: "password", min: 8 },
            ].map((field) => (
              <div key={field.key} style={styles.inputGroup}>
                <span style={styles.inputIcon}>{field.icon}</span>
                <input
                  style={styles.input}
                  type={field.type}
                  placeholder={field.placeholder}
                  value={form[field.key]}
                  onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                  required={field.key !== "phone"}
                  minLength={field.min}
                />
              </div>
            ))}

            <p style={styles.roleLabel}>I want to:</p>
            <div style={styles.roleRow}>
              {[
                { value: "CUSTOMER", icon: "🛍️", label: "Book Services" },
                { value: "PROVIDER", icon: "🔧", label: "Provide Services" },
              ].map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setForm({ ...form, role: r.value })}
                  style={{
                    ...styles.roleBtn,
                    background: form.role === r.value ? "#FF6B35" : "#f5f5f5",
                    color: form.role === r.value ? "#fff" : "#888",
                    border: form.role === r.value ? "2px solid #FF6B35" : "2px solid #e5e7eb",
                  }}
                >
                  <span style={{ fontSize: 22 }}>{r.icon}</span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{r.label}</span>
                </button>
              ))}
            </div>

            <button style={styles.btn} type="submit" disabled={loading}>
              {loading ? "Creating account..." : "Create Account →"}
            </button>
          </form>

          <p style={styles.link}>
            Already have an account?{" "}
            <Link to="/login" style={styles.linkAccent}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", background: "linear-gradient(160deg, #FF6B35 0%, #ff8c5a 30%, #f0f0f5 55%)" },
  content: { display: "flex", flexDirection: "column", alignItems: "center", padding: "40px 24px 40px" },
  logoWrap: { textAlign: "center", marginBottom: 24 },
  logoIcon: { fontSize: 40 },
  logo: { fontSize: 32, fontWeight: 900, color: "#fff", letterSpacing: -1 },
  card: { width: "100%", maxWidth: 390, background: "#fff", borderRadius: 28, padding: 28, boxShadow: "0 20px 60px rgba(0,0,0,0.15)" },
  title: { fontSize: 22, fontWeight: 800 },
  subtitle: { color: "#888", fontSize: 14, marginTop: 4, marginBottom: 20 },
  errorBox: { background: "#fff0f0", border: "1px solid #fecaca", borderRadius: 12, padding: "10px 14px", fontSize: 13, color: "#dc2626", marginBottom: 16 },
  inputGroup: { position: "relative", marginBottom: 12 },
  inputIcon: { position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 16 },
  input: { width: "100%", padding: "13px 14px 13px 44px", borderRadius: 14, border: "1.5px solid #e5e7eb", fontSize: 14, outline: "none", fontFamily: "inherit", background: "#fafafa" },
  roleLabel: { fontSize: 13, fontWeight: 600, color: "#888", marginBottom: 8, marginTop: 4 },
  roleRow: { display: "flex", gap: 10, marginBottom: 16 },
  roleBtn: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "12px 8px", borderRadius: 14, cursor: "pointer", transition: "all 0.2s" },
  btn: { width: "100%", padding: 15, borderRadius: 14, background: "linear-gradient(135deg, #FF6B35, #ff8c5a)", color: "#fff", border: "none", fontWeight: 800, fontSize: 15, cursor: "pointer", boxShadow: "0 8px 24px rgba(255,107,53,0.35)" },
  link: { textAlign: "center", color: "#888", fontSize: 14, marginTop: 20 },
  linkAccent: { color: "#FF6B35", fontWeight: 700, textDecoration: "none" },
};