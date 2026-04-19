import Anthropic from '@anthropic-ai/sdk';
import { DRIVE_LABELS, TALENT_LABELS, VALUE_LABELS, PROBLEM_LABELS, topN } from './scoring';
import { ScoredArchetype } from './archetypes';
import { Q } from './questions';


export function buildProfilePayload(answers: Record<string, unknown>, scores: { drives: Record<string, number>; talents: Record<string, number>; values: Record<string, number>; problems: Record<string, number> }, archetypes: ScoredArchetype[]) {
  const topDrivesP = topN(scores.drives, 5).map(([k, v]: [string, number]) => `${DRIVE_LABELS[k]} (${v.toFixed(1)})`);
  const topTalentsP = topN(scores.talents, 5).map(([k, v]: [string, number]) => `${TALENT_LABELS[k]} (${v.toFixed(1)})`);
  const topValuesP = topN(scores.values, 5).filter(([, v]: [string, number]) => v > 0).map(([k]: [string, number]) => VALUE_LABELS[k]);
  const topProblemsP = topN(scores.problems, 5).filter(([, v]: [string, number]) => v > 0).map(([k]: [string, number]) => PROBLEM_LABELS[k]);

  const OPEN_KEYS: Record<string, string> = {
    t_effortless: 'what is effortless for me', s4: 'hardest-won skill', s5: 'skill I want to build',
    e_flow: 'where I lose time', p1: 'news story that stopped me', p2: 'problem that keeps finding me',
    l1: 'my obituary', l2: 'life wasted without', l3: 'life that feels like a template',
    l6: 'if I could not fail', r1: 'what I circle', r2: 'what people thank me for',
    r3: 'what I am avoiding', r4: 'what I would ask a wise stranger', r5: 'final thoughts',
  };
  const open: Record<string, string> = {};
  Object.entries(OPEN_KEYS).forEach(([k, label]) => {
    const val = answers[k];
    if (val && String(val).trim()) open[label] = String(val).trim();
  });

  const w7q = Q.find(x => x.id === 'w7');
  const nonNegs = ((answers.w7 as string[]) || []).map((id: string) => w7q?.options?.find(o => o.id === id)?.label).filter(Boolean);
  const drainQ = Q.find(x => x.id === 'e_drain');
  const drains = ((answers.e_drain as string[]) || []).map((id: string) => drainQ?.options?.find(o => o.id === id)?.label).filter(Boolean);

  return {
    stage: (answers._stage as string) || 'unspecified',
    name: (answers._name as string) || '',
    primary_archetype: archetypes[0].name,
    secondary_archetype: archetypes[1].name,
    top_drives: topDrivesP,
    top_talents: topTalentsP,
    top_values: topValuesP,
    top_problem_domains: topProblemsP,
    non_negotiables: nonNegs,
    drains,
    depth_vs_breadth: answers.i1,
    unit_of_impact: answers.i2,
    invent_spread_defend_repair: answers.i3,
    open_responses: open,
  };
}

async function callClaude(prompt: string, max_tokens = 1024): Promise<Record<string, unknown>> {
  const client = new Anthropic();
  const msg = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens,
    messages: [{ role: 'user', content: prompt }],
  });
  const text = msg.content.filter(c => c.type === 'text').map(c => (c as { type: 'text'; text: string }).text).join('');
  const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/i, '').trim();
  return JSON.parse(cleaned);
}

export async function generateProse(payload: Record<string, unknown>) {
  const prompt = `You are an orientation counselor writing a personalized synthesis for a person who completed a deep self-assessment. Voice: literary, honest, mature — like a wise mentor writing a long letter. Specific, not generic. Reference their actual words. No platitudes, no corporate coach-speak, no hedging. Respect the reader's intelligence.

Their profile:
${JSON.stringify(payload, null, 2)}

Return ONLY a JSON object (no markdown fences, no preamble) with these keys:
{
  "narrative": "3 paragraphs, second person ('you'), 220-280 words total. Weave their archetype with their specific drives, talents, and at least TWO direct references to their open_responses. Name what is distinctive about THEIR particular combination — not generic archetype prose. Do not use em-dashes.",
  "one_line": "one sentence (max 22 words), quote-worthy, specific, their essential orientation.",
  "tensions": [{"title": "short", "body": "40-55 words naming a real contradiction in their profile"}, {"title": "short", "body": "40-55 words"}],
  "shadow": [{"title": "short", "body": "40-55 words naming a specific failure mode for THEIR archetype combination"}, {"title": "short", "body": "40-55 words"}]
}`;
  return callClaude(prompt, 1200);
}

export async function generatePlan(payload: Record<string, unknown>) {
  const stage = payload.stage as string;
  const stageNote = stage === 'student'
    ? 'They are a student — include majors, minors, internships, graduate paths.'
    : stage === 'early-career'
    ? 'Early career — include first-job shapes, companies, graduate programs if relevant.'
    : stage === 'mid-career'
    ? 'Mid-career — include lateral moves, adjacent fields, leadership paths.'
    : stage === 'transition'
    ? 'They are in transition — include bridge roles, skill-pivot paths, low-risk re-entry points.'
    : 'Any stage — be concrete about roles and paths.';

  const prompt = `You are writing the actionable section of a personalized orientation report. Every item must be specific to THIS person's profile. No generic advice. ${stageNote}

Profile:
${JSON.stringify(payload, null, 2)}

Return ONLY a JSON object (no markdown fences, no preamble):
{
  "fields": [{"title": "specific field or role", "body": "35-50 words on why it fits THEM specifically"}, ... 4 items],
  "experiments": [{"title": "concrete action", "body": "30-45 words", "horizon": "30 days|60 days|90 days"}, ... 4 items, mix of horizons],
  "say_no": ["short sentence, max 16 words", ... 5 items],
  "reading": ["Title — Author (reason in under 10 words)", ... 3 items]
}`;
  return callClaude(prompt, 1200);
}
