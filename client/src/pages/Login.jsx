import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { auth } from "../firebase";
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("email");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpStep, setOtpStep] = useState("phone");
  const [confirmResult, setConfirmResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Invalid email or password");
    }
    setLoading(false);
  };

  const sendOTP = async () => {
    if (phone.length !== 10) return setError("Enter valid 10-digit number");
    setLoading(true); setError("");
    try {
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
      }
      window.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", {
        size: "invisible",
      });
      const result = await signInWithPhoneNumber(auth, `+91${phone}`, window.recaptchaVerifier);
      setConfirmResult(result);
      setOtpStep("otp");
    } catch (err) {
      console.error(err);
      if (window.recaptchaVerifier) window.recaptchaVerifier.clear();
      setError("Failed to send OTP. Try again.");
    }
    setLoading(false);
  };

  const verifyOTP = async () => {
    if (otp.length !== 6) return setError("Enter 6-digit OTP");
    setLoading(true); setError("");
    try {
      await confirmResult.confirm(otp);
      const res = await fetch("/api/auth/phone-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/");
    } catch (err) {
      setError(err.message || "Invalid OTP");
    }
    setLoading(false);
  };

  return (
    <div style={styles.page}>
      <div style={styles.topBlob} />
      <div id="recaptcha-container"></div>
      <div style={styles.content}>
        <div style={styles.logoWrap}>
          <div style={styles.logoIcon}>⚡</div>
          <h1 style={styles.logo}>EasyDo</h1>
          <p style={styles.tagline}>Services at your doorstep</p>
        </div>

        <div style={styles.card}>
          <h2 style={styles.title}>Welcome back 👋</h2>

          <div style={styles.tabs}>
            <button style={tab === "email" ? styles.tabActive : styles.tab} onClick={() => setTab("email")}>
              ✉️ Email
            </button>
            <button style={tab === "phone" ? styles.tabActive : styles.tab} onClick={() => setTab("phone")}>
              📱 Phone OTP
            </button>
          </div>

          {error && <div style={styles.errorBox}><span>⚠️</span> {error}</div>}

          {tab === "email" && (
            <form onSubmit={handleSubmit}>
              <div style={styles.inputGroup}>
                <span style={styles.inputIcon}>✉️</span>
                <input style={styles.input} type="email" placeholder="Email address"
                  value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div style={styles.inputGroup}>
                <span style={styles.inputIcon}>🔒</span>
                <input style={styles.input} type="password" placeholder="Password"
                  value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              </div>
              <button style={styles.btn} type="submit" disabled={loading}>
                {loading ? "Signing in..." : "Sign In →"}
              </button>
            </form>
          )}

          {tab === "phone" && (
            <div>
              {otpStep === "phone" ? (
                <>
                  {/* +91 prefix input */}
                  <div style={styles.phoneRow}>
                    <span style={styles.phonePrefix}>+91</span>
                    <input
                      style={styles.phoneInput}
                      type="tel"
                      placeholder="10-digit mobile number"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                    />
                  </div>
                  <button style={styles.btn} disabled={loading} onClick={sendOTP}>
                    {loading ? "Sending..." : "Send OTP 📲"}
                  </button>
                </>
              ) : (
                <>
                  <p style={{ color: "#FF6B35", fontWeight: 600, marginBottom: 12 }}>
                    OTP sent to +91 {phone}
                  </p>
                  <div style={styles.inputGroup}>
                    <span style={styles.inputIcon}>🔐</span>
                    <input style={styles.input} type="number" placeholder="6-digit OTP"
                      value={otp} onChange={(e) => setOtp(e.target.value)} />
                  </div>
                  <button style={styles.btn} disabled={loading} onClick={verifyOTP}>
                    {loading ? "Verifying..." : "✅ Verify & Login"}
                  </button>
                  <button style={styles.resendBtn} onClick={() => { setOtpStep("phone"); setError(""); }}>
                    ← Change number
                  </button>
                </>
              )}
            </div>
          )}

          <p style={styles.link}>
            Don't have an account?{" "}
            <Link to="/register" style={styles.linkAccent}>Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", background: "linear-gradient(160deg, #FF6B35 0%, #ff8c5a 40%, #f0f0f5 60%)", position: "relative", overflow: "hidden" },
  topBlob: { position: "absolute", top: -100, right: -100, width: 300, height: 300, borderRadius: "50%", background: "rgba(255,255,255,0.1)" },
  content: { display: "flex", flexDirection: "column", alignItems: "center", padding: "60px 24px 24px" },
  logoWrap: { textAlign: "center", marginBottom: 32 },
  logoIcon: { fontSize: 48, marginBottom: 8 },
  logo: { fontSize: 36, fontWeight: 900, color: "#fff", letterSpacing: -1 },
  tagline: { color: "rgba(255,255,255,0.85)", fontSize: 15, marginTop: 4 },
  card: { width: "100%", maxWidth: 390, background: "#fff", borderRadius: 28, padding: 28, boxShadow: "0 20px 60px rgba(0,0,0,0.15)" },
  title: { fontSize: 24, fontWeight: 800, color: "#1a1a1a" },
  errorBox: { background: "#fff0f0", border: "1px solid #fecaca", borderRadius: 12, padding: "10px 14px", fontSize: 13, color: "#dc2626", marginBottom: 16, display: "flex", gap: 8, alignItems: "center" },
  inputGroup: { position: "relative", marginBottom: 14 },
  inputIcon: { position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 16 },
  input: { width: "100%", padding: "14px 14px 14px 44px", borderRadius: 14, border: "1.5px solid #e5e7eb", fontSize: 15, outline: "none", fontFamily: "inherit", background: "#fafafa", boxSizing: "border-box" },
  phoneRow: { display: "flex", alignItems: "center", border: "1.5px solid #e5e7eb", borderRadius: 14, overflow: "hidden", marginBottom: 14, background: "#fafafa" },
  phonePrefix: { padding: "14px 12px", background: "#f0f0f0", fontWeight: 700, fontSize: 15, borderRight: "1.5px solid #e5e7eb", color: "#333", whiteSpace: "nowrap" },
  phoneInput: { flex: 1, padding: "14px", border: "none", outline: "none", fontSize: 15, background: "#fafafa", fontFamily: "inherit" },
  btn: { width: "100%", padding: 16, borderRadius: 14, background: "linear-gradient(135deg, #FF6B35, #ff8c5a)", color: "#fff", border: "none", fontWeight: 800, fontSize: 16, cursor: "pointer", marginTop: 8, boxShadow: "0 8px 24px rgba(255,107,53,0.35)" },
  link: { textAlign: "center", color: "#888", fontSize: 14, marginTop: 20 },
  linkAccent: { color: "#FF6B35", fontWeight: 700, textDecoration: "none" },
  tabs: { display: "flex", gap: 8, marginBottom: 20 },
  tab: { flex: 1, padding: "10px", borderRadius: 10, border: "1.5px solid #e5e7eb", background: "#fafafa", cursor: "pointer", fontWeight: 600, color: "#888" },
  tabActive: { flex: 1, padding: "10px", borderRadius: 10, border: "1.5px solid #FF6B35", background: "#fff5f0", cursor: "pointer", fontWeight: 700, color: "#FF6B35" },
  resendBtn: { background: "none", border: "none", color: "#666", cursor: "pointer", fontSize: 14, marginTop: 8 },
};