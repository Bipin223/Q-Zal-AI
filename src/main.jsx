import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./auth";
import { AIProvider } from "./ai";
import App from "./App";
import "./styles.css";
import "./workspace.css";
import "./appearance.css";
import "./study.css";
import "./interactions.css";
import "./settings-hub.css";
import "./lib/fonts";
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <AIProvider>
          <App />
        </AIProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);

import "./source-flow.css";

import "./assistant-rail.css";

import "./glass-controls.css";

import "./compact-scrollbar.css";

import "./local-admin.css";

import "./compact-providers.css";

import "./chat-polish.css";

import "./reader-favorites.css";
