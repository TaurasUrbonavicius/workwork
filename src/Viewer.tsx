import React, { useEffect, useState } from "react";
import "./index.css";

type Product = {
  id: number;
  name: string;
  price: string;
  description: string;
  image: string;
};

export function Viewer() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("products");
      console.debug("Viewer loadProducts raw:", raw);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setProducts(parsed as Product[]);
      }
    } catch (e) {
      // ignore
    }
  }, []);

  if (!products || products.length === 0) {
    return (
      <div style={{ minHeight: 'calc(100vh - 56px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', fontFamily: 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial' }}>
        {/* intentionally empty when no products; navbar shows the title centered */}
      </div>
    );
  }

  return (
    <div style={{ padding: "2rem", fontFamily: 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial' }}>
      <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(5, minmax(0, 1fr))" }}>
        {products.map((p) => (
          <article
            key={p.id}
            style={{ border: "1px solid #e6edf3", padding: "0.5rem", borderRadius: 8, boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}
          >
            <div style={{ height: 160, overflow: "hidden", borderRadius: 6 }}>
              <img src={p.image} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <h2 style={{ margin: "0.5rem 0 0.25rem 0", fontSize: 18 }}>{p.name}</h2>
            <div style={{ color: "#0b61ff", fontWeight: 600 }}>{p.price}</div>
            <p style={{ margin: "0.5rem 0 0 0", color: "#374151", fontSize: 14 }}>{p.description}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

export default Viewer;
