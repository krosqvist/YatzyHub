import { isFinished, type Game } from "@/lib/game";
import {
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
  const { players, current, dice } = game;
  const results = players.map(({ scores }) => totals(scores));
  const finished = isFinished(game);
  const highlight = (i: number) =>
    i === current && !finished ? "bg-primary/20" : "";

  const categoryRow = (category: Category) => (
    <tr key={category}>
      <RowName>{NAMES[category]}</RowName>
      {players.map(({ scores }, i) => (
        <td key={i} className={`p-0 text-center ${highlight(i)}`}>
          {i === current && dice.length > 0 && !(category in scores) ? (
            <Suggestion category={category} dice={dice} onChoose={onChoose} />
          ) : (
            <span className='font-bold'>{scores[category]}</span>
          )}
        </td>
      ))}
    </tr>
  );

  const sumRow = (name: string, values: (string | number)[]) => (
    <tr className='bg-background/60 font-bold'>
      <RowName>{name}</RowName>
      {values.map((value, i) => (
        <td key={i} className='text-center'>
          {value}
        </td>
      ))}
    </tr>
  );

  return (
    <table
      aria-label='Scorecard'
      className='w-full table-fixed overflow-hidden rounded-xl bg-surface text-sm shadow-sm md:text-base'
    >
      <thead>
        <tr>
          <td className='w-28 md:w-40' />
          {players.map(({ name }, i) => (
            <th
              key={i}
              scope='col'
              title={name}
              className={`truncate px-1 py-2 ${highlight(i)}`}
            >
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className='divide-y divide-line border-t border-line'>
        {UPPER_CATEGORIES.map(categoryRow)}
        {sumRow(
          `Sum (of ${BONUS_LIMIT})`,
          results.map(({ upper }) => upper),
        )}
        {sumRow(
          "Bonus",
          results.map(({ bonus }) => bonus),
        )}
        {LOWER_CATEGORIES.map(categoryRow)}
        {sumRow(
          "Total",
          results.map(({ total }) => total),
        )}
      </tbody>
    </table>
  );
}

function RowName({ children }: { children: string }) {
  return (
    <th
      scope='row'
      className='px-2 py-2 text-left [font-weight:inherit] md:px-4'
    >
      {children}
    </th>
  );
}

type SuggestionProps = {
  category: Category;
  dice: number[];
  onChoose: (category: Category) => void;
};

// What a free category would give with the current dice. Clicking it locks it in.
function Suggestion({ category, dice, onChoose }: SuggestionProps) {
  const points = score(category, dice);
  const color = points > 0 ? "text-green-400" : "text-red-400";

  return (
    <button
      type='button'
      aria-label={`${NAMES[category]}: ${points} points`}
      onClick={() => onChoose(category)}
      className={`block w-full cursor-pointer py-2 hover:bg-primary/40 ${color}`}
    >
      {points}
    </button>
  );
}
