import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";

function showFatalError(title, detail) {
  const rootEl = document.getElementById("root");
  if (!rootEl) return;
  rootEl.innerHTML = `
    <div style="padding:24px;min-height:100dvh;background:#090e22;color:#eef2ff;font-family:monospace;box-sizing:border-box;">
      <h2 style="margin:0 0 12px;color:#38bdf8;">${title}</h2>
      <pre style="white-space:pre-wrap;word-break:break-word;color:#fca5a5;margin:0;">${detail}</pre>
    </div>
  `;
}

window.addEventListener("error", (event) => {
  const msg = event?.error?.stack || event?.message || "Unknown window error";
  showFatalError("Script / Load Error", msg);
});

window.addEventListener("unhandledrejection", (event) => {
  const reason = event?.reason?.stack || event?.reason || "Unhandled promise rejection";
  showFatalError("Async Error", String(reason));
});

const rootElement = document.getElementById("root");

if (!rootElement) {
  document.body.innerHTML = "<pre style='padding:24px;color:#fff;background:#090e22;'>Missing #root element</pre>";
} else {
  import("./App")
    .then(({ default: App }) => {
      ReactDOM.createRoot(rootElement).render(
        <React.StrictMode>
          <App />
        </React.StrictMode>
      );
    })
    .catch((err) => {
      showFatalError("App Import Failed", String(err && (err.stack || err)));
    });
}
