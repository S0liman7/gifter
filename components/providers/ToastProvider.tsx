"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

type ToastContextValue = { show: (message: string) => void };

const ToastContext = createContext<ToastContextValue>({ show: () => {} });

/** One short status message at a time, dropped in like a gift tag and announced to screen readers. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<{ id: number; text: string } | null>(null);
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((text: string) => {
    if (timer.current) clearTimeout(timer.current);
    setMessage((last) => ({ id: (last?.id ?? 0) + 1, text }));
    setVisible(true);
    timer.current = setTimeout(() => setVisible(false), 3200);
  }, []);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-32 z-50 flex justify-center px-4 sm:bottom-36 lg:bottom-8"
      >
        {message ? (
          <p
            key={message.id}
            className={`toast-tag label-sm bg-ink px-6 py-3 font-semibold text-canvas shadow-float transition-[opacity,transform] duration-200 ${
              visible ? "" : "translate-y-2 opacity-0"
            }`}
          >
            {message.text}
          </p>
        ) : null}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}
