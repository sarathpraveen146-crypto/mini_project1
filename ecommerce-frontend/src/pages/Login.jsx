import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("buyer@demo.local");
  const [password, setPassword] = useState("password123");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Email and password are required");
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      login(data.token, data.user);
      toast.success(`Welcome back, ${data.user.name}`);
      if (data.user.role === "ADMIN") navigate("/admin");
      else if (data.user.role === "SELLER") navigate("/seller");
      else navigate("/marketplace");
    } catch (err) {
      toast.error(err.response?.data?.message || "Sign in failed");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword("password123");
  };

  return (
    <div className="container">
      <div className="auth-split">
        <div className="auth-brand-panel">
          <div>
            <div className="brand" style={{ color: "#fff", marginBottom: 32 }}>
              <span className="brand-badge">TB</span>
              <span>TradeBridge</span>
              <span className="brand-tag" style={{ background: "rgba(255,255,255,0.15)", color: "#fff", border: "none" }}>
                B2B
              </span>
            </div>
            <h2 style={{ fontSize: "1.9rem", lineHeight: 1.2, marginBottom: 14 }}>
              Trade wholesale with confidence.
            </h2>
            <p style={{ color: "#cbd5e1", fontSize: "0.92rem", marginBottom: 22 }}>
              One account for buyers, sellers and administrators. Every order is tracked from cart to approval.
            </p>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 8, fontSize: "0.88rem", color: "#e2e8f0" }}>
              <li>✓ Role-based access for Admin, Seller and Buyer</li>
              <li>✓ Seller verification with company and GST details</li>
              <li>✓ EXW / FOB invoices with automatic stock updates</li>
            </ul>
          </div>
          <div style={{ fontSize: "0.78rem", color: "#94a3b8" }}>
            Secure sign-in · JWT authentication
          </div>
        </div>

        <div className="auth-form-panel">
          <h2 style={{ fontSize: "1.45rem", marginBottom: 4 }}>Sign in</h2>
          <p style={{ color: "var(--muted)", fontSize: "0.88rem", marginBottom: 20 }}>
            Use your TradeBridge account to continue.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email address</label>
              <input
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div style={{ marginTop: 18, textAlign: "center" }}>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--muted)", textTransform: "uppercase" }}>
              Quick Demo Fill
            </div>
            <div className="demo-fills" style={{ justifyContent: "center" }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo("buyer@demo.local")}>
                Demo Buyer
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo("seller@demo.local")}>
                Demo Seller
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo("admin@demo.local")}>
                Demo Admin
              </button>
            </div>
          </div>

          <div style={{ marginTop: 20, textAlign: "center", fontSize: "0.86rem", color: "var(--muted)" }}>
            New to TradeBridge?{" "}
            <Link to="/register" style={{ color: "var(--primary)", fontWeight: 600 }}>
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
