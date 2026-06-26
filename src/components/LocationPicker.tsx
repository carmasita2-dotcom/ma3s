import { lazy, Suspense, useEffect, useState } from "react";

type Loc = { lat: number; lng: number };

const Inner = lazy(() =>
  import("./LocationPickerInner").then((m) => ({ default: m.LocationPickerInner })),
);

export function LocationPicker(props: {
  value: Loc | null;
  onChange: (l: Loc) => void;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) {
    return <div className="h-72 w-full animate-pulse rounded-xl bg-muted" />;
  }
  return (
    <Suspense fallback={<div className="h-72 w-full animate-pulse rounded-xl bg-muted" />}>
      <Inner {...props} />
    </Suspense>
  );
}
