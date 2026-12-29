import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import api from "../api/axios";

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);

  const loadData = async () => {
    try {
      const [uRes, oRes] = await Promise.all([api.get("/admin/users"), api.get("/admin/orders")]);
      setUsers(uRes.data);
      setOrders(oRes.data);
    } catch {
      toast.error("Failed to load admin data");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const approveSeller = async (id) => {
    try {
      await api.put(`/admin/sellers/${id}/approve`);
      toast.success("Seller approved");
      loadData();
    } catch {
      toast.error("Failed to approve seller");
    }
  };

  const rejectSeller = async (id) => {
    try {
      await api.delete(`/admin/sellers/${id}/reject`);
      toast.info("Seller request rejected");
      loadData();
    } catch {
      toast.error("Failed to reject seller");
    }
  };

  const buyers = users.filter((u) => u.role === "BUYER");
  const sellers = users.filter((u) => u.role === "SELLER");
  const activeSellers = sellers.filter((s) => s.approved);
  const pendingSellers = sellers.filter((s) => !s.approved);

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin dashboard</h1>
          <p className="page-subtitle">Platform overview · sellers, buyers and orders</p>
        </div>
        <span className="badge badge-blue">ADMIN</span>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-label">Total Buyers</div>
          <div className="stat-card-value">{buyers.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Total Sellers</div>
          <div className="stat-card-value">{sellers.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Active Sellers</div>
          <div className="stat-card-value" style={{ color: "var(--green)" }}>{activeSellers.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Sellers Awaiting Approval</div>
          <div className="stat-card-value" style={{ color: "var(--amber)" }}>{pendingSellers.length}</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
          <h3>Seller approval requests</h3>
          <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
            Approve to allow the seller to log in and list products
          </span>
        </div>
        {pendingSellers.length === 0 ? (
          <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>No pending seller requests.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>GST Number</th>
                  <th>Requested</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingSellers.map((s) => (
                  <tr key={s._id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{s.companyName || s.name}</div>
                      <div style={{ fontSize: "0.78rem", color: "var(--muted)" }}>{s.email}</div>
                    </td>
                    <td>{s.gstNumber}</td>
                    <td>{new Date(s.createdAt).toLocaleDateString()}</td>
                    <td style={{ display: "flex", gap: 8 }}>
                      <button className="btn btn-primary btn-sm" onClick={() => approveSeller(s._id)}>
                        Approve
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => rejectSeller(s._id)}>
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 14 }}>Recent orders</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Buyer</th>
                <th>Seller</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td>#{o.orderCode || o._id.slice(-6)}</td>
                  <td>{o.buyer?.name}</td>
                  <td>{o.seller?.companyName || o.seller?.name}</td>
                  <td>₹{o.totalAmount.toLocaleString("en-IN")}</td>
                  <td>
                    <span className={`badge ${o.status === "APPROVED" ? "badge-green" : "badge-amber"}`}>
                      {o.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
