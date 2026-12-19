/** Interactive lessons: a lesson is a sequence of small "cards" (steps). Card strings: "Ah" = ace of hearts; "AhKd" = a 2-card hand. */
export type Item = { label: string; cards?: string[] };
export type Group = { label: string; cards: string[] };

export type Step =
  | { t: 'info'; title: string; text: string; emoji?: string; show?: Group[]; table?: string; potbar?: { pot: number; bet: number }; ladder?: Item[] }
  | { t: 'choice'; q: string; options: string[]; answer: number; explain: string;
      show?: Group[]; groups?: Group[]; board?: string[]; rank?: boolean; table?: string; potbar?: { pot: number; bet: number };
      chart?: { position: string; hand: string } }
  | { t: 'pick'; q: string; items: string[]; answer: string[]; explain: string; show?: Group[]; board?: string[]; small?: boolean }
  | { t: 'order'; q: string; items: Item[]; explain: string }
  | { t: 'slider'; q: string; min: number; max: number; step: number; unit: string; answer: number; tolerance: number; explain: string; potbar?: { pot: number; bet: number } };

export interface Lesson { id: string; level: 1 | 2 | 3; emoji: string; title: string; blurb: string; steps: Step[] }

const AK16 = ['c', 'd', 'h', 's'].flatMap((a) => ['c', 'd', 'h', 's'].map((k) => `A${a}K${k}`));
const suitedAK = AK16.filter((x) => x[1] === x[3]);

export const LESSONS: Lesson[] = [
  {
    id: 'basics', level: 1, emoji: '🃏', title: 'The game in 1 minute', blurb: 'How Texas Hold’em works',
    steps: [
      { t: 'info', emoji: '👋', title: 'Welcome!', text: 'Texas Hold’em is the most popular poker game. Every hand follows the same simple plan. Let’s learn it with cards.' },
      { t: 'info', emoji: '🤫', title: 'Your 2 secret cards', text: 'Each player gets 2 private cards. Only you can see them. These are called your “hole cards”.', show: [{ label: 'Your hole cards', cards: ['Ah', 'Kd'] }] },
      { t: 'info', emoji: '🌍', title: '5 shared cards', text: 'Five cards go in the middle, face up. Everyone can use them. They come out in 3 steps: the flop (3 cards), the turn (1 card) and the river (1 card).',
        show: [{ label: 'Flop', cards: ['Qs', '7c', '2d'] }, { label: 'Turn', cards: ['9h'] }, { label: 'River', cards: ['Jc'] }] },
      { t: 'choice', q: 'What do we call the 4th shared card?', options: ['The flop', 'The turn', 'The river'], answer: 1, explain: 'Flop = first 3 cards, Turn = 4th card, River = 5th and last card.' },
      { t: 'info', emoji: '🏆', title: 'Make the best 5 cards', text: 'You have 7 cards in total (2 yours + 5 shared). Pick the best 5 of them to make your hand. The best hand wins the pot!' },
      { t: 'choice', q: 'How many of YOUR 2 cards must be in your final 5-card hand?', options: ['Both of them', 'At least one', 'Any number: 0, 1 or 2'], answer: 2,
        explain: 'Any number! If the best hand is all 5 shared cards, you just “play the board”.' },
      { t: 'choice', q: 'Who wins this hand? (Tap the winner)', board: ['Ac', '7s', '2d', 'Js', '4h'], rank: true,
        groups: [{ label: 'Player A', cards: ['Ah', 'Ad'] }, { label: 'Player B', cards: ['Kh', 'Kd'] }], options: ['Player A', 'Player B'], answer: 0,
        explain: 'Player A has three aces (their pair + the ace on the board). Player B only has a pair of kings.' },
    ],
  },
  {
    id: 'rankings', level: 1, emoji: '🏅', title: 'Hand rankings', blurb: 'Which hand beats which',
    steps: [
      { t: 'info', emoji: '🪜', title: 'The ladder of hands', text: 'Poker hands have a strict ranking. Here it is, strongest on top. You will see this a LOT, so take your time.',
        ladder: [
          { label: 'Straight flush', cards: ['9h', '8h', '7h', '6h', '5h'] },
          { label: 'Four of a kind', cards: ['9s', '9h', '9d', '9c', '2h'] },
          { label: 'Full house', cards: ['Ks', 'Kh', 'Kd', '4s', '4h'] },
          { label: 'Flush', cards: ['Ah', 'Jh', '8h', '5h', '3h'] },
          { label: 'Straight', cards: ['9c', '8d', '7h', '6s', '5d'] },
          { label: 'Three of a kind', cards: ['Qs', 'Qh', 'Qd', '7c', '2d'] },
          { label: 'Two pair', cards: ['Js', 'Jh', '4s', '4d', '9c'] },
          { label: 'One pair', cards: ['Ts', 'Th', 'Ac', '7d', '3s'] },
          { label: 'High card', cards: ['Ah', 'Jd', '8c', '5s', '3h'] },
        ] },
      { t: 'info', emoji: '💡', title: 'Memory tricks', text: 'Flush = all the same SUIT (like all hearts). Straight = 5 numbers in a row. Full house = 3 of one + 2 of another. The rarer the hand, the stronger it is.' },
      { t: 'order', q: 'Tap these hands from STRONGEST to weakest.', explain: 'Four of a kind > Full house > Flush > Straight.',
        items: [
          { label: 'Four of a kind', cards: ['9s', '9h', '9d', '9c', '2h'] },
          { label: 'Full house', cards: ['Ks', 'Kh', 'Kd', '4s', '4h'] },
          { label: 'Flush', cards: ['Ah', 'Jh', '8h', '5h', '3h'] },
          { label: 'Straight', cards: ['9c', '8d', '7h', '6s', '5d'] },
        ] },
      { t: 'choice', q: 'Which hand wins?', rank: true, options: ['Left: Flush', 'Right: Straight'], answer: 0,
        groups: [{ label: 'Flush', cards: ['Kh', '9h', '7h', '4h', '2h'] }, { label: 'Straight', cards: ['9c', '8d', '7s', '6h', '5d'] }],
        explain: 'A flush beats a straight.' },
      { t: 'choice', q: 'Which hand wins?', rank: true, options: ['Left: Full house', 'Right: Flush'], answer: 0,
        groups: [{ label: 'Full house', cards: ['Jh', 'Jd', 'Js', '4c', '4d'] }, { label: 'Flush', cards: ['Ah', 'Qh', '9h', '6h', '3h'] }],
        explain: 'A full house beats a flush, even a flush with an ace.' },
      { t: 'choice', q: 'The ace is special. Which is the LOWEST possible straight?', options: ['A-2-3-4-5', '2-3-4-5-6', '10-J-Q-K-A'], answer: 0,
        show: [{ label: 'The “wheel”', cards: ['Ac', '2d', '3h', '4s', '5d'] }], explain: 'The ace can be low! A-2-3-4-5 is called the wheel, the weakest straight.' },
      { t: 'choice', q: 'Both players have a pair of queens. Who wins? (The extra card is the “kicker”.)', board: ['Qs', 'Qd', '7c', '3h', '2d'], rank: true,
        groups: [{ label: 'Player A', cards: ['Ah', '5c'] }, { label: 'Player B', cards: ['Kh', '6c'] }], options: ['Player A', 'Player B'], answer: 0,
        explain: 'Same pair, so the highest extra card decides. Ace beats king. That extra card is called the kicker.' },
    ],
  },
  {
    id: 'position', level: 1, emoji: '🪑', title: 'Position', blurb: 'Why where you sit matters',
    steps: [
      { t: 'info', emoji: '🔘', title: 'The dealer button', text: 'A small “button” marks the dealer. It moves one seat to the left after every hand. Your seat relative to the button is your position.', table: 'BTN' },
      { t: 'info', emoji: '⏱️', title: 'Acting last = a superpower', text: 'After the flop, players act in order, starting left of the button. The button acts LAST, so it sees what everyone else does before choosing. More information = better decisions.', table: 'BTN' },
      { t: 'choice', q: 'Which seat acts LAST after the flop?', options: ['UTG', 'Cutoff (CO)', 'Button (BTN)', 'Small blind (SB)'], answer: 2, explain: 'The button always acts last on every round after the flop.' },
      { t: 'info', emoji: '🔫', title: 'UTG = “under the gun”', text: 'Before the flop, the player left of the big blind (UTG) must act first. With everyone still to act behind you, you should play only strong hands from there.', table: 'UTG' },
      { t: 'choice', q: 'Which seat should play the FEWEST hands?', options: ['UTG (first to act)', 'Cutoff', 'Button'], answer: 0, explain: 'The earlier you act, the more players are behind you with a chance to have a strong hand, so you play tighter.' },
      { t: 'choice', q: 'Why is the button the best seat?', options: ['It gets better cards', 'It acts last, so it sees what others do first', 'It never pays blinds'], answer: 1, explain: 'Cards are random. The real advantage is information: you decide last.' },
    ],
  },
  {
    id: 'combos', level: 1, emoji: '🎲', title: 'Starting hands & combos', blurb: 'How many ways to hold a hand',
    steps: [
      { t: 'info', emoji: '🔢', title: 'One hand name, many combos', text: '“Pocket aces” (AA) is one hand name, but there are 6 different ways to hold it, because the 4 aces can pair up 6 ways. Each way is a “combo”.',
        show: [{ label: 'The 6 combos of AA', cards: ['AcAd', 'AcAh', 'AcAs', 'AdAh', 'AdAs', 'AhAs'] }] },
      { t: 'info', emoji: '✏️', title: 'Three kinds of hands', text: 'AA is a pair (6 combos). AKs means ace-king SUITED (same suit). AKo means ace-king OFFSUIT (different suits).' },
      { t: 'pick', q: 'Here are all 16 ways to hold an ace and a king. Tap every SUITED one (both cards the same suit).', items: AK16, answer: suitedAK, small: true,
        explain: 'Only 4 are suited: one for each suit (♣ ♦ ♥ ♠). That is why AKs has 4 combos.' },
      { t: 'choice', q: 'So how many OFFSUIT ace-kings (AKo) are there?', options: ['4', '8', '12'], answer: 2, explain: '16 combos in total, minus 4 suited = 12 offsuit combos.' },
      { t: 'choice', q: 'Which is more likely to be dealt to you: AKs or AKo?', options: ['AKs', 'AKo', 'Equally likely'], answer: 1, explain: 'AKo has 12 combos, AKs only 4. AKo shows up 3× as often.' },
      { t: 'info', emoji: '💧', title: 'Why suited hands are better', text: 'Same ranks, but suited gives you extra chances to make a flush. It is worth roughly 2–3% more winning chances. Connected cards (like 9-8) help make straights.' },
    ],
  },
  {
    id: 'preflop', level: 2, emoji: '🚀', title: 'Preflop: raise or fold', blurb: 'Your first decision every hand',
    steps: [
      { t: 'info', emoji: '✅', title: 'Raise or fold', text: 'If nobody has bet yet, a good player usually does one of two things with their first move: RAISE with a good hand, or FOLD a weak one. Just calling (“limping”) is rarely best.' },
      { t: 'info', emoji: '📈', title: 'Later seat = more hands', text: 'The later your position, the more hands you can raise. UTG raises about 1 in 6 hands. The button raises about 4 in 10.' },
      { t: 'choice', q: 'You are UTG with A♥Q♦. What do you do?', show: [{ label: 'Your hand', cards: ['AhQd'] }], options: ['Raise', 'Fold'], answer: 0, chart: { position: 'UTG', hand: 'AQo' }, explain: 'AQ offsuit is strong enough to raise from any seat.' },
      { t: 'choice', q: 'You are UTG with 5♣5♦. What do you do?', show: [{ label: 'Your hand', cards: ['5c5d'] }], options: ['Raise', 'Fold'], answer: 1, chart: { position: 'UTG', hand: '55' }, explain: 'In our simple chart, small pairs fold from UTG. The same hand is a raise from later seats.' },
      { t: 'choice', q: 'You are on the BUTTON with 7♦2♣. What do you do?', show: [{ label: 'Your hand', cards: ['7d2c'] }], options: ['Raise', 'Fold'], answer: 1, chart: { position: 'BTN', hand: '72o' }, explain: '7-2 offsuit is the worst starting hand. Fold, even on the button.' },
      { t: 'choice', q: 'You are on the BUTTON with K♠9♦. What do you do?', show: [{ label: 'Your hand', cards: ['Ks9d'] }], options: ['Raise', 'Fold'], answer: 0, chart: { position: 'BTN', hand: 'K9o' }, explain: 'On the button you act last, so even K9 offsuit is a profitable raise.' },
      { t: 'info', emoji: '🏋️', title: 'Now practice!', text: 'Open the “Range trainer” tab to drill raise-or-fold in every seat. It remembers the hands you miss.' },
    ],
  },
  {
    id: 'pot-odds', level: 2, emoji: '🧮', title: 'Pot odds', blurb: 'Is calling worth the price?',
    steps: [
      { t: 'info', emoji: '🛒', title: 'Calling has a price', text: 'When someone bets, you pay a price to keep playing. Pot odds compare that price with the prize. If the prize is big enough, calling is smart.' },
      { t: 'info', emoji: '📊', title: 'Example', text: 'The pot has 100. Your opponent bets 50. You must pay 50 to call, and then the pot is 200. You pay 50 to chase 200, so you need to win 50 ÷ 200 = 25% of the time (1 time in 4).', potbar: { pot: 100, bet: 50 } },
      { t: 'slider', q: 'The pot is 100 and the opponent bets 100. What % do you need to win to call?', min: 0, max: 60, step: 1, unit: '%', answer: 33, tolerance: 2, potbar: { pot: 100, bet: 100 },
        explain: 'You pay 100 and the pot will be 300 → 100 ÷ 300 = 33%.' },
      { t: 'slider', q: 'The pot is 150 and the opponent bets 50. What % do you need?', min: 0, max: 60, step: 1, unit: '%', answer: 20, tolerance: 2, potbar: { pot: 150, bet: 50 },
        explain: 'You pay 50 and the pot will be 250 → 50 ÷ 250 = 20%.' },
      { t: 'choice', q: 'You need 25% but you will win about 30% of the time. Call or fold?', options: ['Call', 'Fold'], answer: 0, explain: 'You win more often than the price demands, so over time calling makes money.' },
      { t: 'choice', q: 'You need 25% but you will win only about 15% of the time. Call or fold?', options: ['Call', 'Fold'], answer: 1, explain: 'Winning less often than the price demands loses money over time. Fold (unless later bets could win you a lot more).' },
    ],
  },
  {
    id: 'outs', level: 2, emoji: '🎯', title: 'Outs & drawing', blurb: 'Count the cards that help you',
    steps: [
      { t: 'info', emoji: '🔍', title: 'What is an out?', text: 'You are “drawing” when your hand is not made yet but one more card could make it great. Each card that completes your hand is an OUT. More outs = better chances.' },
      { t: 'pick', q: 'You hold two hearts and the flop has two more hearts. Tap every card that would give you a FLUSH.', show: [{ label: 'Your hand', cards: ['AhKh'] }, { label: 'Flop', cards: ['7h', '2h', '9c'] }],
        items: ['Qh', 'Jh', 'Th', '9h', '8h', '6h', '5h', '4h', '3h', 'Qs', 'Td', '8c'], answer: ['Qh', 'Jh', 'Th', '9h', '8h', '6h', '5h', '4h', '3h'],
        explain: 'A suit has 13 cards. You can see 4 hearts (2 yours + 2 on the flop), so 13 − 4 = 9 hearts are left. A flush draw has 9 outs.' },
      { t: 'pick', q: 'You hold 6-7 and the flop is 8-9-2. Any 5 or 10 makes a straight. Tap all those cards.', show: [{ label: 'Your hand', cards: ['6h7d'] }, { label: 'Flop', cards: ['8c', '9s', '2h'] }],
        items: ['5c', '5d', '5h', '5s', 'Tc', 'Td', 'Th', 'Ts', '3c', 'Kd', 'Qh', 'Js'], answer: ['5c', '5d', '5h', '5s', 'Tc', 'Td', 'Th', 'Ts'],
        explain: 'Four 5s + four 10s = 8 outs. This is an “open-ended straight draw” (open at both ends).' },
      { t: 'info', emoji: '✖️', title: 'Rule of 4 and 2', text: 'A quick trick: on the FLOP multiply your outs by 4 to get your chance (in %) to hit by the river. On the TURN multiply by 2.' },
      { t: 'slider', q: 'Flush draw on the flop: 9 outs × 4. About what % to hit by the river?', min: 0, max: 60, step: 1, unit: '%', answer: 36, tolerance: 2, explain: '9 × 4 = 36%.' },
      { t: 'slider', q: 'Same flush draw, but now on the TURN (one card to come): 9 outs × 2.', min: 0, max: 60, step: 1, unit: '%', answer: 18, tolerance: 2, explain: '9 × 2 = 18%.' },
      { t: 'choice', q: 'Which draw is stronger?', options: ['Flush draw (9 outs)', 'Gutshot straight draw (4 outs)'], answer: 0, explain: 'More outs means more chances. A gutshot needs one exact rank, so it has just 4 outs.' },
    ],
  },
  {
    id: 'bet-sizing', level: 3, emoji: '💰', title: 'Bet sizing', blurb: 'The price you charge opponents',
    steps: [
      { t: 'info', emoji: '🏷️', title: 'Your bet sets their price', text: 'The size of your bet decides how cheap or expensive it is for opponents to call. Small bets make it cheap. Big bets make it expensive.', potbar: { pot: 100, bet: 50 } },
      { t: 'slider', q: 'You bet half the pot (50 into 100). What % does the caller need to win?', min: 0, max: 60, step: 1, unit: '%', answer: 25, tolerance: 2, potbar: { pot: 100, bet: 50 }, explain: '50 ÷ 200 = 25%.' },
      { t: 'slider', q: 'You bet the full pot (100 into 100). What % does the caller need?', min: 0, max: 60, step: 1, unit: '%', answer: 33, tolerance: 2, potbar: { pot: 100, bet: 100 }, explain: '100 ÷ 300 = 33%.' },
      { t: 'choice', q: 'You are drawing to a flush and the opponent bets BIG. What does that do to you?', options: ['Makes calling cheaper', 'Makes calling more expensive', 'Changes nothing'], answer: 1, explain: 'A bigger bet means you need a higher chance of winning to call profitably.' },
      { t: 'choice', q: 'You have a strong hand and fear a flush draw. Which bet makes the draw pay the MOST?', options: ['A tiny bet', 'A big bet'], answer: 1, explain: 'A big bet charges draws a high price, so calling becomes a mistake for them.' },
    ],
  },
];

export const lessonSummaries = () => LESSONS.map(({ id, level, emoji, title, blurb, steps }) => ({ id, level, emoji, title, blurb, steps: steps.length }));

export const starsFor = (mistakes: number) => (mistakes <= 0 ? 3 : mistakes <= 2 ? 2 : 1);
