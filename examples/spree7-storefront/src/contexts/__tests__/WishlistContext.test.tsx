import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { WishlistEntry, WishlistResult } from "@/lib/wishlist";

const mocks = vi.hoisted(() => ({
  user: null as { id: string } | null,
  revision: 0,
  getRevision: () => mocks.revision,
  getWishlist: vi.fn(),
  save: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
}));
vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    user: mocks.user,
    loading: false,
    sessionRevision: mocks.revision,
    getSessionRevision: mocks.getRevision,
  }),
}));
vi.mock("@/lib/data/wishlist", () => ({
  getWishlist: mocks.getWishlist,
  saveWishlistItem: mocks.save,
}));
vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("sonner", () => ({
  toast: { success: mocks.success, error: mocks.error },
}));

import { useWishlist, WishlistProvider } from "@/contexts/WishlistContext";

const item = {
  product_id: "prod_one",
  variant_id: "variant_one",
  product: { id: "prod_one" },
} as WishlistEntry;
function wrapper({ children }: { children: ReactNode }) {
  return <WishlistProvider>{children}</WishlistProvider>;
}
function deferred() {
  let resolve!: (result: WishlistResult) => void;
  const promise = new Promise<WishlistResult>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}
beforeEach(() => {
  vi.clearAllMocks();
  mocks.user = null;
  mocks.revision = 0;
  mocks.getWishlist.mockResolvedValue({ status: "ready", items: [] });
  mocks.save.mockResolvedValue({ status: "ready", items: [item] });
});
describe("shared wishlist state", () => {
  it("loads guests then merges after sign in", async () => {
    const { result, rerender } = renderHook(() => useWishlist(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(mocks.getWishlist).toHaveBeenCalledWith(false);
    mocks.getWishlist.mockResolvedValue({ status: "ready", items: [item] });
    mocks.user = { id: "customer_one" };
    mocks.revision++;
    rerender();
    await waitFor(() => expect(result.current.items).toEqual([item]));
    expect(mocks.getWishlist).toHaveBeenLastCalledWith(true);
  });
  it("deduplicates pending clicks and shares the saved state", async () => {
    const update = deferred();
    mocks.save.mockReturnValue(update.promise);
    const { result } = renderHook(() => useWishlist(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));
    act(() => {
      void result.current.toggle("prod_one");
      void result.current.toggle("prod_one");
    });
    await waitFor(() => expect(mocks.save).toHaveBeenCalledTimes(1));
    expect(result.current.pending.has("prod_one")).toBe(true);
    await act(async () => update.resolve({ status: "ready", items: [item] }));
    expect(result.current.items).toEqual([item]);
    mocks.save.mockResolvedValue({ status: "ready", items: [] });
    await act(async () => result.current.toggle("prod_one"));
    expect(mocks.save).toHaveBeenLastCalledWith("prod_one", false, undefined);
    expect(result.current.items).toEqual([]);
  });
  it("ignores a late save from a previous account session", async () => {
    const update = deferred();
    mocks.save.mockReturnValue(update.promise);
    const { result, rerender } = renderHook(() => useWishlist(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));
    act(() => {
      void result.current.toggle("prod_one");
    });
    await waitFor(() => expect(mocks.save).toHaveBeenCalledOnce());
    mocks.user = { id: "customer_other" };
    mocks.revision++;
    rerender();
    await act(async () => update.resolve({ status: "ready", items: [item] }));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.items).toEqual([]);
    expect(mocks.success).not.toHaveBeenCalled();
  });
  it("retains items when a mutation fails", async () => {
    mocks.getWishlist.mockResolvedValue({ status: "ready", items: [item] });
    mocks.save.mockResolvedValue({ status: "error", error: "unavailable" });
    const { result } = renderHook(() => useWishlist(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));
    await act(async () => result.current.toggle("prod_one"));
    expect(result.current.items).toEqual([item]);
    expect(result.current.pending.size).toBe(0);
    expect(mocks.error).toHaveBeenCalledWith("saveError");
  });
});
