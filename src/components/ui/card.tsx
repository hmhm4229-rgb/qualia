import { HTMLAttributes } from "react";

export function Card({ className = "", ...p }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`q-card ${className}`} {...p} />;
}

export function CardInner({ className = "", ...p }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`q-card-inner ${className}`} {...p} />;
}
