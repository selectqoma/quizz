import { Q } from './questions';

export const DRIVE_MAP: Record<string, string> = {
  d1: 'create', d2: 'solve', d3: 'heal', d4: 'protect', d5: 'teach', d6: 'lead',
  d7: 'build', d8: 'explore', d9: 'connect', d10: 'challenge', d11: 'tell', d12: 'tend',
};
export const TALENT_MAP: Record<string, string> = {
  t1: 'analytical', t2: 'verbal', t3: 'social', t4: 'physical', t5: 'creative',
  t6: 'strategic', t7: 'practical', t8: 'relational', t9: 'aesthetic', t10: 'composed',
};
export const DRIVE_LABELS: Record<string, string> = {
  create: 'Create', solve: 'Solve', heal: 'Heal', protect: 'Protect', teach: 'Teach', lead: 'Lead',
  build: 'Build', explore: 'Explore', connect: 'Connect', challenge: 'Challenge', tell: 'Tell', tend: 'Tend',
};
export const TALENT_LABELS: Record<string, string> = {
  analytical: 'Pattern · analysis', verbal: 'Language · expression', social: 'Empathy · reading people',
  physical: 'Embodied · hands-on', creative: 'Generative · ideational', strategic: 'Systems · long-view',
  practical: 'Execution · finishing', relational: 'Trust · influence', aesthetic: 'Taste · discernment',
  composed: 'Calm · under pressure',
};
export const VALUE_LABELS: Record<string, string> = {
  truth: 'Truth', beauty: 'Beauty', justice: 'Justice', freedom: 'Freedom', connection: 'Connection',
  growth: 'Growth', service: 'Service', excellence: 'Excellence', harmony: 'Harmony', impact: 'Impact',
  wisdom: 'Wisdom', courage: 'Courage',
};
export const PROBLEM_LABELS: Record<string, string> = {
  pr_health: 'Physical health & medicine', pr_mental: 'Mental health & meaning', pr_edu: 'Education & learning',
  pr_climate: 'Climate & environment', pr_poverty: 'Poverty & inequality', pr_justice: 'Justice & rights',
  pr_tech: 'Technology & AI', pr_science: 'Science & frontiers', pr_culture: 'Arts & culture',
  pr_democracy: 'Democracy & governance', pr_work: 'Work & economy', pr_children: 'Children & families',
  pr_elderly: 'Aging & end-of-life', pr_community: 'Local community', pr_animals: 'Animals & wild places',
  pr_war: 'Peace & conflict', pr_migration: 'Migration & displacement', pr_spirit: 'Spirituality & meaning',
};

export interface Scores {
  drives: Record<string, number>;
  talents: Record<string, number>;
  values: Record<string, number>;
  problems: Record<string, number>;
  verbs: Record<string, boolean>;
}

export function score(answers: Record<string, unknown>): Scores {
  const drives: Record<string, number> = {};
  const talents: Record<string, number> = {};
  const values: Record<string, number> = {};
  const problems: Record<string, number> = {};
  const verbs: Record<string, boolean> = {};
  Object.keys(DRIVE_LABELS).forEach(k => { drives[k] = 0; });
  Object.keys(TALENT_LABELS).forEach(k => { talents[k] = 0; });
  Object.keys(VALUE_LABELS).forEach(k => { values[k] = 0; });
  Object.keys(PROBLEM_LABELS).forEach(k => { problems[k] = 0; });

  Object.entries(DRIVE_MAP).forEach(([qid, dkey]) => {
    const v = answers[qid]; if (typeof v === 'number') drives[dkey] += (v - 4);
  });
  const verbMap: Record<string, string> = {
    dv_make: 'create', dv_solve: 'solve', dv_heal: 'heal', dv_protect: 'protect', dv_teach: 'teach',
    dv_lead: 'lead', dv_build: 'build', dv_explore: 'explore', dv_connect: 'connect', dv_challenge: 'challenge',
    dv_tell: 'tell', dv_tend: 'tend', dv_organize: 'lead', dv_translate: 'teach',
  };
  ((answers['d_pick'] as string[]) || []).forEach((v: string) => { if (verbMap[v]) drives[verbMap[v]] += 2; verbs[v] = true; });

  Object.entries(TALENT_MAP).forEach(([qid, tkey]) => {
    const v = answers[qid]; if (typeof v === 'number') talents[tkey] += (v - 4);
  });
  const childMap: Record<string, string> = {
    c_words: 'verbal', c_numbers: 'analytical', c_people: 'social', c_making: 'physical',
    c_nature: 'practical', c_ideas: 'creative', c_leading: 'relational', c_caring: 'social',
  };
  const c = answers['t_child'] as string; if (c && childMap[c]) talents[childMap[c]] += 2;

  const vRank = (answers['v_rank'] as string[]) || [];
  vRank.forEach((id: string, idx: number) => { if (values[id] !== undefined) values[id] += (vRank.length - idx) * 2; });

  const pRank = (answers['p_rank'] as string[]) || [];
  pRank.forEach((id: string, idx: number) => { if (problems[id] !== undefined) problems[id] += (pRank.length - idx); });

  return { drives, talents, values, problems, verbs };
}

export function topN(obj: Record<string, number>, n: number): [string, number][] {
  return Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, n);
}

export function computeCompass(scores: Scores, answers: Record<string, unknown>): { x: number; y: number } {
  function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }
  let x = 0;
  x += (scores.talents.social || 0) * 0.10;
  x += (scores.talents.relational || 0) * 0.10;
  x += (scores.talents.verbal || 0) * 0.06;
  x -= (scores.talents.analytical || 0) * 0.08;
  x -= (scores.talents.aesthetic || 0) * 0.05;
  if (typeof answers.e1 === 'number') x += (answers.e1 - 4) * 0.11;
  if (typeof answers.e5 === 'number') x += (answers.e5 - 4) * 0.07;

  let y = 0;
  y += (scores.drives.create || 0) * 0.12;
  y += (scores.drives.challenge || 0) * 0.12;
  y += (scores.drives.explore || 0) * 0.08;
  y += (scores.drives.build || 0) * 0.05;
  y -= (scores.drives.tend || 0) * 0.15;
  y -= (scores.drives.protect || 0) * 0.10;
  const i3 = answers.i3;
  if (i3 === 'i_invent') y += 0.35;
  else if (i3 === 'i_spread') y += 0.10;
  else if (i3 === 'i_defend') y -= 0.35;
  else if (i3 === 'i_repair') y -= 0.10;
  return { x: clamp(x, -0.92, 0.92), y: clamp(y, -0.92, 0.92) };
}
