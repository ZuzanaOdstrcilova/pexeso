import type { ReactNode } from "react";
import { useTranslate } from "@tolgee/react";
import { Dialog } from "./Dialog";

export function SettingsDialog({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const { t } = useTranslate();
  return (
    <Dialog id="settings" aria-labelledby="settingsTitle" closeOnBackdrop onClose={onClose}>
      <div className="bar">
        <h2 id="settingsTitle">{t("ui.game.change")}</h2>
        <button type="button" id="closeSettings" aria-label={t("ui.settings.close")} title={t("ui.settings.close")} onClick={onClose}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" /></svg>
        </button>
      </div>
      {children}
    </Dialog>
  );
}
