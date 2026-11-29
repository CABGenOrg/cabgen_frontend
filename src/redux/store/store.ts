import { configureStore } from "@reduxjs/toolkit";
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
      }).concat(apiSlice.middleware),
  });

export type AppStore = ReturnType<typeof makeStore>;
