/** A short result or problem, read out by screen readers. */
export function Message({ children }: { children: string | null }) {
  if (!children) return null;
  return (
    <p role="alert" className="pb-4 text-center text-sm text-ink">
      {children}
    </p>
  );
}
