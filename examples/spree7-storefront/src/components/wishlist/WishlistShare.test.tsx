import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WishlistShare } from "./WishlistShare";

const { createShare, writeText, wishlist } = vi.hoisted(() => ({
  createShare: vi.fn(),
  writeText: vi.fn(),
  wishlist: {
    items: [{ product_id: "prod_one" }, { product_id: "prod_two" }],
    loading: false,
    pending: new Set<string>(),
  },
}));
vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, values?: { platform: string }) =>
    values?.platform ?? key,
}));
vi.mock("@/contexts/WishlistContext", () => ({ useWishlist: () => wishlist }));
vi.mock("@/lib/data/wishlist", () => ({ createWishlistShare: createShare }));
const enabled = { facebook: true, link: true };
const token = "s".repeat(32);
const url = `${window.location.origin}/gh/en/wishlist/share/${token}`;
let close: ReturnType<typeof vi.fn>;
let replace: ReturnType<typeof vi.fn>;

beforeEach(() => {
  createShare.mockReset().mockResolvedValue({ status: "ready", token });
  writeText.mockReset().mockResolvedValue(undefined);
  close = vi.fn();
  replace = vi.fn();
  vi.spyOn(window, "open").mockReturnValue({
    close,
    opener: null,
    location: { replace },
  } as unknown as Window);
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
  Object.defineProperty(document, "execCommand", {
    configurable: true,
    value: vi.fn().mockReturnValue(false),
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Wishlist inline sharing", () => {
  it("only renders enabled icons and hides the entire section when all are off", () => {
    const { rerender } = render(
      <WishlistShare basePath="/gh/en" enabledPlatforms={enabled} />,
    );
    expect(screen.getAllByRole("button")).toHaveLength(2);
    expect(
      screen.getByRole("button", { name: "Facebook" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "X" })).not.toBeInTheDocument();
    expect(createShare).not.toHaveBeenCalled();
    rerender(
      <WishlistShare
        basePath="/gh/en"
        enabledPlatforms={{ facebook: false, link: false }}
      />,
    );
    expect(
      screen.queryByRole("heading", { name: "share" }),
    ).not.toBeInTheDocument();
  });
  it("creates one whole-list URL and reuses it for copy and social links", async () => {
    render(<WishlistShare basePath="/gh/en" enabledPlatforms={enabled} />);
    fireEvent.click(screen.getByRole("button", { name: "copyLink" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(url));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "copied" })).toBeEnabled(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Facebook" }));
    await waitFor(() => expect(replace).toHaveBeenCalled());
    expect(new URL(replace.mock.calls[0][0]).searchParams.get("u")).toBe(url);
    expect(createShare).toHaveBeenCalledTimes(1);
  });
  it("closes an empty popup on failure and allows retry", async () => {
    createShare.mockResolvedValueOnce({ status: "error" });
    render(<WishlistShare basePath="/gh/en" enabledPlatforms={enabled} />);
    fireEvent.click(screen.getByRole("button", { name: "Facebook" }));
    await screen.findByRole("alert");
    expect(close).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Facebook" }));
    await waitFor(() => expect(replace).toHaveBeenCalled());
    expect(createShare).toHaveBeenCalledTimes(2);
  });
  it("shows the same read-only URL for manual copy when clipboard methods fail", async () => {
    writeText.mockRejectedValue(new Error("denied"));
    render(<WishlistShare basePath="/gh/en" enabledPlatforms={enabled} />);
    fireEvent.click(screen.getByRole("button", { name: "copyLink" }));
    expect(
      await screen.findByRole("textbox", { name: "shareUrl" }),
    ).toHaveValue(url);
    expect(screen.getByRole("textbox")).toHaveAttribute("readonly");
    expect(document.execCommand).toHaveBeenCalledWith("copy");
  });
  it("ignores a delayed share after unmount and closes its pending popup", async () => {
    let resolve!: (value: unknown) => void;
    createShare.mockReturnValue(
      new Promise((done) => {
        resolve = done;
      }),
    );
    const { unmount } = render(
      <WishlistShare basePath="/gh/en" enabledPlatforms={enabled} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Facebook" }));
    unmount();
    resolve({ status: "ready", token });
    await waitFor(() => expect(close).toHaveBeenCalled());
    expect(replace).not.toHaveBeenCalled();
  });
});
