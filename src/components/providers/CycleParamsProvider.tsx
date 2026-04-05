"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { getCycleParams, type CycleParams } from "@/lib/api/cycle";

type CycleParamsState =
  | { status: "loading" }
  | { status: "ready"; params: CycleParams | null }
  | { status: "error"; message: string };

type CycleParamsContextValue = {
  params: CycleParams | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
};

const CycleParamsContext = createContext<CycleParamsContextValue | null>(null);

export function useCycleParams() {
  const ctx = useContext(CycleParamsContext);
  if (!ctx) {
    throw new Error("useCycleParams must be used within CycleParamsProvider");
  }
  return ctx;
}

export function CycleParamsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState<CycleParamsState>({ status: "loading" });

  const fetchParams = useCallback(async () => {
    setState({ status: "loading" });
    const result = await getCycleParams();
    if ("error" in result) {
      setState({
        status: "error",
        message: result.error.message ?? "Something went wrong",
      });
      return;
    }
    setState({ status: "ready", params: result.data });
  }, []);

  useEffect(() => {
    fetchParams();
  }, [fetchParams]);

  // Refetch when tab becomes visible (e.g. user signed in in another tab)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") fetchParams();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [fetchParams]);

  // When we have no params and user is on dashboard, guide to cycle tracking
  const paramsWhenReady =
    state.status === "ready" ? state.params : undefined;
  useEffect(() => {
    if (state.status !== "ready") return;
    if (state.params !== null) return;
    if (pathname?.startsWith("/cycle-tracking")) return;
    router.replace("/cycle-tracking");
    // paramsWhenReady is state.params when status is "ready". We omit state.params to avoid redirect loops.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.status, paramsWhenReady, pathname, router]);

  const value: CycleParamsContextValue = {
    params: state.status === "ready" ? state.params : null,
    loading: state.status === "loading",
    error: state.status === "error" ? state.message : null,
    refetch: fetchParams,
  };

  if (state.status === "loading") {
    return (
      <CycleParamsContext.Provider value={value}>
        <div className="flex flex-1 items-center justify-center p-8">
          <p className="text-neutral-600">Loading your cycle settings…</p>
        </div>
      </CycleParamsContext.Provider>
    );
  }

  if (state.status === "error") {
    return (
      <CycleParamsContext.Provider value={value}>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
          <p className="text-center text-neutral-700">{state.message}</p>
          <button
            type="button"
            onClick={() => fetchParams()}
            className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
          >
            Try again
          </button>
        </div>
      </CycleParamsContext.Provider>
    );
  }

  // No params and not on cycle tracking: redirecting, avoid flashing protected content
  if (state.params === null && !pathname?.startsWith("/cycle-tracking")) {
    return (
      <CycleParamsContext.Provider value={value}>
        <div className="flex flex-1 items-center justify-center p-8">
          <p className="text-neutral-600">Taking you to cycle tracking…</p>
        </div>
      </CycleParamsContext.Provider>
    );
  }

  return (
    <CycleParamsContext.Provider value={value}>
      {children}
    </CycleParamsContext.Provider>
  );
}
