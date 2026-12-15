"use client";

import { useEffect, useRef } from "react";

/** Lleva el foco al contenido cuando cambia de pantalla (no en la primera carga). */
export function useFocusOnChange<T extends HTMLElement>(key: string | null) {
  const ref = useRef<T>(null);
  const previous = useRef<string | null>(null);
  useEffect(() => {
    if (previous.current && key && previous.current !== key) ref.current?.focus();
    if (key) previous.current = key;
  }, [key]);
  return ref;
}
