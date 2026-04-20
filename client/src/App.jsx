import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { SocketProvider } from "./context/SocketContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import CategoryPage from "./pages/CategoryPage";
import BookingForm from "./pages/BookingForm";
import MyBookings from "./pages/MyBookings";
import Profile from "./pages/Profile";
import ProviderDashboard from "./pages/ProviderDashboard";
import Notifications from "./pages/Notifications";
import BottomNav from "./components/BottomNav";
import AdminDashboard from "./pages/AdminDashboard";
import Chatbot from "./components/Chatbot";

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(160deg, #FF6B35, #ff8c5a)" }}>
      <div style={{ textAlign: "center", color: "#fff" }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>⚡</div>
        <p style={{ fontSize: 20, fontWeight: 800 }}>EasyDo</p>
        <p style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>Loading...</p>
      </div>
    </div>
  );
  return user ? children : <Navigate to="/login" />;
}

// ← NEW: Redirects admin to /admin automatically
function HomeRoute() {
  const { user } = useAuth();
  if (user?.role === "ADMIN") return <Navigate to="/admin" replace />;
  if (user?.role === "PROVIDER") return <Navigate to="/provider" replace />;
  return <Layout><Home /></Layout>;
}

function Layout({ children }) {
  return (
    <div className="container">
      {children}
      <BottomNav />
       <Chatbot />
    </div>
  );
}

function AppWithSocket({ children }) {
  const { user } = useAuth();
  if (!user) return children;
  return <SocketProvider>{children}</SocketProvider>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppWithSocket>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<PrivateRoute><HomeRoute /></PrivateRoute>} />  {/* ← uses HomeRoute now */}
            <Route path="/category/:slug" element={<PrivateRoute><Layout><CategoryPage /></Layout></PrivateRoute>} />
            <Route path="/book/:providerId" element={<PrivateRoute><Layout><BookingForm /></Layout></PrivateRoute>} />
            <Route path="/bookings" element={<PrivateRoute><Layout><MyBookings /></Layout></PrivateRoute>} />
            <Route path="/profile" element={<PrivateRoute><Layout><Profile /></Layout></PrivateRoute>} />
            <Route path="/provider" element={<PrivateRoute><Layout><ProviderDashboard /></Layout></PrivateRoute>} />
            <Route path="/notifications" element={<PrivateRoute><Layout><Notifications /></Layout></PrivateRoute>} />
            <Route path="/admin" element={<PrivateRoute><Layout><AdminDashboard /></Layout></PrivateRoute>} />  {/* ← before * */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </AppWithSocket>
      </BrowserRouter>
    </AuthProvider>
  );
}