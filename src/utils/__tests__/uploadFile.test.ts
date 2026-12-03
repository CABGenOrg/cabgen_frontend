import { Blob as NodeBlob } from "node:buffer";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ensureGzipped, uploadWithProgress } from "../uploadFile";

describe("ensureGzipped", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("returns .gz files unchanged", async () => {
    const file = new File(["abc"], "sample.fastq.gz");
    await expect(ensureGzipped(file)).resolves.toBe(file);
  });

  it("compresses plain files, appends .gz and sets gzip type", async () => {
    // jsdom File has no .stream(); FakeFile captures the constructor args.
    class FakeFile {
      type: string;
      constructor(
        public parts: unknown[],
        public name: string,
        options?: { type?: string },
      ) {
        this.type = options?.type ?? "";
      }
    }
    vi.stubGlobal("File", FakeFile);

    const file = {
      name: "sample.fastq",
      stream: () => new NodeBlob(["content"]).stream(),
    } as unknown as File;

    const result = await ensureGzipped(file);

    expect(result.name).toBe("sample.fastq.gz");
    expect(result.type).toBe("application/gzip");
  });
});

class FakeXHR {
  static last: FakeXHR | null = null;
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  upload: { onprogress: ((event: ProgressEvent) => void) | null } = {
    onprogress: null,
  };
  withCredentials = false;
  status = 0;
  responseText = "";
  open = vi.fn();
  setRequestHeader = vi.fn();
  send = vi.fn(() => {
    FakeXHR.last = this;
  });
}

describe("uploadWithProgress", () => {
  beforeEach(() => {
    FakeXHR.last = null;
    vi.stubGlobal("XMLHttpRequest", FakeXHR);
  });

  afterEach(() => vi.unstubAllGlobals());

  it("sends PUT with credentials and language, resolves with parsed JSON", async () => {
    const promise = uploadWithProgress("/upload", "pt", new FormData(), vi.fn());
    const xhr = FakeXHR.last!;

    expect(xhr.open).toHaveBeenCalledWith("PUT", "/upload", true);
    expect(xhr.withCredentials).toBe(true);
    expect(xhr.setRequestHeader).toHaveBeenCalledWith("Accept-Language", "pt");

    xhr.status = 200;
    xhr.responseText = '{"ok":true}';
    xhr.onload!();

    await expect(promise).resolves.toEqual({ ok: true });
  });

  it("resolves with raw text when body is not JSON", async () => {
    const promise = uploadWithProgress("/upload", "pt", new FormData(), vi.fn());
    const xhr = FakeXHR.last!;

    xhr.status = 201;
    xhr.responseText = "created";
    xhr.onload!();

    await expect(promise).resolves.toBe("created");
  });

  it("reports rounded upload progress", async () => {
    const onProgress = vi.fn();
    const promise = uploadWithProgress(
      "/upload",
      "pt",
      new FormData(),
      onProgress,
    );
    const xhr = FakeXHR.last!;

    xhr.upload.onprogress!({
      lengthComputable: true,
      loaded: 25,
      total: 100,
    } as ProgressEvent);
    expect(onProgress).toHaveBeenCalledWith(25);

    xhr.status = 204;
    xhr.responseText = "";
    xhr.onload!();
    await expect(promise).resolves.toBe("");
  });

  it("rejects with status and body on error response", async () => {
    const promise = uploadWithProgress("/upload", "pt", new FormData(), vi.fn());
    const xhr = FakeXHR.last!;

    xhr.status = 422;
    xhr.responseText = '{"error":"invalid"}';
    xhr.onload!();

    await expect(promise).rejects.toEqual({
      status: 422,
      data: { error: "invalid" },
    });
  });

  it("rejects with FETCH_ERROR on network failure", async () => {
    const promise = uploadWithProgress("/upload", "pt", new FormData(), vi.fn());

    FakeXHR.last!.onerror!();

    await expect(promise).rejects.toEqual({
      status: "FETCH_ERROR",
      data: null,
    });
  });
});
