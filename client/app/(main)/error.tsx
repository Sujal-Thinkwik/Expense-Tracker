"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import ErrorState from "@/common/ErrorState";

/** Errors inside the signed-in app: the sidebar and header stay on screen. */
export default function MainError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorState
      title="Something went wrong"
      message="This page could not be loaded. Try again, or go back to the dashboard."
      onRetry={retry}
      homeHref="/dashboard"
      homeLabel="Go to dashboard"
    />
  );
}
