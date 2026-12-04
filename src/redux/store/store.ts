import { configureStore, isPlain } from "@reduxjs/toolkit";
import { apiSlice, type StoreExtra } from "../api/apiSlice";

export const makeStore = (apiUrl: string) =>
  configureStore({
    reducer: {
      [apiSlice.reducerPath]: apiSlice.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: {
          extraArgument: { apiUrl } satisfies StoreExtra,
        },
        serializableCheck: {
          isSerializable: (value: unknown) =>
            (typeof Blob !== "undefined" && value instanceof Blob) ||
            Object.prototype.toString.call(value) === "[object Blob]" ||
            isPlain(value),
        },
      }).concat(apiSlice.middleware),
  });

export type AppStore = ReturnType<typeof makeStore>;
