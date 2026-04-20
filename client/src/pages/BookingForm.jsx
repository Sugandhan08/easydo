import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import MapPicker from "../components/MapPicker";

export default function BookingForm() {
  const { providerId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const provider = state?.provider;

  const [form, setForm] = useState({ address: "", scheduledAt: "", notes: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState(1);
  const [booking, setBooking] = useState(null);

  const createBooking = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/bookings", {
        providerProfileId: providerId,
        categorySlug: provider?.categorySlug,
        address: form.address,
        scheduledAt: form.scheduledAt,
        notes: form.notes,
      });
      setBooking(res.data);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.error || "Booking failed");
    }
    setLoading(false);
  };

  const handlePayment = async () => {
  setLoading(true);
  setError("");
  try {
    console.log("Creating order for booking:", booking._id);
    const res = await api.post("/payments/create-order", { bookingId: booking._id });
    console.log("Order response:", res.data);

    const { orderId, amount, currency, keyId } = res.data;

    if (!orderId) {
      setError("Failed to create payment order");
      setLoading(false);
      return;
    }

    const options = {
      key: keyId,
      amount: amount,
      currency: currency,
      name: "EasyDo",
      description: "Service Booking Payment",
      order_id: orderId,
      handler: async function (response) {
        console.log("Payment response:", response);
        try {
          await api.post("/payments/verify", {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            bookingId: booking._id,
          });
          setStep(3);
        } catch (err) {
          console.error("Verify error:", err);
          setError("Payment verification failed");
        }
      },
      modal: {
        ondismiss: function () {
          setLoading(false);
          setError("Payment cancelled");
        },
      },
      prefill: {
        name: "Customer",
        email: "customer@easydo.com",
        contact: "9999999999",
      },
      theme: { color: "#FF6B35" },
    };

    console.log("Opening Razorpay with options:", options);

   if (!window.Razorpay) {
  // Load Razorpay dynamically if not available
  await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", function (response) {
      console.error("Payment failed:", response.error);
      setError("Payment failed: " + response.error.description);
      setLoading(false);
    });
    rzp.open();
    setLoading(false);
  } catch (err) {
    console.error("Payment error:", err);
    setError(err.response?.data?.error || "Payment failed. Try again.");
    setLoading(false);
  }
};

  // Step 3 - Success
  if (step === 3) {
    return (
      <div style={styles.successPage}>
        <div style={styles.successCard}>
          <div style={styles.successIcon}>🎉</div>
          <h2 style={styles.successTitle}>Booking Confirmed!</h2>
          <p style={styles.successSub}>Payment successful. Provider has been notified.</p>
          <div style={styles.successDetails}>
            <p style={styles.detailRow}><span>Provider</span><strong>{provider?.user?.name}</strong></p>
            <p style={styles.detailRow}><span>Service</span><strong>{provider?.categorySlug?.replace(/-/g, " ")}</strong></p>
            <p style={styles.detailRow}><span>Address</span><strong>{form.address}</strong></p>
            <p style={styles.detailRow}><span>Amount Paid</span><strong style={{ color: "#FF6B35" }}>Rs.{provider?.hourlyRate}</strong></p>
          </div>
          <button style={styles.doneBtn} onClick={() => navigate("/bookings")}>
            View My Bookings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingBottom: 90, minHeight: "100vh", background: "#f0f0f5" }}>
      <div style={styles.header}>
        <div style={styles.headerBg} />
        <div style={styles.headerContent}>
          <button onClick={() => step === 1 ? navigate(-1) : setStep(1)} style={styles.back}>←</button>
          <h2 style={styles.title}>{step === 1 ? "Book Service" : "Payment"}</h2>
          <div style={{ width: 36 }} />
        </div>
        <div style={styles.steps}>
          <div style={{ ...styles.stepDot, background: "#fff" }}><span style={{ color: "#FF6B35", fontWeight: 800, fontSize: 12 }}>1</span></div>
          <div style={{ ...styles.stepLine, background: step >= 2 ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.3)" }} />
          <div style={{ ...styles.stepDot, background: step >= 2 ? "#fff" : "rgba(255,255,255,0.3)" }}><span style={{ color: step >= 2 ? "#FF6B35" : "#fff", fontWeight: 800, fontSize: 12 }}>2</span></div>
        </div>
      </div>

      {provider && (
        <div style={styles.providerBox}>
          <div style={styles.providerAvatar}>{provider.user?.name?.[0]}</div>
          <div style={{ flex: 1 }}>
            <p style={styles.providerName}>{provider.user?.name}</p>
            <p style={styles.providerCat}>{provider.categorySlug?.replace(/-/g, " ")}</p>
          </div>
          <div style={styles.priceTag}>
            <p style={styles.priceVal}>Rs.{provider.hourlyRate}</p>
            <p style={styles.priceLabel}>/hr</p>
          </div>
        </div>
      )}

      {step === 1 && (
        <form onSubmit={createBooking} style={styles.form}>
          {error && <div style={styles.errorBox}>⚠️ {error}</div>}

          <p style={styles.fieldLabel}>📍 Your Address</p>
<MapPicker
  onAddressSelect={(addr) => setForm({ ...form, address: addr })}
/>
<textarea
  style={{ ...styles.textarea, marginTop: 8 }}
  placeholder="Or type your address manually..."
  value={form.address}
  onChange={(e) => setForm({ ...form, address: e.target.value })}
  required
/>

          <p style={styles.fieldLabel}>📅 Schedule Date & Time</p>
          <input
            style={styles.input}
            type="datetime-local"
            value={form.scheduledAt}
            onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
            required
          />

          <p style={styles.fieldLabel}>📝 Notes (optional)</p>
          <textarea
            style={{ ...styles.textarea, height: 70 }}
            placeholder="Any special instructions..."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />

          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? "Creating booking..." : "Continue to Payment →"}
          </button>
        </form>
      )}

      {step === 2 && (
        <div style={styles.form}>
          {error && <div style={styles.errorBox}>⚠️ {error}</div>}

          <div style={styles.summaryCard}>
            <p style={styles.summaryTitle}>Order Summary</p>
            <div style={styles.summaryRow}><span>Service</span><span>{provider?.categorySlug?.replace(/-/g, " ")}</span></div>
            <div style={styles.summaryRow}><span>Provider</span><span>{provider?.user?.name}</span></div>
            <div style={styles.summaryRow}><span>Address</span><span style={{ maxWidth: 160, textAlign: "right", fontSize: 12 }}>{form.address}</span></div>
            <div style={styles.summaryRow}><span>Date</span><span>{new Date(form.scheduledAt).toLocaleDateString()}</span></div>
            <div style={{ height: 1, background: "#f0f0f0", margin: "12px 0" }} />
            <div style={{ ...styles.summaryRow, fontWeight: 800, fontSize: 16 }}>
              <span>Total</span>
              <span style={{ color: "#FF6B35" }}>Rs.{provider?.hourlyRate}</span>
            </div>
          </div>

          <div style={styles.payMethods}>
            <p style={styles.payTitle}>Pay securely via</p>
            <div style={styles.payIcons}>
              <span style={styles.payIcon}>💳</span>
              <span style={styles.payIcon}>🏦</span>
              <span style={styles.payIcon}>📱</span>
            </div>
            <p style={styles.payNote}>UPI • Cards • Net Banking • Wallets</p>
          </div>

          <button style={styles.btn} onClick={handlePayment} disabled={loading}>
            {loading ? "Opening payment..." : `Pay Rs.${provider?.hourlyRate} →`}
          </button>

          <button style={styles.skipBtn} onClick={() => navigate("/bookings")}>
            Pay Later (Book without payment)
          </button>
        </div>
      )}
    </div>
  );
}

const styles = {
  header: { position: "relative", paddingBottom: 24 },
  headerBg: { position: "absolute", inset: 0, background: "linear-gradient(160deg, #FF6B35, #ff8c5a)", borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  headerContent: { position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "52px 20px 12px" },
  back: { width: 36, height: 36, borderRadius: 12, background: "rgba(255,255,255,0.25)", border: "none", color: "#fff", fontSize: 18, cursor: "pointer" },
  title: { color: "#fff", fontSize: 20, fontWeight: 800 },
  steps: { position: "relative", display: "flex", alignItems: "center", justifyContent: "center", gap: 0, paddingBottom: 16 },
  stepDot: { width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" },
  stepLine: { width: 60, height: 2 },
  providerBox: { display: "flex", alignItems: "center", gap: 12, margin: "16px 16px 0", background: "#fff", borderRadius: 20, padding: 16, boxShadow: "0 4px 16px rgba(0,0,0,0.07)" },
  providerAvatar: { width: 50, height: 50, borderRadius: 16, background: "linear-gradient(135deg, #FF6B35, #ff8c5a)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 800 },
  providerName: { fontWeight: 700, fontSize: 15 },
  providerCat: { color: "#888", fontSize: 12, marginTop: 3, textTransform: "capitalize" },
  priceTag: { textAlign: "right" },
  priceVal: { fontSize: 18, fontWeight: 900, color: "#FF6B35" },
  priceLabel: { fontSize: 11, color: "#aaa" },
  form: { padding: "16px" },
  fieldLabel: { fontSize: 13, fontWeight: 700, color: "#555", marginBottom: 8, marginTop: 14 },
  input: { width: "100%", padding: "14px 16px", borderRadius: 14, border: "1.5px solid #e5e7eb", fontSize: 14, outline: "none", fontFamily: "inherit", background: "#fff" },
  textarea: { width: "100%", padding: "14px 16px", borderRadius: 14, border: "1.5px solid #e5e7eb", fontSize: 14, outline: "none", fontFamily: "inherit", background: "#fff", height: 90, resize: "none" },
  btn: { width: "100%", padding: 16, borderRadius: 16, background: "linear-gradient(135deg, #FF6B35, #ff8c5a)", color: "#fff", border: "none", fontWeight: 800, fontSize: 16, cursor: "pointer", marginTop: 20, boxShadow: "0 8px 24px rgba(255,107,53,0.35)" },
  skipBtn: { width: "100%", padding: 14, borderRadius: 16, background: "#f5f5f5", color: "#888", border: "none", fontWeight: 600, fontSize: 14, cursor: "pointer", marginTop: 10 },
  errorBox: { background: "#fff0f0", border: "1px solid #fecaca", borderRadius: 12, padding: "10px 14px", fontSize: 13, color: "#dc2626", marginBottom: 12 },
  summaryCard: { background: "#fff", borderRadius: 20, padding: 20, boxShadow: "0 4px 16px rgba(0,0,0,0.07)", marginBottom: 16 },
  summaryTitle: { fontWeight: 800, fontSize: 16, marginBottom: 16, color: "#1a1a1a" },
  summaryRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, fontSize: 14, color: "#555" },
  payMethods: { background: "#fff", borderRadius: 16, padding: 16, textAlign: "center", marginBottom: 4 },
  payTitle: { fontSize: 13, color: "#888", marginBottom: 10 },
  payIcons: { display: "flex", justifyContent: "center", gap: 12, marginBottom: 6 },
  payIcon: { fontSize: 28 },
  payNote: { fontSize: 12, color: "#aaa" },
  successPage: { minHeight: "100vh", background: "linear-gradient(160deg, #FF6B35, #ff8c5a)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 },
  successCard: { background: "#fff", borderRadius: 28, padding: 28, width: "100%", maxWidth: 390, textAlign: "center", boxShadow: "0 20px 60px rgba(0,0,0,0.15)" },
  successIcon: { fontSize: 64, marginBottom: 16 },
  successTitle: { fontSize: 24, fontWeight: 900, color: "#1a1a1a" },
  successSub: { color: "#888", fontSize: 14, marginTop: 8, marginBottom: 24 },
  successDetails: { background: "#f9f9f9", borderRadius: 16, padding: 16, textAlign: "left", marginBottom: 24 },
  detailRow: { display: "flex", justifyContent: "space-between", fontSize: 13, color: "#555", marginBottom: 10 },
  doneBtn: { width: "100%", padding: 16, borderRadius: 16, background: "linear-gradient(135deg, #FF6B35, #ff8c5a)", color: "#fff", border: "none", fontWeight: 800, fontSize: 16, cursor: "pointer", boxShadow: "0 8px 24px rgba(255,107,53,0.35)" },
};