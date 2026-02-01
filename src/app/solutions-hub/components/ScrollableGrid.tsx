"use client";

import { useEffect, useRef } from "react";

interface ScrollableGridProps {
  children: React.ReactNode;
}

export function ScrollableGrid({ children }: ScrollableGridProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Always start at the top
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="p-0"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: "100%",
        height: "100%",
        margin: 0,
        padding: 0,
        overflowX: "hidden",
        overflowY: "auto",
        WebkitOverflowScrolling: "touch",
      }}
    >
      {children}
    </div>
  );
}

