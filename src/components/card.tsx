import type { ReactNode } from "react";

export function Card({ children }: { children: ReactNode }) {
  return <div className='rounded-xl bg-surface p-6 shadow-sm'>{children}</div>;
}
