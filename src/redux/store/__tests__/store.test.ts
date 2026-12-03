import { describe, expect, it } from "vitest";
import { makeStore } from "../store";
import { apiSlice } from "@/redux/api/apiSlice";

describe("makeStore", () => {
  it("registers the api reducer under its reducerPath", () => {
    const store = makeStore("http://api.test");

    expect(Object.keys(store.getState())).toContain(apiSlice.reducerPath);
  });

  it("injects apiUrl into the thunk extraArgument", async () => {
    const store = makeStore("http://api.test");

    const extra = await store.dispatch(
      (_dispatch: unknown, _getState: unknown, extraArg: unknown) => extraArg,
    );

    expect((extra as { apiUrl: string }).apiUrl).toBe("http://api.test");
  });
});
