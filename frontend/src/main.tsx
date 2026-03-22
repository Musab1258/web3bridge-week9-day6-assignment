import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
// Side-effect import: calls createAppKit() at module level.
// Must be imported before App so AppKit is ready before any hooks run.
import "./config/reown";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
