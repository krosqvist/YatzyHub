"use client";
import type { ComponentProps } from "react";
import { useState } from "react";

export function Button(props: Omit<ComponentProps<"button">, "className">) {
  return (
    <button
      {...props}
      className='cursor-pointer rounded-lg bg-primary px-4 py-2.5 font-medium text-white transition hover:opacity-90 disabled:opacity-50'
    />
  );
}

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type='button'
      onClick={copy}
      className='cursor-pointer text-muted underline'
    >
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}
