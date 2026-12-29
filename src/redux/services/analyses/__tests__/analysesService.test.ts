import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { analysesService } from "../analysesService";
import { ANALYSES_ENDPOINTS } from "../analysesEndpoints";

const fetchMock = vi.fn();

// RTK Query calls fetch with a single Request object
const lastRequest = () => fetchMock.mock.calls[0][0] as Request;

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const blobResponse = () => new Response("file-bytes");

// fresh store per test: RTK Query caches by endpoint+args
const makeTestStore = () => makeStore("http://api.test");

const endpoints = analysesService.endpoints;

const analysis = { id: "a1", type: "smt", status: "done", sample_id: "s1" };

describe("analysesService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getAnalyses lists without query string when no filters", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { data: [analysis], total_pages: 3 }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.getAnalyses.initiate({}),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ANALYSES_ENDPOINTS.DEFAULT}`,
    );
    expect(result.data).toEqual({ data: [analysis], total_pages: 3 });
  });

  it("getAnalyses builds the filter query string and defaults total_pages", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { data: [analysis], total_pages: 5 }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.getAnalyses.initiate({
        originCode: "EC",
        type: "smt",
        status: "done",
        page: 2,
      }),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ANALYSES_ENDPOINTS.DEFAULT}?originCode=EC&type=smt&status=done&page=2`,
    );
    expect(result.data?.total_pages).toBe(5);
  });

  it("getAnalyses maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(jsonResponse(400, { error: "bad request" }));

    const result = await makeTestStore().dispatch(
      endpoints.getAnalyses.initiate({}),
    );

    expect(result.error).toBe("bad request");
  });

  it("getAnalysisByID unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: analysis }));

    const result = await makeTestStore().dispatch(
      endpoints.getAnalysisByID.initiate(["a1", "en"]),
    );

    expect(result.data).toEqual(analysis);
    expect(lastRequest().url).toBe(
      `http://api.test${ANALYSES_ENDPOINTS.DEFAULT}/a1`,
    );
  });

  it("getAnalysisZip returns a Blob from the zip endpoint", async () => {
    fetchMock.mockResolvedValue(blobResponse());

    const result = await makeTestStore().dispatch(
      endpoints.getAnalysisZip.initiate("a1"),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ANALYSES_ENDPOINTS.DEFAULT}/a1/download/zip`,
    );
    expect(await (result.data as Blob).text()).toBe("file-bytes");
  });

  it("getAnalysisFastQC returns a Blob from the report endpoint", async () => {
    fetchMock.mockResolvedValue(blobResponse());

    const result = await makeTestStore().dispatch(
      endpoints.getAnalysisFastQC.initiate(["a1", "fastqc1"]),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ANALYSES_ENDPOINTS.DEFAULT}/a1/fastqc1`,
    );
    expect(await (result.data as Blob).text()).toBe("file-bytes");
  });

  it("downloadBatchAnalysisTSVs posts ids and returns a Blob", async () => {
    fetchMock.mockResolvedValue(blobResponse());

    const result = await makeTestStore().dispatch(
      endpoints.downloadBatchAnalysisTSVs.initiate({ ids: ["a1", "a2"] }),
    );

    const req = lastRequest();
    expect(req.url).toBe(
      `http://api.test${ANALYSES_ENDPOINTS.DOWNLOAD_BATCH_TSVS}`,
    );
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual({ ids: ["a1", "a2"] });
    expect(await (result.data as Blob).text()).toBe("file-bytes");
  });

  it("createAnalysis posts the input and returns the message", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "analysis created" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.createAnalysis.initiate({ type: "smt", sample_id: "s1" }),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ANALYSES_ENDPOINTS.DEFAULT}`);
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual({
      type: "smt",
      sample_id: "s1",
    });
    expect(result.data).toBe("analysis created");
  });

  it("createAnalysesBatch posts to the batch endpoint", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "batch created" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.createAnalysesBatch.initiate({
        type: "smt",
        sample_ids: ["s1", "s2"],
      }),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ANALYSES_ENDPOINTS.BATCH}`);
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual({
      type: "smt",
      sample_ids: ["s1", "s2"],
    });
    expect(result.data).toBe("batch created");
  });

  it("deleteAnalysis deletes by id and returns the message", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "analysis deleted" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.deleteAnalysis.initiate("a1"),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ANALYSES_ENDPOINTS.DEFAULT}/a1`);
    expect(req.method).toBe("DELETE");
    expect(result.data).toBe("analysis deleted");
  });
});
