import type { ComponentProps } from "react";

export function Button(props: Omit<ComponentProps<"button">, "className">) {
  return (
    <button
      {...props}
      className='cursor-pointer rounded-lg bg-primary px-4 py-2.5 font-medium text-white transition hover:opacity-90 disabled:opacity-50'
    />
  );
}
