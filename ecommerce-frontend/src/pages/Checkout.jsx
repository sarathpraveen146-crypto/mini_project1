import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Checkout() {
  const [cart, setCart] = useState({ items: [] });
  const [address, setAddress] = useState("14, Kalingarayan Street, Erode, Tamil Nadu 638001");
  const [mobile, setMobile] = useState("+91 98430 12345");
  const [loading, setLoading] = useState(false);
  const { refreshCartCount } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/cart").then((res) => setCart(res.data)).catch(() => {});
  }, []);

  const validItems = (cart.items || []).filter((i) => i.product);
  const grouped = validItems.reduce((acc, item) => {
    const seller = item.product.seller;
    const key = seller?._id || "unknown";
    if (!acc[key]) {
      acc[key] = {
        sellerName: seller?.companyName || seller?.name || "Seller",
        items: [],
        total: 0
      };
    }
    acc[key].items.push(item);
    acc[key].total += item.product.price * item.quantity;
    return acc;
  }, {});

  const grandTotal = validItems.reduce((s, i) => s + i.product.price * i.quantity, 0);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!address.trim() || !mobile.trim()) {
      toast.error("Delivery address and mobile number are required");
      return;
    }
    setLoading(true);
    try {
      await api.post("/order", { address, mobile });
      await refreshCartCount();
      toast.success("Orders placed successfully!");
      navigate("/orders");
    } catch (err) {
      toast.error(err.response?.data?.message || "Checkout failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <h1 className="page-title">Checkout</h1>
          <p className="page-subtitle">Your cart will be split into one pending order per seller</p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 22, alignItems: "start" }}>
        <form className="card" onSubmit={handlePlaceOrder}>
          <h3 style={{ marginBottom: 14 }}>Delivery details</h3>
          <div className="form-group">
            <label>Delivery address</label>
            <textarea
              className="form-control"
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Mobile number</label>
            <input
              className="form-control"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              required
            />
          </div>
          <div className="amber-notice" style={{ marginTop: 12 }}>
            Stock and minimum order quantities are verified again when the order is placed. Prices are copied into each order so later seller edits do not change them.
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%" }}
            disabled={loading || validItems.length === 0}
          >
            {loading ? "Placing Order..." : "Place Order"}
          </button>
        </form>

        <div className="card">
          <h3 style={{ marginBottom: 14 }}>Order summary</h3>
          {Object.values(grouped).map((grp, idx) => (
            <div key={idx} style={{ marginBottom: 16, paddingBottom: 12, borderBottom: "1px solid var(--border)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <strong>{grp.sellerName}</strong>
                <span className="badge badge-amber">Pending order</span>
              </div>
              {grp.items.map((i) => (
                <div key={i.product._id} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem", color: "var(--muted)" }}>
                  <span>{i.product.name} × {i.quantity}</span>
                  <span>₹{(i.product.price * i.quantity).toLocaleString("en-IN")}</span>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "0.88rem", marginTop: 6 }}>
                <span>Seller total</span>
                <span>₹{grp.total.toLocaleString("en-IN")}</span>
              </div>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: "1.15rem" }}>
            <span>Order total</span>
            <span>₹{grandTotal.toLocaleString("en-IN")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
