/**
 * This file is the entry point for the React app, it sets up the root
 * element and renders the App component to the DOM.
 *
 * It is included in `src/index.html`.
 */

import React, { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { Viewer } from "./Viewer";
import AuthModal from "./AuthModal";

function Root() {
  const [path, setPath] = useState(window.location.pathname + window.location.search);
  const [openAuth, setOpenAuth] = useState(false);

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname + window.location.search);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const navigate = (to: string) => {
    window.history.pushState({}, "", to);
    setPath(to);
  };

  const isViewer = path.startsWith("/viewer");

  return (
    <StrictMode>
      <div>
        <nav style={{ position: "fixed", top: 0, left: 0, right: 0, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.5rem 1rem", borderBottom: "1px solid #e6edf3", background: "white", zIndex: 1000 }}>
          <div style={{ display: "flex", gap: 12 }}>
            <button onClick={() => navigate("/")} style={{ background: "transparent", border: "none", cursor: "pointer", padding: 8 }}>Edit</button>
            <button onClick={() => navigate("/viewer")} style={{ background: "transparent", border: "none", cursor: "pointer", padding: 8 }}>View</button>
          </div>
          <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', fontWeight: 700 }}>{isViewer ? "Catalog View" : "Shop Editor"}</div>
          <div>
            <button onClick={() => setOpenAuth(true)} style={{ marginRight: 8, background: 'transparent', border: '1px solid #e6edf3', padding: '0.4rem 0.6rem', borderRadius: 6, cursor: 'pointer' }}>Account</button>
            {!isViewer && (
              <button
                onClick={() => {
                  navigate("/");
                  // dispatch global event so App can open its add modal without relying on URL params
                  window.dispatchEvent(new CustomEvent("openAdd"));
                }}
                style={{ background: "#0b61ff", color: "white", border: "none", padding: "0.5rem 0.75rem", borderRadius: 6, cursor: "pointer" }}
              >
                + Add Item
              </button>
            )}
          </div>
        </nav>

        <main style={{ paddingTop: 56 }}>
          {isViewer ? <Viewer /> : <App />}
        </main>
        {openAuth && <AuthModal onClose={() => setOpenAuth(false)} />}
      </div>
    </StrictMode>
  );
}

const elem = document.getElementById("root")!;
const root = createRoot(elem);
root.render(<Root />);
