import { expect, test } from "vitest";
import { newJoinCode, parseJoinCode } from "./join-code";

test("new codes are valid", () => {
  for (let i = 0; i < 100; i++) {
    const code = newJoinCode();
    expect(parseJoinCode(code)).toBe(code);
  }
});

test.each([
  ["KX4P9T", "KX4P9T"],
  [" kx4 p9t ", "KX4P9T"],
  ["IO01IO", "IO01IO"],
  ["KX4P9", null],
  ["KX4P9T7", null],
  ["KX4-9T", null],
  ["", null],
])("reads %j as %j", (text, expected) => {
  expect(parseJoinCode(text)).toBe(expected);
});
