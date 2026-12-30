import type { ComponentProps } from "react";

type InputProps = Omit<ComponentProps<"input">, "className"> & {
  label: string;
};

export function Input({ label, ...props }: InputProps) {
  return (
    <label className='flex flex-col gap-1 text-sm font-medium'>
      {label}
      <input {...props} className='rounded border p-2 text-base font-normal' />
    </label>
  );
}
