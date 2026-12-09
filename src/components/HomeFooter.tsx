"use client";

import { usePathname } from "next/navigation";

/** Renders its children only on the home page. */
export default function HomeFooter({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return pathname === "/" ? <>{children}</> : null;
}
