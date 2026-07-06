"use client";

import { useEffect } from "react";

export function Toast({
  open,
  message,
  tone = "success",
  onClose
}: {
  open: boolean;
  message: string;
  tone?: "success" | "error";
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) {
      return;
    }

    const timer = window.setTimeout(() => {
      onClose();
    }, 3000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const styles =
    tone === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : "border-rose-200 bg-rose-50 text-rose-800";

  return (
    <div className="fixed right-6 top-6 z-[10000] w-full max-w-sm">
      <div className={`rounded-2xl border px-4 py-3 shadow-lg ${styles}`} role="status" aria-live="polite">
        <div className="flex items-start justify-between gap-3">
          <div className="text-sm font-medium">{message}</div>
          <button type="button" onClick={onClose} className="text-sm font-semibold opacity-70 transition hover:opacity-100">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
