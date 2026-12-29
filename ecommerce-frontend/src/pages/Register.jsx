import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [role, setRole] = useState("BUYER");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [companyAddress, setCompanyAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      const payload = { name, email, password, role };
      if (role === "SELLER") {
        payload.companyName = companyName;
        payload.gstNumber = gstNumber;
        payload.companyAddress = companyAddress;
      }
      const { data } = await api.post("/auth/register", payload);
      if (role === "SELLER") {
        toast.success(data.message || "Seller registered! Awaiting admin approval.");
        navigate("/login");
      } else {
        login(data.token, data.user);
        toast.success("Buyer account created!");
        navigate("/marketplace");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page-section">
      <div className="card" style={{ maxWidth: 640, margin: "0 auto" }}>
        <h2 style={{ textAlign: "center", fontSize: "1.5rem", marginBottom: 4 }}>
          Create your TradeBridge account
        </h2>
        <p style={{ textAlign: "center", color: "var(--muted)", fontSize: "0.88rem", marginBottom: 20 }}>
          Choose how you want to use the platform. Buyers can order immediately; sellers are reviewed first.
        </p>

        <div className="role-toggle">
          <button
            type="button"
            className={`role-option ${role === "BUYER" ? "active" : ""}`}
            onClick={() => setRole("BUYER")}
          >
            <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>Buyer</div>
            <div style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
              Browse products, manage a cart and place orders
            </div>
          </button>
          <button
            type="button"
            className={`role-option ${role === "SELLER" ? "active" : ""}`}
            onClick={() => setRole("SELLER")}
          >
            <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>Seller</div>
            <div style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
              Register a company, list products and approve orders
            </div>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="form-group">
              <label>Full name</label>
              <input className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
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
            <div className="form-group">
              <label>Confirm password</label>
              <input
                type="password"
                className="form-control"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {role === "SELLER" && (
            <>
              <div style={{ borderTop: "1px solid var(--border)", margin: "12px 0", paddingTop: 12 }}>
                <div style={{ fontSize: "0.85rem", fontWeight: 700, marginBottom: 10 }}>
                  Seller details <span style={{ color: "var(--amber)", fontWeight: 500 }}>Required if you register as a seller</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div className="form-group">
                    <label>Company name</label>
                    <input
                      className="form-control"
                      placeholder="Arun Electronics Pvt. Ltd."
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>GST number</label>
                    <input
                      className="form-control"
                      placeholder="33ABCDE1234F1Z5"
                      value={gstNumber}
                      onChange={(e) => setGstNumber(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Company address</label>
                  <input
                    className="form-control"
                    placeholder="12, Sathy Road, Erode, Tamil Nadu 638001"
                    value={companyAddress}
                    onChange={(e) => setCompanyAddress(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="amber-notice">
                Seller accounts stay pending until an administrator approves the registration. Approved sellers can list products immediately.
              </div>
            </>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <div style={{ marginTop: 16, textAlign: "center", fontSize: "0.86rem", color: "var(--muted)" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "var(--primary)", fontWeight: 600 }}>
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
