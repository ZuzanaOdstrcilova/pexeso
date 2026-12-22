/** Ukáže novou verzi hry hned, jak se stáhne. Rozehranou hru nepřeruší: tam počká na další otevření nebo obnovení. */
export function watchUpdates() {
  const worker = navigator.serviceWorker;
  if (!worker) return;
  let updating = !!worker.controller;   // při úplně prvním otevření není co obnovovat
  worker.addEventListener("controllerchange", () => {
    if (updating && !document.getElementById("game")) location.reload();
    updating = true;
  });
  // Hra na ploše telefonu se často jen probudí, místo aby se znovu otevřela.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") void worker.getRegistration().then(r => r?.update()).catch(() => { /* bez internetu */ });
  });
}
