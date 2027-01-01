export const CATEGORIES = [
  "ones",
  "twos",
  "threes",
  "fours",
  "fives",
  "sixes",
  "onePair",
  "twoPairs",
  "threeOfAKind",
  "fourOfAKind",
  "smallStraight",
  "largeStraight",
  "fullHouse",
  "chance",
  "yatzy",
] as const;

export type Category = (typeof CATEGORIES)[number];
export type Scores = Partial<Record<Category, number>>;

export const UPPER_CATEGORIES = CATEGORIES.slice(0, 6);
export const BONUS_LIMIT = 63;
export const BONUS = 50;

const sum = (numbers: number[]) => numbers.reduce((total, n) => total + n, 0);

export function score(category: Category, dice: number[]): number {
  const count = (value: number) => dice.filter((die) => die === value).length;
  const groups = (times: number) =>
    [6, 5, 4, 3, 2, 1].filter((value) => count(value) >= times);
  const ofAKind = (times: number) => (groups(times)[0] ?? 0) * times;
  const hasAll = (values: number[]) =>
    values.every((value) => dice.includes(value));

  switch (category) {
    case "ones":
      return count(1);
    case "twos":
      return count(2) * 2;
    case "threes":
      return count(3) * 3;
    case "fours":
      return count(4) * 4;
    case "fives":
      return count(5) * 5;
    case "sixes":
      return count(6) * 6;
    case "onePair":
      return ofAKind(2);
    case "twoPairs": {
      const pairs = groups(2);
      return pairs.length === 2 ? sum(pairs) * 2 : 0;
    }
    case "threeOfAKind":
      return ofAKind(3);
    case "fourOfAKind":
      return ofAKind(4);
    case "smallStraight":
      return hasAll([1, 2, 3, 4, 5]) ? 15 : 0;
    case "largeStraight":
      return hasAll([2, 3, 4, 5, 6]) ? 20 : 0;
    case "fullHouse":
      return groups(2).length === 2 && groups(3).length === 1 ? sum(dice) : 0;
    case "chance":
      return sum(dice);
    case "yatzy":
      return groups(5).length === 1 ? 50 : 0;
  }
}

export function totals(scores: Scores) {
  const upper = sum(UPPER_CATEGORIES.map((category) => scores[category] ?? 0));
  const bonus = upper >= BONUS_LIMIT ? BONUS : 0;
  const total = sum(Object.values(scores)) + bonus;
  return { upper, bonus, total };
}
