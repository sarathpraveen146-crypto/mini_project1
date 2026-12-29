import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function SellerDashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({
    name: "",
    category: "Electronics",
    specifications: "",
    price: "",
    stock: "",
    minOrderQuantity: 1
  });
  const [imageFile, setImageFile] = useState(null);

  const loadData = async () => {
    try {
      const [prodRes, ordRes] = await Promise.all([api.get("/products"), api.get("/order")]);
      const myProducts = prodRes.data.filter((p) => (p.seller?._id || p.seller) === user.id);
      setProducts(myProducts);
      setOrders(ordRes.data);
    } catch {
      toast.error("Failed to load seller dashboard");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append("image", imageFile);
      await api.post("/products", fd);
      toast.success("Product added to marketplace");
      setForm({ name: "", category: "Electronics", specifications: "", price: "", stock: "", minOrderQuantity: 1 });
      setImageFile(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add product");
    }
  };

  const adjustStock = async (product, delta) => {
    const newStock = Math.max(0, product.stock + delta);
    try {
      await api.put(`/products/${product._id}`, { stock: newStock });
      loadData();
    } catch {
      toast.error("Failed to update stock");
    }
  };

  const deleteProduct = async (id) => {
    try {
      await api.delete(`/products/${id}`);
      toast.info("Product deleted");
      loadData();
    } catch {
      toast.error("Failed to delete product");
    }
  };

  const lowStockCount = products.filter((p) => p.stock < p.minOrderQuantity * 2).length;
  const pendingOrdersCount = orders.filter((o) => o.status === "PENDING").length;
  const stockValue = products.reduce((s, p) => s + p.price * p.stock, 0);

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <h1 className="page-title">Seller dashboard</h1>
          <p className="page-subtitle">{user.companyName || user.name} · approved seller</p>
        </div>
        <span className="badge badge-green">ACCOUNT APPROVED</span>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-label">Products</div>
          <div className="stat-card-value">{products.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Low Stock</div>
          <div className="stat-card-value" style={{ color: "var(--amber)" }}>{lowStockCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Pending Orders</div>
          <div className="stat-card-value">{pendingOrdersCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Stock Value</div>
          <div className="stat-card-value">₹{(stockValue / 100000).toFixed(1)}L</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.7fr 1fr", gap: 22, alignItems: "start" }}>
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
            <h3>My products</h3>
            <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>Stock updates immediately</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const isLow = p.stock < p.minOrderQuantity * 2;
                  return (
                    <tr key={p._id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{p.name}</div>
                        <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>
                          {p.category} · MOQ {p.minOrderQuantity}
                        </div>
                      </td>
                      <td>₹{p.price.toLocaleString("en-IN")}</td>
                      <td>
                        <div className="stepper">
                          <button onClick={() => adjustStock(p, -1)}>-</button>
                          <span>{p.stock}</span>
                          <button onClick={() => adjustStock(p, 1)}>+</button>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${isLow ? "badge-red" : "badge-green"}`}>
                          {isLow ? "Low stock" : "In stock"}
                        </span>
                      </td>
                      <td>
                        <button className="btn btn-danger btn-sm" onClick={() => deleteProduct(p._id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <form className="card" onSubmit={handleAddProduct}>
          <h3 style={{ marginBottom: 14 }}>Add new product</h3>
          <div className="form-group">
            <label>Product name</label>
            <input
              className="form-control"
              placeholder="e.g. USB-C Fast Charger 65W"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select
              className="form-control"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              <option>Electronics</option>
              <option>Fashion</option>
              <option>Home & Kitchen</option>
              <option>Office Supplies</option>
              <option>Industrial</option>
            </select>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div className="form-group">
              <label>Price (₹)</label>
              <input
                type="number"
                className="form-control"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Stock</label>
              <input
                type="number"
                className="form-control"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label>Min. order quantity</label>
            <input
              type="number"
              min="1"
              className="form-control"
              value={form.minOrderQuantity}
              onChange={(e) => setForm({ ...form, minOrderQuantity: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Specifications</label>
            <input
              className="form-control"
              placeholder="Technical details"
              value={form.specifications}
              onChange={(e) => setForm({ ...form, specifications: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Product image</label>
            <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
            Add Product
          </button>
        </form>
      </div>
    </div>
  );
}
