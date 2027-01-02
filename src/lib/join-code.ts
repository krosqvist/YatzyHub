import { randomInt } from "node:crypto";

const CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export const newJoinCode = () =>
  Array.from(
    { length: 6 },
    () => CHARACTERS[randomInt(CHARACTERS.length)],
  ).join("");

export function parseJoinCode(text: string): string | null {
  const code = text.replace(/\s/g, "").toUpperCase();
  return /^[A-Z0-9]{6}$/.test(code) ? code : null;
}
