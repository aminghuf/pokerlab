export interface Quiz { q: string; options: string[]; answer: number; explain: string }
export interface Lesson { id: string; level: 1 | 2 | 3; title: string; body: string[]; quiz: Quiz[] }

export const LESSONS: Lesson[] = [
  {
    id: 'hand-rankings', level: 1, title: 'Hand rankings',
    body: [
      'From strongest to weakest: straight flush, four of a kind, full house, flush, straight, three of a kind, two pair, one pair, high card.',
      'The best five cards out of your two hole cards and the five board cards make your hand. A flush beats a straight; a full house beats a flush.',
      'The ace plays high or low in a straight: A-2-3-4-5 (the "wheel") is the lowest straight.',
    ],
    quiz: [
      { q: 'Which hand wins?', options: ['A straight', 'A flush', 'Three of a kind'], answer: 1, explain: 'A flush beats a straight and three of a kind.' },
      { q: 'What is the lowest possible straight?', options: ['A-2-3-4-5', '2-3-4-5-6', '10-J-Q-K-A'], answer: 0, explain: 'The ace can play low, so A-2-3-4-5 (the wheel) is the lowest straight.' },
      { q: 'Full house or flush: which is stronger?', options: ['Flush', 'Full house', 'They tie'], answer: 1, explain: 'A full house outranks a flush.' },
    ],
  },
  {
    id: 'position', level: 1, title: 'Position',
    body: [
      'Position is where you sit relative to the dealer button. Acting later means you see what opponents do before you decide.',
      'The button acts last after the flop, which is the best seat. Under the gun (UTG) acts first before the flop and should play the tightest range.',
      'Rule of thumb: the later your position, the more hands you can profitably open.',
    ],
    quiz: [
      { q: 'Which seat acts last after the flop?', options: ['Button', 'Small blind', 'UTG'], answer: 0, explain: 'The button acts last on every postflop street.' },
      { q: 'Which position should open the tightest range?', options: ['Button', 'Cutoff', 'UTG'], answer: 2, explain: 'UTG has the most players left to act behind, so it plays the tightest range.' },
    ],
  },
  {
    id: 'starting-hands', level: 1, title: 'Starting hands & combos',
    body: [
      'There are 169 distinct starting hands, but 1,326 two-card combinations. Hand classes: pairs (AA), suited (AKs), offsuit (AKo).',
      'Combos: a pocket pair has 6 combos, a suited hand 4, an offsuit hand 12. That is why AKo is 3x more likely than AKs.',
      'Suited hands gain roughly 2-3 percentage points of equity over the same offsuit hand through flush potential. Connected cards (like 98s) make straights.',
    ],
    quiz: [
      { q: 'How many combos of AA are there?', options: ['4', '6', '12'], answer: 1, explain: 'There are 4 aces, choose 2 = 6 combos.' },
      { q: 'How many combos of AKs?', options: ['4', '6', '12'], answer: 0, explain: 'One per suit: 4 combos.' },
      { q: 'How many combos of AKo?', options: ['4', '6', '12'], answer: 2, explain: '4 aces × 3 non-matching kings = 12 combos.' },
    ],
  },
  {
    id: 'preflop-basics', level: 1, title: 'Preflop: raise or fold',
    body: [
      'Enter a pot by raising rather than just calling ("limping"). Raising can win the pot immediately and builds the pot when you are strongest.',
      'Raise-first-in (RFI) charts show which hands to open from each position. Use the Range Trainer tab to drill them.',
    ],
    quiz: [
      { q: 'When nobody has entered the pot, the standard play with a hand worth playing is to…', options: ['Limp (just call)', 'Raise', 'Check'], answer: 1, explain: 'Raising first in is the standard approach; limping gives up initiative and fold equity.' },
    ],
  },
  {
    id: 'pot-odds', level: 2, title: 'Pot odds',
    body: [
      'Pot odds tell you the minimum equity you need to call profitably: call ÷ (pot after your call).',
      'Example: the pot is 100 and your opponent bets 50. The pot is now 150, and you must call 50 to win 150. You need 50 ÷ 200 = 25% equity.',
      'If your chance of winning is higher than the price you are asked to pay, calling has positive expected value.',
    ],
    quiz: [
      { q: 'Pot 100, opponent bets 50. What equity do you need to call?', options: ['20%', '25%', '33%'], answer: 1, explain: '50 ÷ (100 + 50 + 50) = 25%.' },
      { q: 'Pot 100, opponent bets 100 (pot-size). Equity needed?', options: ['25%', '33%', '50%'], answer: 1, explain: '100 ÷ (100 + 100 + 100) = 33%.' },
    ],
  },
  {
    id: 'outs-equity', level: 2, title: 'Outs & the rule of 4 and 2',
    body: [
      'An out is a card that improves you to (probably) the best hand. A flush draw has 9 outs, an open-ended straight draw has 8, a gutshot has 4.',
      'Rule of 4 and 2: on the flop, multiply outs by 4 for equity by the river (about). On the turn, multiply by 2 for the river card.',
      'Example: a flush draw on the flop is about 9 × 4 = 36%; on the turn about 9 × 2 = 18%.',
    ],
    quiz: [
      { q: 'How many outs does a flush draw have?', options: ['4', '8', '9'], answer: 2, explain: '13 cards of a suit minus the 4 you can see (2 in hand, 2 on board) = 9.' },
      { q: 'Open-ended straight draw on the flop: roughly what equity by the river (rule of 4)?', options: ['16%', '32%', '45%'], answer: 1, explain: '8 outs × 4 ≈ 32%.' },
      { q: 'Flush draw on the turn: roughly what chance on the river card?', options: ['18%', '36%', '9%'], answer: 0, explain: '9 outs × 2 ≈ 18%.' },
    ],
  },
  {
    id: 'bet-sizing', level: 3, title: 'Bet sizing basics',
    body: [
      'Your bet size sets the price the opponent faces. A pot-sized bet gives 2:1 odds (they need 33%); a half-pot bet gives 3:1 (they need 25%).',
      'Bet bigger when you want to charge draws or you have a polarised range; bet smaller on dry boards or to get called by worse hands.',
    ],
    quiz: [
      { q: 'You bet half the pot. What equity does a caller need?', options: ['20%', '25%', '33%'], answer: 1, explain: 'Bet 50 into 100: the caller pays 50 to win 150 → 50 ÷ 200 = 25%.' },
    ],
  },
];

export const lessonSummaries = () => LESSONS.map(({ id, level, title, quiz }) => ({ id, level, title, questions: quiz.length }));
// Strip answers when sending to client for grading server-side
export const publicLesson = (l: Lesson) => ({
  id: l.id, level: l.level, title: l.title, body: l.body,
  quiz: l.quiz.map(({ q, options }) => ({ q, options })),
});
export const gradeLesson = (l: Lesson, answers: number[]) => {
  const results = l.quiz.map((q, i) => ({ correct: answers[i] === q.answer, explain: q.explain, answer: q.answer }));
  const score = results.filter((r) => r.correct).length / l.quiz.length;
  const stars = score === 1 ? 3 : score >= 0.67 ? 2 : score >= 0.34 ? 1 : 0;
  return { results, score, stars };
};
