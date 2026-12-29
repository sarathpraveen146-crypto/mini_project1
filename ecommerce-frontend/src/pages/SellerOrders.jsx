import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import OrderMessagesModal from "../components/OrderMessagesModal";

export default function SellerOrders() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [msgOrder, setMsgOrder] = useState(null);
  const [incoterm, setIncoterm] = useState("FOB");
  const [namedPlace, setNamedPlace] = useState("Chennai Port");
  const [packing, setPacking] = useState(850);
  const [other, setOther] = useState(0);

  const loadOrders = async () => {
    try {
      const { data } = await api.get("/order");
      setOrders(data);
      if (!selectedOrder && data.length > 0) setSelectedOrder(data[0]);
    } catch {
      toast.error("Failed to load orders");
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleApprove = async (id) => {
    try {
      await api.put(`/order/${id}/approve`);
      toast.success("Order approved and stock reduced");
      loadOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to approve order");
    }
  };

  const handleSaveInvoice = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    try {
      await api.put(`/order/${selectedOrder._id}/invoice`, {
        incoterm,
        namedPlace,
        packing: Number(packing),
        other: Number(other)
      });
      toast.success("Commercial invoice saved");
      loadOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save invoice");
    }
  };

  const goodsTotal = selectedOrder ? selectedOrder.totalAmount : 0;
  const invoiceTotal = goodsTotal + Number(packing || 0) + Number(other || 0);

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <h1 className="page-title">Seller orders</h1>
          <p className="page-subtitle">Approve the orders placed for your products and issue an EXW / FOB invoice</p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 22, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {orders.map((o) => (
            <div key={o._id} className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <div>
                  <strong>Order #{o.orderCode || o._id.slice(-6)}</strong>{" "}
                  <span className={`badge ${o.status === "APPROVED" ? "badge-green" : "badge-amber"}`}>
                    {o.status}
                  </span>
                  <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                    Buyer: {o.buyer?.name} · {o.mobile}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>Ship to: {o.address}</div>
                </div>
                <strong style={{ fontSize: "1.05rem" }}>₹{o.totalAmount.toLocaleString("en-IN")}</strong>
              </div>

              <div style={{ borderTop: "1px solid var(--border)", paddingTop: 8, marginBottom: 12 }}>
                {o.items.map((i, idx) => (
                  <div key={idx} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.86rem" }}>
                    <span>{i.name} × {i.quantity}</span>
                    <span>₹{(i.price * i.quantity).toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {o.status === "PENDING" && (
                  <button className="btn btn-primary btn-sm" onClick={() => handleApprove(o._id)}>
                    Approve Order
                  </button>
                )}
                <button className="btn btn-outline btn-sm" onClick={() => setSelectedOrder(o)}>
                  Prepare Invoice
                </button>
                <button className="btn btn-outline btn-sm" onClick={() => setMsgOrder(o)}>
                  Message Buyer
                </button>
                {o.invoice?.invoiceNumber && (
                  <Link to={`/invoice/${o._id}`} className="btn btn-dark btn-sm">
                    View Invoice ({o.invoice.invoiceNumber})
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>

        {selectedOrder && (
          <form className="card" onSubmit={handleSaveInvoice}>
            <h3 style={{ marginBottom: 14 }}>
              Create invoice · #{selectedOrder.orderCode || selectedOrder._id.slice(-6)}
            </h3>
            <div className="form-group">
              <label>Incoterm</label>
              <select className="form-control" value={incoterm} onChange={(e) => setIncoterm(e.target.value)}>
                <option value="FOB">FOB — Free On Board</option>
                <option value="EXW">EXW — Ex Works</option>
              </select>
            </div>
            <div className="form-group">
              <label>Named place</label>
              <input
                className="form-control"
                value={namedPlace}
                onChange={(e) => setNamedPlace(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Packing & handling (₹)</label>
              <input
                type="number"
                className="form-control"
                value={packing}
                onChange={(e) => setPacking(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Other charges (₹)</label>
              <input
                type="number"
                className="form-control"
                value={other}
                onChange={(e) => setOther(e.target.value)}
              />
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontWeight: 800,
                fontSize: "1.05rem",
                paddingTop: 10,
                borderTop: "1px solid var(--border)",
                marginBottom: 8
              }}
            >
              <span>Invoice total</span>
              <span>₹{invoiceTotal.toLocaleString("en-IN")}</span>
            </div>
            <p style={{ fontSize: "0.75rem", color: "var(--muted)", marginBottom: 14 }}>
              Freight and insurance are stored separately and excluded from the seller invoice total.
            </p>
            <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
              Save Invoice
            </button>
          </form>
        )}
      </div>

      {msgOrder && <OrderMessagesModal order={msgOrder} onClose={() => setMsgOrder(null)} />}
    </div>
  );
}
