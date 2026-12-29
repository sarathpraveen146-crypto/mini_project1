import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = ["All products", "Electronics", "Fashion", "Home & Kitchen", "Office Supplies", "Industrial"];

export default function Marketplace() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "All products");
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [loading, setLoading] = useState(true);
  const { user, refreshCartCount } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/products")
      .then((res) => setProducts(res.data))
      .catch(() => toast.error("Failed to load products"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = products
    .filter((p) => {
      if (selectedCategory !== "All products" && p.category !== selectedCategory) return false;
      if (search) {
        const q = search.toLowerCase();
        const match =
          p.name.toLowerCase().includes(q) ||
          (p.category || "").toLowerCase().includes(q) ||
          (p.specifications || "").toLowerCase().includes(q);
        if (!match) return false;
      }
      if (minPrice && p.price < Number(minPrice)) return false;
      if (maxPrice && p.price > Number(maxPrice)) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "price_asc") return a.price - b.price;
      if (sortBy === "price_desc") return b.price - a.price;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  const handleAddToCart = async (product) => {
    if (!user) {
      toast.info("Please sign in as a buyer to add items to cart");
      navigate("/login");
      return;
    }
    if (user.role !== "BUYER") {
      toast.error("Only buyers can add items to cart");
      return;
    }
    try {
      await api.post("/cart", { productId: product._id, quantity: product.minOrderQuantity });
      await refreshCartCount();
      toast.success(`Added ${product.name} (MOQ ${product.minOrderQuantity}) to cart`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add to cart");
    }
  };

  const getInitials = (name = "TB") =>
    name
      .split(" ")
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase();

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <h1 className="page-title">Marketplace</h1>
          <p className="page-subtitle">{products.length} products from verified sellers</p>
        </div>
        <input
          className="form-control"
          style={{ maxWidth: 280 }}
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="marketplace-layout">
        <aside className="filter-sidebar">
          <div className="filter-title">Categories</div>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`cat-filter-btn ${selectedCategory === cat ? "active" : ""}`}
              onClick={() => setSelectedCategory(cat)}
            >
              <span>{cat}</span>
              <span>
                {cat === "All products"
                  ? products.length
                  : products.filter((p) => p.category === cat).length}
              </span>
            </button>
          ))}

          <div className="filter-title">Price Range (₹)</div>
          <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            <input
              type="number"
              className="form-control"
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
            <input
              type="number"
              className="form-control"
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>

          <div className="filter-title">Sort By</div>
          <select className="form-control" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="newest">Newest first</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </aside>

        <div>
          {loading ? (
            <div className="card">Loading products...</div>
          ) : filtered.length === 0 ? (
            <div className="card">No products match your filters.</div>
          ) : (
            <div className="product-grid">
              {filtered.map((p) => {
                const sellerName = p.seller?.companyName || p.seller?.name || "Verified Seller";
                const outOfStock = p.stock <= 0;
                return (
                  <div key={p._id} className="product-card">
                    <div className="product-thumb">
                      {p.image ? (
                        <img src={`http://localhost:5000${p.image}`} alt={p.name} />
                      ) : (
                        getInitials(sellerName)
                      )}
                    </div>
                    <div className="product-body">
                      <div>
                        <div className="product-meta">
                          <span style={{ color: "var(--muted)", fontWeight: 600 }}>{p.category}</span>
                          <span className={`badge ${outOfStock ? "badge-red" : "badge-green"}`}>
                            {outOfStock ? "Out of stock" : `${p.stock} pcs`}
                          </span>
                        </div>
                        <div className="product-name">{p.name}</div>
                        <div className="product-seller">{sellerName}</div>
                      </div>
                      <div className="product-footer">
                        <div>
                          <div className="price-text">₹ {p.price.toLocaleString("en-IN")}</div>
                          <div className="moq-text">per unit · MOQ {p.minOrderQuantity}</div>
                        </div>
                        <button
                          className="btn btn-primary btn-sm"
                          disabled={outOfStock}
                          onClick={() => handleAddToCart(p)}
                        >
                          Add to cart
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
