import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";

const SocketContext = createContext();

let toastCallback = null;

function showToast(message, type) {
  if (toastCallback) toastCallback(message, type);
}

function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    toastCallback = (message, type) => {
      const id = Date.now();
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    };
  }, []);

  const colors = {
    success: { bg: "#f0fdf4", border: "#86efac", color: "#15803d" },
    error: { bg: "#fef2f2", border: "#fca5a5", color: "#dc2626" },
    info: { bg: "#eff6ff", border: "#93c5fd", color: "#1d4ed8" },
  };

  return (
    <div style={{
      position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)",
      zIndex: 9999, display: "flex", flexDirection: "column", gap: 8,
      width: "90%", maxWidth: 390,
    }}>
      {toasts.map((t) => {
        const c = colors[t.type] || colors.info;
        return (
          <div key={t.id} style={{
            background: c.bg, border: "1px solid " + c.border, color: c.color,
            borderRadius: 14, padding: "12px 16px", fontSize: 13, fontWeight: 600,
            boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
          }}>
            {t.type === "success" ? "✅ " : t.type === "error" ? "❌ " : "🔔 "}
            {t.message}
          </div>
        );
      })}
    </div>
  );
}

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!user) return;

    const s = io("http://localhost:5000");
    setSocket(s);

    s.on("connect", () => {
      console.log("✅ Socket connected");
      s.emit("join", user.id);
    });

    s.on("new_booking", (data) => {
      setNotifications((prev) => [
        { id: Date.now(), message: data.message, type: "new_booking", read: false },
        ...prev,
      ]);
      showToast(data.message, "info");
    });

    s.on("booking_update", (data) => {
      setNotifications((prev) => [
        { id: Date.now(), message: data.message, type: data.status, read: false },
        ...prev,
      ]);
      showToast(data.message, data.status === "CANCELLED" ? "error" : "success");
    });

    return () => s.disconnect();
  }, [user]);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <SocketContext.Provider value={{ socket, notifications, unreadCount, markAllRead }}>
      {children}
      <ToastContainer />
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}