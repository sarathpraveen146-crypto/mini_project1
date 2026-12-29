import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function ShoppingAssistant() {
  const { user, refreshCartCount } = useAuth();
  const [open, setOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      from: "bot",
      text: 'Hi! I can help you find products. Try "show products under 2000" or "add headset".'
    }
  ]);

  useEffect(() => {
    if (open && products.length === 0) {
      api.get("/products").then((res) => setProducts(res.data)).catch(() => {});
    }
  }, [open]);

  if (!user || user.role !== "BUYER") return null;

  const addToCart = async (product) => {
    if (product.stock <= 0) {
      toast.error(`${product.name} is out of stock`);
      setMessages((m) => [...m, { from: "bot", text: `${product.name} is currently out of stock.` }]);
      return;
    }
    try {
      await api.post("/cart", { productId: product._id, quantity: product.minOrderQuantity });
      await refreshCartCount();
      toast.success(`Added ${product.name} (MOQ ${product.minOrderQuantity}) to cart`);
      setMessages((m) => [
        ...m,
        {
          from: "bot",
          text: `Added ${product.name} to your cart (quantity ${product.minOrderQuantity}, MOQ ${product.minOrderQuantity}).`
        }
      ]);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add to cart");
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const text = input.trim();
    const q = text.toLowerCase();
    setMessages((m) => [...m, { from: "user", text }]);
    setInput("");

    if (q.startsWith("show products") && !q.includes("under")) {
      setMessages((m) => [
        ...m,
        { from: "bot", text: `Showing top ${Math.min(4, products.length)} products:`, items: products.slice(0, 4) }
      ]);
    } else if (q.includes("under")) {
      const match = q.match(/\d+/);
      const limit = match ? Number(match[0]) : 0;
      const filtered = products.filter((p) => p.price <= limit);
      setMessages((m) => [
        ...m,
        {
          from: "bot",
          text:
            filtered.length > 0
              ? `Here are ${filtered.length} products under ₹${limit}:`
              : `No products found under ₹${limit}.`,
          items: filtered.slice(0, 4)
        }
      ]);
    } else if (q.startsWith("add ")) {
      const name = q.replace("add ", "").replace("the ", "").trim();
      const found = products.find((p) => p.name.toLowerCase().includes(name));
      if (!found) {
        setMessages((m) => [...m, { from: "bot", text: `Product "${name}" not found.` }]);
      } else {
        addToCart(found);
      }
    } else {
      const found = products.filter((p) => p.name.toLowerCase().includes(q));
      if (found.length > 0) {
        setMessages((m) => [
          ...m,
          { from: "bot", text: `Found ${found.length} matching products:`, items: found.slice(0, 4) }
        ]);
      } else {
        setMessages((m) => [
          ...m,
          { from: "bot", text: 'Try "show products under 2000" or "add headset".' }
        ]);
      }
    }
  };

  return (
    <div className="assistant-fab no-print">
      {open ? (
        <div className="assistant-panel">
          <div className="assistant-header">
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>TradeBridge Assistant</div>
              <div style={{ fontSize: "0.72rem", color: "#94a3b8" }}>Finds products & adds to cart</div>
            </div>
            <button
              onClick={() => setOpen(false)}
              style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", fontSize: "1.1rem" }}
            >
              ×
            </button>
          </div>

          <div className="assistant-messages">
            {messages.map((m, idx) => (
              <div key={idx} className={`msg-bubble ${m.from === "user" ? "msg-user" : "msg-bot"}`}>
                <div>{m.text}</div>
                {m.items &&
                  m.items.map((p) => (
                    <div
                      key={p._id}
                      style={{
                        marginTop: 8,
                        padding: 8,
                        border: "1px solid var(--border)",
                        borderRadius: 8,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 8
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: "0.78rem" }}>{p.name}</div>
                        <div style={{ fontSize: "0.72rem", color: "var(--muted)" }}>
                          ₹{p.price.toLocaleString("en-IN")} · MOQ {p.minOrderQuantity}
                        </div>
                      </div>
                      <button className="btn btn-primary btn-sm" onClick={() => addToCart(p)}>
                        Add
                      </button>
                    </div>
                  ))}
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="assistant-input">
            <input
              placeholder="Type a message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Send
            </button>
          </form>
        </div>
      ) : (
        <button className="btn btn-dark" onClick={() => setOpen(true)} style={{ borderRadius: 999, padding: "12px 18px" }}>
          TradeBridge Assistant
        </button>
      )}
    </div>
  );
}
