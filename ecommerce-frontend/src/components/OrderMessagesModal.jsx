import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import api from "../api/axios";

export default function OrderMessagesModal({ order, onClose }) {
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState("");

  const loadMessages = async () => {
    try {
      const { data } = await api.get(`/messages/${order._id}`);
      setMessages(data);
    } catch {
      toast.error("Failed to load messages");
    }
  };

  useEffect(() => {
    loadMessages();
  }, [order._id]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    try {
      await api.post("/messages", { orderId: order._id, body });
      setBody("");
      loadMessages();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send message");
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div>
            <h3 style={{ fontSize: "1.05rem" }}>Order Messages</h3>
            <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
              Order #{order.orderCode || order._id.slice(-6)}
            </div>
          </div>
          <button className="btn btn-outline btn-sm" onClick={onClose}>
            Close
          </button>
        </div>

        <div
          style={{
            minHeight: 180,
            maxHeight: 280,
            overflowY: "auto",
            background: "var(--surface-alt)",
            border: "1px solid var(--border)",
            borderRadius: 10,
            padding: 12,
            display: "flex",
            flexDirection: "column",
            gap: 8,
            marginBottom: 12
          }}
        >
          {messages.length === 0 ? (
            <div style={{ color: "var(--muted)", fontSize: "0.85rem", textAlign: "center", marginTop: 40 }}>
              No messages yet. Start the conversation below.
            </div>
          ) : (
            messages.map((m) => (
              <div key={m._id} className="msg-bubble msg-bot" style={{ maxWidth: "100%" }}>
                <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--primary)", marginBottom: 2 }}>
                  {m.sender?.companyName || m.sender?.name} ({m.senderRole})
                </div>
                <div>{m.body}</div>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSend} style={{ display: "flex", gap: 8 }}>
          <input
            className="form-control"
            placeholder="Write a message..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
