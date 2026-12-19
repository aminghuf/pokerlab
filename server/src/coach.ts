import { equity } from './poker/equity.js';
import { classOf, parseRange } from './poker/ranges.js';
import { parseCards } from './poker/cards.js';
import { POSITIONS, RFI, shouldOpen, type Position } from './poker/charts.js';

export interface CoachRequest {
  question: string;
  hand?: string;        // "AhKd"
  board?: string;       // "Td9c2h"
  position?: string;    // UTG|HJ|CO|BTN|SB
  villainRange?: string; // "77+,AJs+" or "random"
  pot?: number;
  bet?: number;         // amount hero must call
  language?: string;
}

export interface CoachConfig {
  apiKey?: string;
  baseUrl: string;
  model: string;
  fetchImpl?: typeof fetch;
}

export const coachConfigFromEnv = (env = process.env): CoachConfig => ({
  apiKey: env.DEEPSEEK_API_KEY || undefined,
  baseUrl: env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com',
  model: env.DEEPSEEK_MODEL || 'deepseek-flash',
});

/** Facts are computed here, never by the model. */
export function computeFacts(req: CoachRequest): string[] {
  const facts: string[] = [];
  let hero: [number, number] | undefined;
  if (req.hand) {
    const cs = parseCards(req.hand);
    if (cs.length !== 2) throw new Error('hand must be exactly 2 cards');
    hero = [cs[0], cs[1]];
    facts.push(`Hero hand class: ${classOf(cs[0], cs[1])}`);
  }
  const board = req.board ? parseCards(req.board) : [];
  if (board.length) facts.push(`Board: ${req.board}`);
  if (req.position) {
    const pos = req.position.toUpperCase() as Position;
    if (!POSITIONS.includes(pos)) throw new Error(`position must be one of ${POSITIONS.join(', ')}`);
    facts.push(`Position: ${pos}`);
    if (hero && board.length === 0) {
      facts.push(`Simplified RFI chart for ${pos} says: ${shouldOpen(pos, classOf(...hero)) ? 'OPEN (raise)' : 'FOLD'} this hand`);
      facts.push(`${pos} RFI range (approximate): ${RFI[pos]}`);
    }
  }
  if (hero) {
    const range = req.villainRange?.trim() || 'random';
    if (range !== 'random') parseRange(range); // validate
    const e = equity(hero, range, board, 20000);
    facts.push(
      `Hero equity vs ${range}: ${(e.equity * 100).toFixed(1)}% (win ${(e.win * 100).toFixed(1)}%, tie ${(e.tie * 100).toFixed(1)}%)`,
    );
    if (e.heroMadeHand) facts.push(`Hero's current made hand: ${e.heroMadeHand}`);
  }
  if (req.pot !== undefined && req.bet !== undefined) {
    // `pot` already includes the villain's bet.
    const pct = (req.bet / (req.pot + req.bet)) * 100;
    facts.push(`Pot odds (pot ${req.pot} includes villain's bet, call ${req.bet}): need ${pct.toFixed(1)}% equity`);
  }
  return facts;
}

const SYSTEM = `You are a friendly, precise poker coach for a self-hosted learning app.
Rules:
- The FACTS block was computed by the app. Treat it as ground truth and never contradict it or invent other numbers (equities, odds, ranges).
- If something is not in FACTS, say you cannot compute it rather than guessing.
- Explain WHY, in plain language, in under 180 words. Give one actionable takeaway.
- This is for study and review of hands, not live-play assistance.`;

export async function askCoach(req: CoachRequest, cfg: CoachConfig) {
  const facts = computeFacts(req);
  if (!cfg.apiKey) return { configured: false as const, facts, answer: null };
  const f = cfg.fetchImpl ?? fetch;
  const res = await f(`${cfg.baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cfg.apiKey}` },
    body: JSON.stringify({
      model: cfg.model,
      temperature: 0.3,
      max_tokens: 700,
      stream: false,
      messages: [
        { role: 'system', content: SYSTEM + (req.language ? `\nAnswer in: ${req.language}.` : '') },
        { role: 'user', content: `FACTS:\n${facts.map((x) => `- ${x}`).join('\n') || '- (none)'}\n\nQUESTION: ${req.question}` },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Coach API error ${res.status}`);
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return { configured: true as const, facts, answer: data.choices?.[0]?.message?.content ?? '' };
}
