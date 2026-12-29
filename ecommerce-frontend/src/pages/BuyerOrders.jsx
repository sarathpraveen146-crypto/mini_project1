import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import OrderMessagesModal from "../components/OrderMessagesModal";

export default function BuyerOrders() {
  const [orders, setOrders] = useState([]);
  const [activeOrder, setActiveOrder] = useState(null);

  const loadOrders = async () => {
    try {
      const { data } = await api.get("/order");
      setOrders(data);
    } catch {
      toast.error("Failed to load orders");
    }
  };

  useEffect(() => {
    loadOrders();
    const timer = setInterval(loadOrders, 15000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <h1 className="page-title">My orders</h1>
          <p className="page-subtitle">Status refreshes automatically every 15 seconds</p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={loadOrders}>
          Refresh
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="card">No orders placed yet.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {orders.map((o) => (
            <div key={o._id} className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div>
                  <strong>Order #{o.orderCode || o._id.slice(-6)}</strong>{" "}
                  <span style={{ color: "var(--muted)", fontSize: "0.82rem" }}>
                    placed on {new Date(o.createdAt).toLocaleDateString()}
                  </span>
                  <div style={{ fontSize: "0.84rem", color: "var(--muted)" }}>
                    Seller: {o.seller?.companyName || o.seller?.name} · {o.items.length} items
                  </div>
                </div>
                <span className={`badge ${o.status === "APPROVED" ? "badge-green" : "badge-amber"}`}>
                  {o.status}
                </span>
              </div>

              <div style={{ borderTop: "1px solid var(--border)", paddingTop: 10, marginBottom: 12 }}>
                {o.items.map((item, idx) => (
                  <div key={idx} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", marginBottom: 4 }}>
                    <span>{item.name} × {item.quantity}</span>
                    <span>₹{(item.price * item.quantity).toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                <strong style={{ fontSize: "1.05rem" }}>₹{o.totalAmount.toLocaleString("en-IN")}</strong>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {o.invoice?.invoiceNumber && (
                    <span className="badge badge-blue">
                      Invoice {o.invoice.invoiceNumber} · {o.invoice.incoterm} {o.invoice.namedPlace}
                    </span>
                  )}
                  <button className="btn btn-outline btn-sm" onClick={() => setActiveOrder(o)}>
                    Message Seller
                  </button>
                  {o.invoice?.invoiceNumber && (
                    <Link to={`/invoice/${o._id}`} className="btn btn-dark btn-sm">
                      View / Print Invoice
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeOrder && <OrderMessagesModal order={activeOrder} onClose={() => setActiveOrder(null)} />}
    </div>
  );
}
