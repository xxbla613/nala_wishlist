import { SpreeError } from "@spree/sdk";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { request, getCookie, setCookie, token } = vi.hoisted(() => ({
  request: vi.fn(),
  getCookie: vi.fn(),
  setCookie: vi.fn(),
  token: vi.fn(),
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: getCookie, set: setCookie }),
}));
vi.mock("@/lib/spree", () => ({
  getClient: () => ({ request }),
  getAccessToken: token,
  getLocaleOptions: async () => ({ country: "gh", locale: "en" }),
  withAuthRefresh: async (fn: (options: unknown) => unknown) =>
    fn({ token: "refreshed-session" }),
}));

import {
  createWishlistShare,
  getSharedWishlist,
  getWishlist,
  getWishlistConfig,
  saveWishlistItem,
} from "@/lib/data/wishlist";

beforeEach(() => {
  vi.clearAllMocks();
  token.mockResolvedValue(undefined);
  getCookie.mockReturnValue(undefined);
  request.mockResolvedValue({ data: [] });
});

describe("wishlist server boundary", () => {
  it("reads sharing switches without owner credentials and handles an unavailable config", async () => {
    request.mockResolvedValueOnce({
      data: { share_platforms: { facebook: false, link: true } },
    });
    expect(await getWishlistConfig()).toEqual({
      share_platforms: { facebook: false, link: true },
    });
    expect(request).toHaveBeenCalledWith("GET", "/wishlist/config", {
      country: "gh",
      locale: "en",
    });
    expect(token).not.toHaveBeenCalled();
    expect(setCookie).not.toHaveBeenCalled();
    request.mockRejectedValueOnce(new Error("offline"));
    expect(await getWishlistConfig()).toBeNull();
  });
  it("creates a whole-list link with the owner identity, after merging on login", async () => {
    token.mockResolvedValue("session");
    getCookie.mockReturnValue({ value: "a".repeat(64) });
    request.mockResolvedValue({ data: { token: "s".repeat(32) } });
    expect(await createWishlistShare()).toEqual({
      status: "ready",
      token: "s".repeat(32),
    });
    expect(request.mock.calls.map(([method, path]) => [method, path])).toEqual([
      ["POST", "/wishlist/items/merge"],
      ["POST", "/wishlist/shares"],
    ]);
    expect(request.mock.calls[1][2]).toMatchObject({
      token: "refreshed-session",
      headers: { "X-Spree-Wishlist-Token": "a".repeat(64) },
    });
    expect(setCookie).not.toHaveBeenCalled();
  });

  it("reads shared lists without forwarding the viewer's session or visitor credential", async () => {
    token.mockResolvedValue("private-session");
    getCookie.mockReturnValue({ value: "a".repeat(64) });
    expect(await getSharedWishlist("s".repeat(32))).toEqual({
      status: "ready",
      items: [],
    });
    expect(request).toHaveBeenCalledWith(
      "GET",
      `/wishlist/shares/${"s".repeat(32)}`,
      {
        country: "gh",
        locale: "en",
      },
    );
    expect(token).not.toHaveBeenCalled();
    expect(getCookie).not.toHaveBeenCalled();
    expect(setCookie).not.toHaveBeenCalled();
  });

  it("rejects malformed links, distinguishes missing shares, and handles creation failures", async () => {
    expect(await getSharedWishlist("../items")).toEqual({
      status: "error",
      error: "invalid",
    });
    expect(request).not.toHaveBeenCalled();
    request.mockRejectedValue(
      new SpreeError({ error: { code: "not_found", message: "Missing" } }, 404),
    );
    expect(await getSharedWishlist("s".repeat(32))).toEqual({
      status: "error",
      error: "not_found",
    });
    expect(await createWishlistShare()).toEqual({ status: "error" });
    request.mockResolvedValue({ data: { token: "invalid" } });
    expect(await createWishlistShare()).toEqual({ status: "error" });
  });

  it("reads an empty guest list without creating tracking cookies", async () => {
    expect(await getWishlist()).toEqual({ status: "ready", items: [] });
    expect(setCookie).not.toHaveBeenCalled();
    expect(request).toHaveBeenCalledWith("GET", "/wishlist/items", {
      country: "gh",
      locale: "en",
    });
  });
  it("generates an opaque HttpOnly visitor cookie and forwards it only to the API", async () => {
    await saveWishlistItem("prod_one", true);
    const [name, visitor, options] = setCookie.mock.calls[0];
    expect(name).toBe("_spree_wishlist_visitor");
    expect(visitor).toMatch(/^[a-f0-9]{64}$/);
    expect(options).toMatchObject({
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 15552000,
    });
    expect(request).toHaveBeenNthCalledWith(
      1,
      "PATCH",
      "/wishlist/items/prod_one",
      expect.objectContaining({
        headers: { "X-Spree-Wishlist-Token": visitor },
      }),
    );
  });
  it("merges before reading an authenticated list and uses refreshed credentials", async () => {
    token.mockResolvedValue("session");
    getCookie.mockReturnValue({ value: "a".repeat(64) });
    await getWishlist(true);
    expect(request.mock.calls.map(([method, path]) => [method, path])).toEqual([
      ["POST", "/wishlist/items/merge"],
      ["GET", "/wishlist/items"],
    ]);
    expect(request.mock.calls[0][2]).toMatchObject({
      token: "refreshed-session",
      country: "gh",
      headers: { "X-Spree-Wishlist-Token": "a".repeat(64) },
    });
  });
  it("does not merge a guest or delete with an invalid product identifier", async () => {
    await getWishlist(true);
    expect(request).toHaveBeenCalledTimes(1);
    request.mockClear();
    expect(await saveWishlistItem("../customers", false)).toEqual({
      status: "error",
      error: "invalid",
    });
    expect(await getWishlist("true" as never)).toEqual({
      status: "error",
      error: "invalid",
    });
    expect(request).not.toHaveBeenCalled();
  });
  it("removes using the visitor identity and surfaces API failures", async () => {
    getCookie.mockReturnValue({ value: "b".repeat(64) });
    await saveWishlistItem("prod_one", false);
    expect(request.mock.calls[0].slice(0, 2)).toEqual([
      "DELETE",
      "/wishlist/items/prod_one",
    ]);
    request.mockRejectedValue(
      new SpreeError(
        { error: { code: "unauthorized", message: "Expired" } },
        401,
      ),
    );
    expect(await getWishlist()).toEqual({
      status: "error",
      error: "login_required",
    });
    request.mockRejectedValue(new Error("offline"));
    expect(await getWishlist()).toEqual({
      status: "error",
      error: "unavailable",
    });
  });
});
