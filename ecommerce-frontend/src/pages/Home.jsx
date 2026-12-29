import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";

const CATEGORIES = [
  { code: "EL", name: "Electronics", color: "#2563eb" },
  { code: "FA", name: "Fashion", color: "#e11d48" },
  { code: "HK", name: "Home & Kitchen", color: "#059669" },
  { code: "OS", name: "Office Supplies", color: "#d97706" },
  { code: "IN", name: "Industrial", color: "#0284c7" },
  { code: "PK", name: "Packaging", color: "#7c3aed" }
];

export default function Home() {
  const [search, setSearch] = useState("");
  const [rfqCategory, setRfqCategory] = useState("Office Supplies");
  const [rfqQty, setRfqQty] = useState(250);
  const [rfqIncoterm, setRfqIncoterm] = useState("FOB");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/marketplace?search=${encodeURIComponent(search)}`);
  };

  const handleRfq = async (e) => {
    e.preventDefault();
    try {
      await api.post("/rfq", {
        productCategory: rfqCategory,
        targetQuantity: Number(rfqQty),
        incoterm: rfqIncoterm
      });
      toast.success("RFQ submitted! Verified sellers will review your requirement.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit RFQ");
    }
  };

  return (
    <div className="container page-section">
      <div className="hero-grid">
        <div className="hero-left">
          <div>
            <span className="hero-pill">B2B marketplace for Indian businesses</span>
            <h1 className="hero-title">Wholesale trade, built for buyers and sellers.</h1>
            <p className="hero-desc">
              Verified sellers, bulk pricing, minimum order quantities and EXW / FOB invoicing — all on one platform.
            </p>
            <form onSubmit={handleSearch} className="search-bar">
              <input
                placeholder="Search products, categories or suppliers"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                Search
              </button>
            </form>
          </div>
          <div className="hero-stats">
            <div>
              <div className="stat-val">500+</div>
              <div className="stat-lbl">products listed</div>
            </div>
            <div>
              <div className="stat-val">120+</div>
              <div className="stat-lbl">trusted suppliers</div>
            </div>
            <div>
              <div className="stat-val">24/7</div>
              <div className="stat-lbl">trade support</div>
            </div>
          </div>
        </div>

        <div className="rfq-card">
          <div>
            <span className="badge badge-blue">Request for quotation</span>
            <h3>Need a bulk price?</h3>
            <p>Send your requirement to verified sellers. Get EXW or FOB quotes for your order quantity.</p>
          </div>
          <form onSubmit={handleRfq} className="rfq-form">
            <div>
              <label>Category</label>
              <select value={rfqCategory} onChange={(e) => setRfqCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label>Target quantity (units)</label>
              <input
                type="number"
                min="1"
                value={rfqQty}
                onChange={(e) => setRfqQty(e.target.value)}
              />
            </div>
            <div>
              <label>Incoterm</label>
              <select value={rfqIncoterm} onChange={(e) => setRfqIncoterm(e.target.value)}>
                <option value="FOB">FOB — Free On Board</option>
                <option value="EXW">EXW — Ex Works</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ marginTop: 6 }}>
              Raise an RFQ
            </button>
          </form>
        </div>
      </div>

      <div style={{ marginTop: 34 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ fontSize: "1.2rem", fontWeight: 700 }}>Trending categories</h2>
          <Link to="/marketplace" style={{ color: "var(--primary)", fontSize: "0.9rem", fontWeight: 600 }}>
            Browse all products →
          </Link>
        </div>
        <div className="category-grid">
          {CATEGORIES.map((c) => (
            <div
              key={c.name}
              className="category-card"
              onClick={() => navigate(`/marketplace?category=${encodeURIComponent(c.name)}`)}
            >
              <div className="cat-icon" style={{ background: c.color }}>
                {c.code}
              </div>
              <div style={{ fontWeight: 600, fontSize: "0.88rem" }}>{c.name}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="seller-strip">
        <div>
          <strong>Sell on TradeBridge</strong>{" "}
          <span style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
            Register your company, get approved by an admin and list your products with MOQ and stock.
          </span>
        </div>
        <Link to="/register" className="btn btn-dark">
          Become a seller
        </Link>
      </div>
    </div>
  );
}
