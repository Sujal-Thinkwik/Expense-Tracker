"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import ErrorState from "@/common/ErrorState";

/** Catches errors in any page that has no closer error.tsx. */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorState
      title="Something went wrong"
      message="The page could not be loaded. Try again, or go back to the home page."
      onRetry={retry}
    />
  );
}
