export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-theme-subtle ${className}`} aria-hidden="true" />;
}
