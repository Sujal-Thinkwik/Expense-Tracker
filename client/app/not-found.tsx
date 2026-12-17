import ErrorState from "@/common/ErrorState";

export default function NotFound() {
  return (
    <ErrorState
      title="Page not found"
      message="The page you are looking for does not exist or has been moved."
    />
  );
}
