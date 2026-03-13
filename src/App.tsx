import React, { useState, useEffect } from "react";
import "./index.css";

type Product = {
  id: number;
  name: string;
  price: string;
  description: string;
  image: string;
};

export function App() {
  const [products, setProducts] = useState<Product[]>([]);

  const STORAGE_KEY = "products";

  const [active, setActive] = useState<Product | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState({ name: "", price: "€", description: "", image: "" });

  const normalizePrice = (raw: string) => {
    const v = (raw || "").trim();
    if (!v) return "€0.00";
    const withoutEuro = v.startsWith("€") ? v.slice(1) : v;
    const numeric = withoutEuro.replace(/,/g, "").trim();
    const num = parseFloat(numeric);
    const final = isNaN(num) ? 0 : num;
    return `€${final.toFixed(2)}`;
  };

  // load from localStorage on mount
  const loadFromStorage = () => {
    try {
      if (typeof window === "undefined") return;
      const raw = localStorage.getItem(STORAGE_KEY);
      console.debug("loadProducts raw:", raw);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setProducts(parsed as Product[]);
      } else {
        setProducts([]);
      }
    } catch (e) {
      console.error("Failed to load products from storage:", e);
      setProducts([]);
    }
  };

  useEffect(() => {
    loadFromStorage();
  }, []);

  // sync when storage changes in other contexts or navigation happens
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) loadFromStorage();
    };
    const onPop = () => {
      loadFromStorage();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  // persist to localStorage when products change (safe wrapper)
  useEffect(() => {
    try {
      if (typeof window === "undefined") return;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
      console.debug("saved products ->", products);
    } catch (e) {
      console.error("Failed to save products to storage:", e);
    }
  }, [products]);

  // If the URL contains ?openAdd=1 open the add modal once
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("openAdd") === "1") {
        setForm({ name: "", price: "€", description: "", image: "" });
        setShowAdd(true);
        params.delete("openAdd");
        const newUrl = window.location.pathname + (params.toString() ? `?${params.toString()}` : "");
        window.history.replaceState({}, "", newUrl);
      }
    } catch (e) {
      // ignore
    }
  }, []);

  // listen for global openAdd event dispatched from navbar
  useEffect(() => {
    const handler = () => {
      setForm({ name: "", price: "€", description: "", image: "" });
      setShowAdd(true);
    };
    window.addEventListener("openAdd", handler as EventListener);
    return () => window.removeEventListener("openAdd", handler as EventListener);
  }, []);

  const isFormValid = (f: { name: string; price: string; description: string; image: string }) => {
    const name = f.name.trim();
    const image = f.image.trim();
    const description = f.description.trim();
    const price = f.price.trim();
    if (!name || !image || !description) return false;
    const withoutEuro = price.startsWith("€") ? price.slice(1) : price;
    const numeric = withoutEuro.replace(/,/g, "").trim();
    if (!numeric) return false;
    const num = parseFloat(numeric);
    return !isNaN(num);
  };

  function addProduct(e?: React.FormEvent) {
    e?.preventDefault();
    if (!isFormValid(form)) return;
    const next: Product = {
      id: Date.now(),
      name: form.name || "Untitled",
      price: normalizePrice(form.price),
      description: form.description || "",
      image: form.image || "https://via.placeholder.com/400x300?text=No+image",
    };
    setProducts((p) => {
      const nextList = [next, ...p];
      try {
        if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
        console.debug("addProduct saved", nextList);
      } catch (e) {
        console.error("addProduct storage error", e);
      }
      return nextList;
    });
    setForm({ name: "", price: "€", description: "", image: "" });
    setShowAdd(false);
  }

  function saveEdit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!editing) return;
    if (!isFormValid(form)) return;
    setProducts((list) => {
      const updated = list.map((it) => (it.id === editing.id ? { ...it, name: form.name || it.name, price: normalizePrice(form.price), description: form.description || "", image: form.image || it.image } : it));
      try {
        if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        console.debug("saveEdit saved", updated);
      } catch (e) {
        console.error("saveEdit storage error", e);
      }
      return updated;
    });
    setEditing(null);
    setForm({ name: "", price: "€", description: "", image: "" });
  }

  function removeProduct(id: number) {
    if (!window.confirm("Remove this item?")) return;
    setProducts((list) => {
      const filtered = list.filter((it) => it.id !== id);
      try {
        if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
        console.debug("removeProduct saved", filtered);
      } catch (e) {
        console.error("removeProduct storage error", e);
      }
      return filtered;
    });
    if (active?.id === id) setActive(null);
    if (editing?.id === id) setEditing(null);
  }

  return (
    <div style={{ padding: "2rem", fontFamily: 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial' }}>

      <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(5, minmax(0, 1fr))" }}>
        {products.map((p) => (
          <article
            key={p.id}
            style={{ border: "1px solid #e6edf3", padding: "0.5rem", borderRadius: 8, boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}
          >
            <div style={{ height: 140, overflow: "hidden", borderRadius: 6 }}>
              <img src={p.image} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <h2 style={{ margin: "0.5rem 0 0.25rem 0", fontSize: 18 }}>{p.name}</h2>
            <div style={{ color: "#0b61ff", fontWeight: 600 }}>{p.price}</div>
            <p style={{ margin: "0.5rem 0 0 0", color: "#374151", fontSize: 14 }}>{p.description}</p>
            <div style={{ marginTop: "0.75rem", textAlign: "right" }}>
              <button
                onClick={() => setActive(p)}
                style={{
                  background: "#0b61ff",
                  color: "white",
                  border: "none",
                  padding: "0.5rem 0.75rem",
                  borderRadius: 6,
                  cursor: "pointer",
                }}
              >
                Details
              </button>
              <button
                onClick={() => {
                  setEditing(p);
                  setForm({ name: p.name, price: p.price, description: p.description, image: p.image });
                }}
                style={{
                  marginLeft: 8,
                  background: "transparent",
                  color: "#374151",
                  border: "1px solid #e6edf3",
                  padding: "0.45rem 0.6rem",
                  borderRadius: 6,
                  cursor: "pointer",
                }}
              >
                Edit
              </button>
              <button
                onClick={() => removeProduct(p.id)}
                style={{
                  marginLeft: 8,
                  background: "#ef4444",
                  color: "white",
                  border: "none",
                  padding: "0.45rem 0.6rem",
                  borderRadius: 6,
                  cursor: "pointer",
                }}
              >
                Remove
              </button>
            </div>
          </article>
        ))}
      </div>

      {active && (
        <div
          role="dialog"
          aria-modal="true"
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" }}
          onClick={() => setActive(null)}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ background: "white", padding: "1rem", borderRadius: 10, maxWidth: 720, width: "100%" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ margin: 0 }}>{active.name}</h2>
              <button onClick={() => setActive(null)} style={{ background: "transparent", border: "none", fontSize: 18, cursor: "pointer" }} aria-label="Close">×</button>
            </div>
            <div style={{ display: "flex", gap: "1rem", marginTop: "0.75rem", alignItems: "flex-start" }}>
              <img src={active.image} alt={active.name} style={{ width: 180, height: 120, objectFit: "cover", borderRadius: 6 }} />
              <div style={{ flex: 1 }}>
                <div style={{ color: "#0b61ff", fontWeight: 700, marginBottom: 8 }}>{active.price}</div>
                <div style={{ lineHeight: 1.5 }}>{active.description}</div>
              </div>
            </div>
            <div style={{ marginTop: "1rem", textAlign: "right" }}>
              <button onClick={() => setActive(null)} style={{ padding: "0.5rem 0.75rem", borderRadius: 6, border: "1px solid #d1d5db", background: "white", cursor: "pointer" }}>Close</button>
            </div>
          </div>
        </div>
      )}

      {showAdd && (
        <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" }} onClick={() => setShowAdd(false)}>
          <form onSubmit={addProduct} onClick={(e) => e.stopPropagation()} style={{ background: "white", padding: "1rem", borderRadius: 10, maxWidth: 540, width: "100%" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ margin: 0 }}>Add New Item</h2>
              <button type="button" onClick={() => setShowAdd(false)} style={{ background: "transparent", border: "none", fontSize: 18, cursor: "pointer" }} aria-label="Close">×</button>
            </div>

            <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
              <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Name" style={{ padding: 8, borderRadius: 6, border: "1px solid #e6edf3" }} />
              <input
                value={form.price}
                onFocus={() => setForm((f) => ({ ...f, price: f.price || "€" }))}
                onChange={(e) => {
                  const v = e.target.value;
                  setForm((f) => ({ ...f, price: v.startsWith("€") || v === "" ? v : `€${v}` }));
                }}
                onBlur={() => setForm((f) => ({ ...f, price: normalizePrice(f.price) }))}
                onKeyDown={(e) => {
                  const el = e.currentTarget as HTMLInputElement;
                  const start = el.selectionStart ?? 0;
                  const end = el.selectionEnd ?? 0;
                  if ((e.key === "Backspace" || e.key === "Delete") && start === 0 && end === 0) {
                    e.preventDefault();
                  }
                }}
                onCut={(e) => {
                  const el = e.currentTarget as HTMLInputElement;
                  const start = el.selectionStart ?? 0;
                  if (start === 0) e.preventDefault();
                }}
                placeholder="Price (e.g. 12.00)"
                style={{ padding: 8, borderRadius: 6, border: "1px solid #e6edf3" }}
              />
              <input value={form.image} onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))} placeholder="Image URL" style={{ padding: 8, borderRadius: 6, border: "1px solid #e6edf3" }} />
              <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Description" rows={4} style={{ padding: 8, borderRadius: 6, border: "1px solid #e6edf3" }} />
            </div>

            <div style={{ marginTop: 12, textAlign: "right", display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button type="button" onClick={() => setShowAdd(false)} style={{ padding: "0.5rem 0.75rem", borderRadius: 6, border: "1px solid #d1d5db", background: "white", cursor: "pointer" }}>Cancel</button>
              <button
                type="submit"
                disabled={!isFormValid(form)}
                style={{
                  background: "#0b61ff",
                  color: "white",
                  border: "none",
                  padding: "0.5rem 0.75rem",
                  borderRadius: 6,
                  cursor: isFormValid(form) ? "pointer" : "not-allowed",
                  opacity: isFormValid(form) ? 1 : 0.6,
                }}
              >
                Add Item
              </button>
            </div>
          </form>
        </div>
      )}

      {editing && (
        <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" }} onClick={() => setEditing(null)}>
          <form onSubmit={saveEdit} onClick={(e) => e.stopPropagation()} style={{ background: "white", padding: "1rem", borderRadius: 10, maxWidth: 540, width: "100%" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ margin: 0 }}>Edit Item</h2>
              <button type="button" onClick={() => setEditing(null)} style={{ background: "transparent", border: "none", fontSize: 18, cursor: "pointer" }} aria-label="Close">×</button>
            </div>

            <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
              <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Name" style={{ padding: 8, borderRadius: 6, border: "1px solid #e6edf3" }} />
              <input
                value={form.price}
                onFocus={() => setForm((f) => ({ ...f, price: f.price || "€" }))}
                onChange={(e) => {
                  const v = e.target.value;
                  setForm((f) => ({ ...f, price: v.startsWith("€") || v === "" ? v : `€${v}` }));
                }}
                onBlur={() => setForm((f) => ({ ...f, price: normalizePrice(f.price) }))}
                onKeyDown={(e) => {
                  const el = e.currentTarget as HTMLInputElement;
                  const start = el.selectionStart ?? 0;
                  const end = el.selectionEnd ?? 0;
                  if ((e.key === "Backspace" || e.key === "Delete") && start === 0 && end === 0) {
                    e.preventDefault();
                  }
                }}
                onCut={(e) => {
                  const el = e.currentTarget as HTMLInputElement;
                  const start = el.selectionStart ?? 0;
                  if (start === 0) e.preventDefault();
                }}
                placeholder="Price (e.g. 12.00)"
                style={{ padding: 8, borderRadius: 6, border: "1px solid #e6edf3" }}
              />
              <input value={form.image} onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))} placeholder="Image URL" style={{ padding: 8, borderRadius: 6, border: "1px solid #e6edf3" }} />
              <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Description" rows={4} style={{ padding: 8, borderRadius: 6, border: "1px solid #e6edf3" }} />
            </div>

            <div style={{ marginTop: 12, textAlign: "right", display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button type="button" onClick={() => setEditing(null)} style={{ padding: "0.5rem 0.75rem", borderRadius: 6, border: "1px solid #d1d5db", background: "white", cursor: "pointer" }}>Cancel</button>
              <button
                type="submit"
                disabled={!isFormValid(form)}
                style={{
                  background: "#0b61ff",
                  color: "white",
                  border: "none",
                  padding: "0.5rem 0.75rem",
                  borderRadius: 6,
                  cursor: isFormValid(form) ? "pointer" : "not-allowed",
                  opacity: isFormValid(form) ? 1 : 0.6,
                }}
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
