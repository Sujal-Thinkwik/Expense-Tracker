"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * Next.js keeps pages you navigate away from mounted but hidden (React
 * <Activity>). Mantine's AppShell writes its sizes (header height, navbar
 * width, padding) as CSS variables on :root, so a hidden layout's AppShell
 * keeps overriding the visible one — e.g. the home page's layout breaking
 * the dashboard sidebar until a refresh.
 *
 * This wrapper disables every <style> tag inside it while it is hidden and
 * re-enables them when it is shown again, as recommended in
 * node_modules/next/dist/docs/01-app/02-guides/preserving-ui-state.md.
 */
const ActivityStyleGuard: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const styles = ref.current?.querySelectorAll("style") ?? [];
    styles.forEach((style) => style.removeAttribute("media"));

    // Runs synchronously when Activity hides this tree (and on unmount).
    return () => {
      styles.forEach((style) => {
        style.media = "not all";
      });
    };
  });

  return (
    <div ref={ref} style={{ display: "contents" }}>
      {children}
    </div>
  );
};

export default ActivityStyleGuard;
