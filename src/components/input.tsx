import type { ComponentProps } from "react";

type InputProps = Omit<ComponentProps<"input">, "className"> & {
  label: string;
};

export function Input({ label, ...props }: InputProps) {
  return (
    <label className='flex w-full flex-col gap-1 text-sm font-medium'>
      {label}
      <input
        {...props}
        className='w-full rounded-lg border border-line bg-background px-3 py-2 text-base font-normal focus:outline-2 focus:outline-primary'
      />
    </label>
  );
}
