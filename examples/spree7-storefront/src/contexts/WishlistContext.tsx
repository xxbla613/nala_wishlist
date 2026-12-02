"use client";

import { useTranslations } from "next-intl";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { getWishlist, saveWishlistItem } from "@/lib/data/wishlist";
import type { WishlistEntry } from "@/lib/wishlist";

interface WishlistContextValue {
  items: WishlistEntry[];
  loading: boolean;
  error: boolean;
  pending: ReadonlySet<string>;
  refresh: () => Promise<void>;
  toggle: (productId: string, variantId?: string) => Promise<void>;
}
const Context = createContext<WishlistContextValue | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const {
    user,
    loading: authLoading,
    sessionRevision,
    getSessionRevision,
  } = useAuth();
  const t = useTranslations("wishlist");
  const [items, setItems] = useState<WishlistEntry[]>([]);
  const itemsRef = useRef(items);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [pending, setPending] = useState<ReadonlySet<string>>(new Set());
  const pendingRef = useRef(new Set<string>());
  const queue = useRef(Promise.resolve());
  const generation = useRef(0);

  const refresh = useCallback(async () => {
    const request = ++generation.current;
    const revision = getSessionRevision();
    setLoading(true);
    try {
      await queue.current;
      if (revision !== getSessionRevision()) return;
      const result = await getWishlist(!!user);
      if (request !== generation.current || revision !== getSessionRevision())
        return;
      if (result.status === "ready") {
        itemsRef.current = result.items;
        setItems(result.items);
        setError(false);
      } else setError(true);
    } catch {
      if (request === generation.current) setError(true);
    } finally {
      if (request === generation.current) setLoading(false);
    }
  }, [user, getSessionRevision]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: explicit session changes must invalidate account data.
  useEffect(() => {
    if (authLoading) return;
    itemsRef.current = [];
    setItems([]);
    void refresh();
    return () => {
      generation.current += 1;
    };
  }, [authLoading, sessionRevision, refresh]);

  async function toggle(productId: string, variantId?: string) {
    if (loading || pendingRef.current.has(productId)) return;
    const revision = getSessionRevision();
    const saved = !itemsRef.current.some(
      (item) => item.product_id === productId,
    );
    pendingRef.current.add(productId);
    setPending(new Set(pendingRef.current));
    const operation = queue.current
      .then(async () => {
        if (revision !== getSessionRevision()) return;
        const result = await saveWishlistItem(productId, saved, variantId);
        if (revision !== getSessionRevision()) return;
        if (result.status === "ready") {
          itemsRef.current = result.items;
          setItems(result.items);
          setError(false);
          toast.success(t(saved ? "added" : "removed"));
        } else toast.error(t("saveError"));
      })
      .catch(() => {
        if (revision === getSessionRevision()) toast.error(t("saveError"));
      })
      .finally(() => {
        pendingRef.current.delete(productId);
        setPending(new Set(pendingRef.current));
      });
    queue.current = operation;
    await operation;
  }

  return (
    <Context.Provider
      value={{
        items,
        loading: loading || authLoading,
        error,
        pending,
        refresh,
        toggle,
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function useOptionalWishlist() {
  return useContext(Context);
}

export function useWishlist() {
  const value = useOptionalWishlist();
  if (!value)
    throw new Error("useWishlist must be used within WishlistProvider");
  return value;
}
