import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openBlob, saveBlob } from "../downloadFile";

const createObjectURL = vi.fn(() => "blob:mock");
const revokeObjectURL = vi.fn();
const anchor = { href: "", download: "", click: vi.fn() };
const createElement = vi.spyOn(document, "createElement").mockReturnValue(
  anchor as unknown as HTMLAnchorElement,
);
const windowOpen = vi.spyOn(window, "open").mockReturnValue(null);

beforeEach(() => {
  Object.assign(URL, { createObjectURL, revokeObjectURL });
  anchor.href = "";
  anchor.download = "";
  anchor.click.mockClear();
  createObjectURL.mockClear();
  revokeObjectURL.mockClear();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("saveBlob", () => {
  it("creates link with object url, clicks it and revokes url", () => {
    const blob = new Blob(["data"]);

    saveBlob(blob, "report.pdf");

    expect(createObjectURL).toHaveBeenCalledWith(blob);
    expect(anchor.href).toBe("blob:mock");
    expect(anchor.download).toBe("report.pdf");
    expect(anchor.click).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:mock");
  });
});

describe("openBlob", () => {
  it("opens url in new window and revokes it after 10s", () => {
    vi.useFakeTimers();

    openBlob(new Blob(["data"]));

    expect(windowOpen).toHaveBeenCalledWith(
      "blob:mock",
      "_blank",
      "noopener,noreferrer",
    );
    expect(revokeObjectURL).not.toHaveBeenCalled();

    vi.advanceTimersByTime(10_000);

    expect(revokeObjectURL).toHaveBeenCalledWith("blob:mock");
  });
});
