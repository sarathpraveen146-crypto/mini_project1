import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";

export default function InvoicePage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get("/order").then((res) => {
      const found = res.data.find((o) => o._id === id);
      setOrder(found || null);
    });
  }, [id]);

  if (!order) return <div className="container page-section">Loading invoice...</div>;

  const inv = order.invoice || {};
  const goodsTotal = order.items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <div className="container page-section">
      <div className="page-header no-print">
        <div>
          <h1 className="page-title">Invoice</h1>
          <p className="page-subtitle">Order #{order.orderCode || order._id.slice(-6)} · saved by the seller</p>
        </div>
        <button className="btn btn-dark" onClick={() => window.print()}>
          Print invoice
        </button>
      </div>

      <div className="invoice-sheet">
        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "2px solid var(--border)", paddingBottom: 16, marginBottom: 20 }}>
          <div className="brand">
            <span className="brand-badge">TB</span>
            <span>TradeBridge</span>
            <span className="brand-tag">B2B</span>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontWeight: 800, fontSize: "1.15rem" }}>COMMERCIAL INVOICE</div>
            <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
              Invoice No: {inv.invoiceNumber || "Draft"} · Date:{" "}
              {inv.generatedDate ? new Date(inv.generatedDate).toLocaleDateString() : new Date().toLocaleDateString()}
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--muted)" }}>SELLER</div>
            <div style={{ fontWeight: 700 }}>{order.seller?.companyName || order.seller?.name}</div>
            <div style={{ fontSize: "0.85rem", color: "var(--muted)" }}>{order.seller?.companyAddress}</div>
            <div style={{ fontSize: "0.85rem", color: "var(--muted)" }}>GSTIN: {order.seller?.gstNumber}</div>
          </div>
          <div>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--muted)" }}>BUYER</div>
            <div style={{ fontWeight: 700 }}>{order.buyer?.name}</div>
            <div style={{ fontSize: "0.85rem", color: "var(--muted)" }}>{order.address}</div>
            <div style={{ fontSize: "0.85rem", color: "var(--muted)" }}>Mobile: {order.mobile}</div>
          </div>
        </div>

        <div style={{ background: "var(--surface-alt)", padding: "8px 12px", borderRadius: 8, fontSize: "0.85rem", marginBottom: 16 }}>
          <strong>Incoterm:</strong> {inv.incoterm || "EXW"} &nbsp;|&nbsp; <strong>Named place:</strong>{" "}
          {inv.namedPlace || "-"} &nbsp;|&nbsp; <strong>Order:</strong> #{order.orderCode || order._id.slice(-6)}
        </div>

        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th>Quantity</th>
              <th>Unit Price</th>
              <th style={{ textAlign: "right" }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((i, idx) => (
              <tr key={idx}>
                <td>{i.name}</td>
                <td>{i.quantity}</td>
                <td>₹{i.price.toLocaleString("en-IN")}</td>
                <td style={{ textAlign: "right" }}>₹{(i.price * i.quantity).toLocaleString("en-IN")}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ maxWidth: 320, marginLeft: "auto", marginTop: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", marginBottom: 6 }}>
            <span>Goods total</span>
            <span>₹{goodsTotal.toLocaleString("en-IN")}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", marginBottom: 6 }}>
            <span>Packing & handling</span>
            <span>₹{(inv.packing || 0).toLocaleString("en-IN")}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", marginBottom: 10 }}>
            <span>Other charges</span>
            <span>₹{(inv.other || 0).toLocaleString("en-IN")}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: "1.05rem", borderTop: "2px solid var(--text)", paddingTop: 8 }}>
            <span>Invoice total</span>
            <span>₹{(inv.invoiceTotal || goodsTotal).toLocaleString("en-IN")}</span>
          </div>
        </div>

        <p style={{ fontSize: "0.75rem", color: "var(--muted)", marginTop: 28, borderTop: "1px solid var(--border)", paddingTop: 12 }}>
          Freight and insurance are recorded separately and excluded from the invoice total.
        </p>
      </div>
    </div>
  );
}
