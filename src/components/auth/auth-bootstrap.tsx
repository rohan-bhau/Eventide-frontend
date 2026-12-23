"use client";

import type { ReactNode } from "react";
import { useGetMeQuery } from "@/store/api/authApi";

export function AuthBootstrap(): ReactNode {
  useGetMeQuery();
  return null;
}
