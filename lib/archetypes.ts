export interface Archetype {
  id: string;
  name: string;
  tag: string;
  drives: string[];
  talents: string[];
  values: string[];
  blurb: string;
  roles: string[];
}
export interface ScoredArchetype extends Archetype { score: number; }

export const ARCHETYPES: Archetype[] = [
  {
    id: 'builder', name: 'The Builder', tag: 'You construct the thing that wasn\'t there.',
    drives: ['create', 'build', 'solve'], talents: ['practical', 'strategic', 'creative'], values: ['excellence', 'impact', 'growth'],
    blurb: 'You\'re most alive taking something from zero to one — a product, an institution, a tool, a company. You care how things are made. Service, for you, looks like leaving behind structures other people can use.',
    roles: ['Founder / entrepreneur', 'Product designer or engineer', 'Organization-builder inside NGOs, research labs, or public institutions', 'Architect / craftsperson at scale'],
  },
  {
    id: 'healer', name: 'The Healer', tag: 'You sit with suffering and reduce it.',
    drives: ['heal', 'tend', 'connect'], talents: ['social', 'relational', 'composed'], values: ['service', 'connection', 'harmony'],
    blurb: 'You\'re pulled toward people in pain, and you have the nervous system to stay with them without flinching. Service, for you, is one-on-one or small group, face-to-face, over time. It ages well.',
    roles: ['Therapist / counselor / psychiatrist', 'Physician, nurse, hospice worker', 'Coach / spiritual director', 'Case worker / trauma specialist'],
  },
  {
    id: 'teacher', name: 'The Teacher', tag: 'You light others up with what you know.',
    drives: ['teach', 'tell', 'connect'], talents: ['verbal', 'social', 'creative'], values: ['growth', 'truth', 'connection'],
    blurb: 'You feel a particular joy when a person — or a room — suddenly understands. Service, for you, is transmission: taking something hard and making it available.',
    roles: ['Teacher / professor', 'Curriculum designer', 'Mentor / training program lead', 'Popular communicator (writing, video, speaking)'],
  },
  {
    id: 'advocate', name: 'The Advocate', tag: 'You fight for what\'s right, out loud.',
    drives: ['challenge', 'protect', 'lead'], talents: ['verbal', 'relational', 'composed'], values: ['justice', 'courage', 'freedom'],
    blurb: 'Your anger at injustice is a compass. You can name what others are afraid to say, and you can organize people around it. Service, for you, means confrontation and change.',
    roles: ['Human rights / civil rights lawyer', 'Community organizer / activist leader', 'Policy advocate / campaigner', 'Investigative journalist'],
  },
  {
    id: 'investigator', name: 'The Investigator', tag: 'You chase truth past where it\'s comfortable.',
    drives: ['solve', 'explore', 'tell'], talents: ['analytical', 'strategic', 'aesthetic'], values: ['truth', 'wisdom', 'excellence'],
    blurb: 'You want to know. Rigorously, honestly, past the easy answer. Service, for you, is producing reliable knowledge — and refusing to let sloppy thinking pass.',
    roles: ['Scientist / researcher', 'Investigative journalist / nonfiction writer', 'Analyst / policy researcher', 'Detective / auditor / epistemic watchdog'],
  },
  {
    id: 'connector', name: 'The Connector', tag: 'You weave people, ideas, and communities together.',
    drives: ['connect', 'lead', 'tend'], talents: ['social', 'relational', 'verbal'], values: ['connection', 'harmony', 'growth'],
    blurb: 'You see the social graph everyone else misses. You know who should meet, what should merge, where the energy wants to go. Service, for you, is making the fabric thicker.',
    roles: ['Community builder / convener', 'Non-profit or platform leader', 'Network weaver / matchmaker', 'Diplomat / mediator / partnership lead'],
  },
  {
    id: 'artist', name: 'The Artist', tag: 'You make meaning, beauty, and truth into something you can hold.',
    drives: ['create', 'tell', 'explore'], talents: ['creative', 'aesthetic', 'verbal'], values: ['beauty', 'truth', 'courage'],
    blurb: 'You transmute experience into form. Service, for you, is giving people images, stories, music, or objects that change how they see their own lives.',
    roles: ['Writer / filmmaker / musician / visual artist', 'Cultural critic / curator', 'Designer of deep experiences', 'Documentarian / memoirist of your people\'s lives'],
  },
  {
    id: 'steward', name: 'The Steward', tag: 'You keep what matters alive.',
    drives: ['tend', 'protect', 'build'], talents: ['practical', 'composed', 'strategic'], values: ['harmony', 'service', 'wisdom'],
    blurb: 'You don\'t need to invent the new thing; you need to make sure the good existing thing doesn\'t die. Service, for you, is maintenance as a sacred practice.',
    roles: ['Executive director / long-tenure institutional leader', 'Operations / infrastructure guardian', 'Land steward / conservationist', 'Family or community pillar / caretaker of a tradition'],
  },
];

export function matchArchetypes(scores: { drives: Record<string, number>; talents: Record<string, number>; values: Record<string, number> }): ScoredArchetype[] {
  return ARCHETYPES.map(a => {
    let s = 0;
    a.drives.forEach(d => { s += (scores.drives[d] || 0) * 1.2; });
    a.talents.forEach(t => { s += (scores.talents[t] || 0) * 1.0; });
    a.values.forEach(v => { s += (scores.values[v] || 0) * 0.6; });
    return { ...a, score: s };
  }).sort((a, b) => b.score - a.score);
}
