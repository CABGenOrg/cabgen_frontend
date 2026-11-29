"use client";

import React, { createContext, useContext, useState } from "react";
import { makeStore } from "@/redux/store/store";
import { Provider } from "react-redux";

export interface StoreProviderProps {
  apiUrl: string;
  children: React.ReactNode;
}

const ApiUrlContext = createContext<string>("");

export const useApiUrl = (): string => useContext(ApiUrlContext);

const StoreProvider = ({ apiUrl, children }: StoreProviderProps) => {
  const [store] = useState(() => makeStore(apiUrl));

  return (
    <ApiUrlContext.Provider value={apiUrl}>
      <Provider store={store}>{children}</Provider>
    </ApiUrlContext.Provider>
  );
};

export default StoreProvider;
