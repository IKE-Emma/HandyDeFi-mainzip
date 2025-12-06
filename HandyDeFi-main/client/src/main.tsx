import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Initialize Privy SDK if available
if (typeof window !== 'undefined') {
  const appId = import.meta.env.VITE_PRIVY_APP_ID;
  if (appId && window.Privy) {
    console.log('Privy SDK initialized with app ID:', appId.slice(0, 10) + '...');
  }
}

createRoot(document.getElementById("root")!).render(<App />);
