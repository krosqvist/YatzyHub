import type { ComponentProps } from "react";

export function Button(props: Omit<ComponentProps<"button">, "className">) {
  return (
    <button
      {...props}
      className='rounded bg-primary p-2 text-white hover:opacity-90 disabled:opacity-50'
    />
  );
}
