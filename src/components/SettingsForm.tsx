import { useSyncExternalStore, type ReactNode } from "react";
import { useTranslate } from "@tolgee/react";
import { withLang, type Config } from "../config";
import { LANGS, LEVELS, topicsFor } from "../content";
import { hasVoice, onVoices, voiceCount } from "../speech";
import { Flag } from "./Flag";
import { Picture } from "./Picture";

type Props = { value: Config; onChange: (next: Config) => void; onSubmit: () => void };

function Pick({ name, checked, onPick, icon, children }: { name: string; checked: boolean; onPick: () => void; icon?: ReactNode; children: ReactNode }) {
  return (
    <label className="pick">
      <input type="radio" name={name} checked={checked} onChange={onPick} />
      {icon && <span className="icon" aria-hidden="true">{icon}</span>}
      <span>{children}</span>
    </label>
  );
}

export function SettingsForm({ value, onChange, onSubmit }: Props) {
  const { t } = useTranslate();
  const voices = useSyncExternalStore(onVoices, voiceCount);   // hlasy se načítají se zpožděním
  const missing = value.sound && voices > 0 ? [value.a, value.b].filter(id => !hasVoice(id)) : [];
  const language = (side: "a" | "b", label: string) => (
    <label className={`lang ${side}`}>
      <span>{label}</span>
      <select value={value[side]} onChange={e => onChange(withLang(value, side, e.target.value))}>
        {LANGS.map(id => <option key={id} value={id}>{t(`ui.language.${id}`)}</option>)}
      </select>
      <i><Flag lang={value[side]} /></i>
    </label>
  );
  return (
    <form id="form" onSubmit={e => { e.preventDefault(); onSubmit(); }}>
      <div className="fields">
        <fieldset aria-label={t("ui.setup.languages")}>
          <div className="langs">
            {language("a", t("ui.setup.known"))}
            {language("b", t("ui.setup.learning"))}
          </div>
        </fieldset>
        <fieldset>
          <legend>{t("ui.setup.level")}</legend>
          <div className="seg">
            {LEVELS.map(level => <Pick key={level} name="level" checked={value.level === level} onPick={() => onChange({ ...value, level })}>{t(`ui.level.${level}`)}</Pick>)}
          </div>
        </fieldset>
        <div className="reading">
          <label className="switch">
            <span>{t("ui.setup.sound")}</span>
            <input type="checkbox" role="switch" checked={value.sound} onChange={e => onChange({ ...value, sound: e.target.checked })} />
          </label>
          {missing.length > 0 && <p role="status">{t("ui.setup.missing_voice", { language: missing.map(id => t(`ui.language.${id}`)).join(", ") })}</p>}
        </div>
        <fieldset aria-label={t("ui.setup.topic")}>
          <div className="tiles">
            {topicsFor(value.a, value.b).map(topic => (
              <Pick key={topic} name="topic" checked={value.topic === topic} onPick={() => onChange({ ...value, topic })} icon={<Picture topic={topic} />}>
                {t(`ui.topic.${topic}`)}
              </Pick>
            ))}
          </div>
        </fieldset>
      </div>
      <button className="primary" type="submit">{t("ui.setup.deal")}</button>
    </form>
  );
}
