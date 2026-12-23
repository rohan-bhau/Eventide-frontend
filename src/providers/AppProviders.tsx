"use client";

import { useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { AuthBootstrap } from "@/components/auth/auth-bootstrap";
import { makeStore, type AppStore } from "@/store/store";

export function AppProviders({
  children,
}: Readonly<{
  children: ReactNode;
}>): ReactNode {
  const [store] = useState<AppStore>(() => makeStore());

  return (
    <Provider store={store}>
      <AuthBootstrap />
      {children}
    </Provider>
  );
}
