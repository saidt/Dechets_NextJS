"use client";
import { useMemo } from "react";
import { useParams } from "next/navigation";
import { idFromUrl } from "./urlId";

/**
 * useParams() with every value decoded once: /client-dechet/A%2FB gives { id: 'A/B' }.
 * Use idToUrl() to put an id back into an address.
 */
export function useUrlParams<T extends Record<string, string>>(): T {
  const params = useParams<T>();
  return useMemo(() => {
    const decoded: Record<string, string | string[]> = {};
    for (const [key, value] of Object.entries(params ?? {})) {
      decoded[key] = Array.isArray(value) ? value.map(idFromUrl) : idFromUrl(value as string);
    }
    return decoded as T;
  }, [params]);
}
