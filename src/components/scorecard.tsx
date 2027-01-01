import type { Game } from "@/lib/game";
import {
  BONUS,
  BONUS_LIMIT,
  CATEGORIES,
  score,
  totals,
  UPPER_CATEGORIES,
  type Category,
} from "@/lib/yatzy";

const NAMES: Record<Category, string> = {
  ones: "Ones",
  twos: "Twos",
  threes: "Threes",
  fours: "Fours",
  fives: "Fives",
  sixes: "Sixes",
  onePair: "One pair",
  twoPairs: "Two pairs",
  threeOfAKind: "Three of a kind",
  fourOfAKind: "Four of a kind",
  smallStraight: "Small straight",
  largeStraight: "Large straight",
  fullHouse: "Full house",
  chance: "Chance",
  yatzy: "Yatzy",
};

const LOWER_CATEGORIES = CATEGORIES.slice(UPPER_CATEGORIES.length);

type ScorecardProps = { game: Game; onChoose: (category: Category) => void };

export function Scorecard({ game, onChoose }: ScorecardProps) {
  const { upper, bonus, total } = totals(game.scores);
  const hasRolled = game.dice.length > 0;

  const row = (category: Category) => {
    const saved = game.scores[category];
    if (saved !== undefined)
      return <Line key={category} name={NAMES[category]} value={saved} />;
    const points = hasRolled ? score(category, game.dice) : 0;
    const color = points > 0 ? "text-green-400" : "text-red-400";

    return (
      <button
        key={category}
        type='button'
        disabled={!hasRolled}
        onClick={() => onChoose(category)}
        className='flex w-full justify-between px-4 py-1.5 text-left enabled:cursor-pointer enabled:hover:bg-background'
      >
        <span>{NAMES[category]}</span>
        {hasRolled && <span className={color}>{points}</span>}
      </button>
    );
  };

  return (
    <section
      aria-label='Scorecard'
      className='divide-y divide-line overflow-hidden rounded-xl bg-surface shadow-sm'
    >
      {UPPER_CATEGORIES.map(row)}
      <Line
        name={`Bonus (${upper} / ${BONUS_LIMIT} for ${BONUS} points)`}
        value={bonus}
      />
      {LOWER_CATEGORIES.map(row)}
      <Line name='Total' value={total} />
    </section>
  );
}

function Line({ name, value }: { name: string; value: number }) {
  return (
    <div className='flex justify-between bg-background/60 px-4 py-2 font-bold'>
      <span>{name}</span>
      <span>{value}</span>
    </div>
  );
}
