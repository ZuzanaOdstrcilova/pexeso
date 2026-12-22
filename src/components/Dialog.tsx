import { useEffect, useRef, type DialogHTMLAttributes } from "react";

/** Okno nad hrou. Zavře ho i Esc; o zmizení se stará rodič přes onClose. */
export function Dialog({ closeOnBackdrop, ...props }: DialogHTMLAttributes<HTMLDialogElement> & { closeOnBackdrop?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
  }, []);
  return <dialog ref={ref} {...props}
    onClick={closeOnBackdrop ? e => { if (e.target === ref.current) ref.current.close(); } : undefined} />;
}
