/** Pulls the server's error message out of an RTK Query error. */
export const getErrorMessage = (error: unknown, fallback = "Something went wrong") => {
  if (typeof error === "object" && error !== null && "data" in error) {
    const message = (error as { data?: { message?: string } }).data?.message;
    if (message) return message;
  }
  return error instanceof Error ? error.message : fallback;
};
