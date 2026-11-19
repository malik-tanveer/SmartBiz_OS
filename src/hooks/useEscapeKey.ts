import { useEffect, useRef } from 'react';

type EscapeHandler = { id: symbol; close: () => void };
const activeEscapeHandlers: EscapeHandler[] = [];
let listenerAttached = false;

const dispatchEscape = (event: KeyboardEvent) => {
  if (event.key !== 'Escape') return;
  const topmost = activeEscapeHandlers[activeEscapeHandlers.length - 1];
  if (!topmost) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  topmost.close();
};

export const useEscapeKey = (active: boolean, onEscape: () => void) => {
  const callbackRef = useRef(onEscape);
  callbackRef.current = onEscape;

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;
    const entry: EscapeHandler = { id: Symbol('escape-handler'), close: () => callbackRef.current() };
    activeEscapeHandlers.push(entry);
    if (!listenerAttached) {
      window.addEventListener('keydown', dispatchEscape, true);
      listenerAttached = true;
    }
    return () => {
      const index = activeEscapeHandlers.findIndex(handler => handler.id === entry.id);
      if (index >= 0) activeEscapeHandlers.splice(index, 1);
      if (!activeEscapeHandlers.length && listenerAttached) {
        window.removeEventListener('keydown', dispatchEscape, true);
        listenerAttached = false;
      }
    };
  }, [active]);
};
