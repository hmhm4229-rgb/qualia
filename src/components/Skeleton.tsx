// src/components/Skeleton.tsx
import React from "react";

export default function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`rounded-md bg-white/10 ${className}`} aria-hidden="true" />;
}
