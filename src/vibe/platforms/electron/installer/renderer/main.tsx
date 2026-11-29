/**
 * Installer renderer entry.
 */

import "./installer.css";

import { getElementById } from "next-vibe/ui/lib/dom";
import { createRoot } from "react-dom/client";

import { App } from "./app";

const container = getElementById("root");
if (container) {
  createRoot(container).render(<App />);
}
