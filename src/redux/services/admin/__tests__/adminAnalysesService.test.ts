import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { makeStore } from "@/redux/store/store";
import { analysesService } from "../adminAnalysesService";
import { ADMIN_ENDPOINTS } from "../adminEndpoints";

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

describe("adminAnalysesService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getAdminAnalyses builds the filter query string", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { data: [analysis], total_pages: 2 }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.getAdminAnalyses.initiate({
        originCode: "EC",
        type: "smt",
        status: "done",
        username: "alice",
        page: 2,
      }),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.ANALYSES}?originCode=EC&type=smt&status=done&username=alice&page=2`,
    );
    expect(result.data).toEqual({ data: [analysis], total_pages: 2 });
  });

  it("getAdminAnalyses lists without query string when no filters", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [analysis] }));

    const result = await makeTestStore().dispatch(
      endpoints.getAdminAnalyses.initiate({}),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.ANALYSES}`,
    );
    expect(result.data?.total_pages).toBe(1);
  });

  it("getAdminAnalyses maps the error body through handleError", async () => {
    fetchMock.mockResolvedValue(jsonResponse(400, { error: "no analyses" }));

    const result = await makeTestStore().dispatch(
      endpoints.getAdminAnalyses.initiate({}),
    );

    expect(result.error).toBe("no analyses");
  });

  it("getUsernames maps raw usernames into select options", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { data: ["alice", "bob"] }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.getUsernames.initiate(),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.USERNAMES}`,
    );
    expect(result.data).toEqual([
      { label: "alice", value: "alice" },
      { label: "bob", value: "bob" },
    ]);
  });

  it("getAdminAnalysisByID unwraps ApiResponse.data", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: analysis }));

    const result = await makeTestStore().dispatch(
      endpoints.getAdminAnalysisByID.initiate(["a1", "en"]),
    );

    expect(result.data).toEqual(analysis);
    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.ANALYSES}/a1`,
    );
  });

  it("getAdminAnalysisZip returns a Blob from the zip endpoint", async () => {
    fetchMock.mockResolvedValue(blobResponse());

    const result = await makeTestStore().dispatch(
      endpoints.getAdminAnalysisZip.initiate("a1"),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.ANALYSES}/a1/download/zip`,
    );
    expect(await (result.data as Blob).text()).toBe("file-bytes");
  });

  it("getAdminAnalysisFastQC returns a Blob from the report endpoint", async () => {
    fetchMock.mockResolvedValue(blobResponse());

    const result = await makeTestStore().dispatch(
      endpoints.getAdminAnalysisFastQC.initiate(["a1", "fastqc1"]),
    );

    expect(lastRequest().url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.ANALYSES}/a1/fastqc1`,
    );
    expect(await (result.data as Blob).text()).toBe("file-bytes");
  });

  it("downloadAdminBatchAnalysisTSVs posts ids and returns a Blob", async () => {
    fetchMock.mockResolvedValue(blobResponse());

    const result = await makeTestStore().dispatch(
      endpoints.downloadAdminBatchAnalysisTSVs.initiate({ ids: ["a1"] }),
    );

    const req = lastRequest();
    expect(req.url).toBe("http://api.test/admin/analyses/download/tsv");
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual({ ids: ["a1"] });
    expect(await (result.data as Blob).text()).toBe("file-bytes");
  });

  it("downloadAdminDashboardTSVs posts an empty body and returns a Blob", async () => {
    fetchMock.mockResolvedValue(blobResponse());

    const result = await makeTestStore().dispatch(
      endpoints.downloadAdminDashboardTSVs.initiate(),
    );

    const req = lastRequest();
    expect(req.url).toBe(
      `http://api.test${ADMIN_ENDPOINTS.ANALYSES_DOWNLOAD_DASHBOARD_TSV}`,
    );
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual({});
    expect(await (result.data as Blob).text()).toBe("file-bytes");
  });

  it("createAdminAnalysis posts the input and returns the message", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "analysis created" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.createAdminAnalysis.initiate({
        type: "smt",
        sample_id: "s1",
        user_id: "u1",
      }),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.ANALYSES}`);
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual({
      type: "smt",
      sample_id: "s1",
      user_id: "u1",
    });
    expect(result.data).toBe("analysis created");
  });

  it("createAdminAnalysesBatch posts to the batch endpoint", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "batch created" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.createAdminAnalysesBatch.initiate({
        type: "smt",
        sample_ids: ["s1"],
        user_id: "u1",
      }),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.ANALYSES_BATCH}`);
    expect(req.method).toBe("POST");
    expect(JSON.parse(await req.clone().text())).toEqual({
      type: "smt",
      sample_ids: ["s1"],
      user_id: "u1",
    });
    expect(result.data).toBe("batch created");
  });

  it("updateAdminAnalysis sends a PUT and returns the message", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "analysis updated" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.updateAdminAnalysis.initiate({
        id: "a1",
        data: { status: "done" },
      }),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.ANALYSES}/a1`);
    expect(req.method).toBe("PUT");
    expect(JSON.parse(await req.clone().text())).toEqual({ status: "done" });
    expect(result.data).toBe("analysis updated");
  });

  it("deleteAdminAnalysis deletes by id and returns the message", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { message: "analysis deleted" }),
    );

    const result = await makeTestStore().dispatch(
      endpoints.deleteAdminAnalysis.initiate("a1"),
    );

    const req = lastRequest();
    expect(req.url).toBe(`http://api.test${ADMIN_ENDPOINTS.ANALYSES}/a1`);
    expect(req.method).toBe("DELETE");
    expect(result.data).toBe("analysis deleted");
  });
});
