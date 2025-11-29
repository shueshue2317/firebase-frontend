"use client";

import { useState, useEffect, type Dispatch, type SetStateAction } from "react";

function useStickyState<T>(defaultValue: T, key: string): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    // We run this as a function to ensure it only runs on the initial render.
    if (typeof window === "undefined") {
      return defaultValue;
    }
    try {
      const stickyValue = window.localStorage.getItem(key);
      if (stickyValue !== null) {
        return JSON.parse(stickyValue);
      }
      return defaultValue;
    } catch (e) {
      console.error(`Error parsing JSON from localStorage key "${key}":`, e);
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`Error setting localStorage key "${key}":`, e);
    }
  }, [key, value]);

  return [value, setValue];
}

export default useStickyState;
