import { useEffect, useState } from "react";
import api from "../api/axios";

const statusColors = {
  PENDING: { bg: "#fffbe6", color: "#b45309" },
  CONFIRMED: { bg: "#eff6ff", color: "#1d4ed8" },
  IN_PROGRESS: { bg: "#fff7ed", color: "#c2410c" },
  COMPLETED: { bg: "#f0fdf4", color: "#15803d" },
  CANCELLED: { bg: "#fef2f2", color: "#b91c1c" },
};

function ReviewForm({ booking, onDone }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    try {
      await api.post("/reviews", {
        bookingId: booking._id,
        providerId: booking.provider?._id,
        rating,
        comment,
      });
      onDone();
    } catch (err) {
      alert("Failed to submit review");
    }
    setLoading(false);
  };

  return (
    <div style={styles.reviewBox}>
      <p style={styles.reviewTitle}>Rate this service</p>
      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        {[1, 2, 3, 4, 5].map((s) => (
          <button
            key={s}
            onClick={() => setRating(s)}
            style={{ background: "none", border: "none", fontSize: 24, cursor: "pointer", opacity: s <= rating ? 1 : 0.3 }}
          >
            ⭐
          </button>
        ))}
      </div>
      <textarea
        style={styles.reviewInput}
        placeholder="Write a comment (optional)..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      <button onClick={submit} disabled={loading} style={styles.reviewBtn}>
        {loading ? "Submitting..." : "Submit Review"}
      </button>
    </div>
  );
}

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewed, setReviewed] = useState({});

  const fetchBookings = () => {
    api.get("/bookings/my")
      .then((res) => setBookings(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchBookings(); }, []);

  const cancelBooking = async (id) => {
    if (!window.confirm("Cancel this booking?")) return;
    await api.patch("/bookings/" + id + "/status", { status: "CANCELLED" });
    fetchBookings();
  };

  return (
    <div style={{ paddingBottom: 80 }}>
      <h2 style={styles.title}>My Bookings</h2>
      {loading ? (
        <p style={styles.empty}>Loading...</p>
      ) : bookings.length === 0 ? (
        <p style={styles.empty}>No bookings yet.</p>
      ) : (
        <div style={{ padding: "0 16px" }}>
          {bookings.map((b) => {
            const sc = statusColors[b.status] || statusColors.PENDING;
            return (
              <div key={b._id} style={styles.card}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <p style={styles.category}>{b.categorySlug?.replace(/-/g, " ").toUpperCase()}</p>
                    <p style={styles.provider}>Provider: {b.provider?.name ?? "—"}</p>
                    <p style={styles.date}>{new Date(b.scheduledAt).toLocaleString()}</p>
                    <p style={styles.address}>{b.address}</p>
                    {b.notes && <p style={styles.notes}>{b.notes}</p>}
                  </div>
                  <span style={{ ...styles.badge, background: sc.bg, color: sc.color }}>
                    {b.status}
                  </span>
                </div>
                {b.totalPrice > 0 && <p style={styles.price}>Rs.{b.totalPrice}</p>}

                {(b.status === "PENDING" || b.status === "CONFIRMED") && (
                  <button onClick={() => cancelBooking(b._id)} style={styles.cancelBtn}>
                    Cancel Booking
                  </button>
                )}

                {b.status === "COMPLETED" && !reviewed[b._id] && (
                  <ReviewForm
                    booking={b}
                    onDone={() => setReviewed((prev) => ({ ...prev, [b._id]: true }))}
                  />
                )}
                {b.status === "COMPLETED" && reviewed[b._id] && (
                  <p style={styles.reviewedText}>✅ Review submitted!</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const styles = {
  title: { fontSize: 20, fontWeight: 700, padding: "20px 16px 16px" },
  empty: { textAlign: "center", color: "#888", marginTop: 60 },
  card: { background: "#fff", borderRadius: 16, padding: 16, marginBottom: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", border: "1px solid #f0f0f0" },
  category: { fontWeight: 700, fontSize: 13, color: "#FF6B35" },
  provider: { fontSize: 14, fontWeight: 600, marginTop: 4 },
  date: { fontSize: 12, color: "#888", marginTop: 2 },
  address: { fontSize: 12, color: "#888", marginTop: 2 },
  notes: { fontSize: 12, color: "#FF6B35", marginTop: 2, fontStyle: "italic" },
  badge: { fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 20 },
  price: { fontWeight: 700, color: "#1a1a1a", marginTop: 8, fontSize: 15 },
  cancelBtn: { marginTop: 10, width: "100%", padding: 10, borderRadius: 10, background: "#fee2e2", color: "#b91c1c", border: "none", fontWeight: 700, cursor: "pointer" },
  reviewBox: { marginTop: 12, background: "#f9f9f9", borderRadius: 12, padding: 12 },
  reviewTitle: { fontWeight: 700, fontSize: 14, marginBottom: 6 },
  reviewInput: { width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 13, fontFamily: "inherit", resize: "none", height: 60, outline: "none" },
  reviewBtn: { marginTop: 8, width: "100%", padding: 10, borderRadius: 10, background: "#FF6B35", color: "#fff", border: "none", fontWeight: 700, cursor: "pointer" },
  reviewedText: { marginTop: 8, color: "#15803d", fontSize: 13, fontWeight: 600 },
};