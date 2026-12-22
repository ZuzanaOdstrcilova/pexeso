import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { TolgeeProvider } from "@tolgee/react";
import { App } from "./App";
import { loadConfig } from "./config";
import { createTolgee } from "./tolgee";
import { watchUpdates } from "./update";
import "./style.css";

watchUpdates();
const config = loadConfig();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <TolgeeProvider tolgee={createTolgee(config.a)} fallback={null}>
      <App initial={config} />
    </TolgeeProvider>
  </StrictMode>,
);
