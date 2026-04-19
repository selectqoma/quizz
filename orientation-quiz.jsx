import React, { useState, useEffect, useMemo } from 'react';

// ---------- DATA ----------

const SECTIONS = [
  { id: 'values', title: 'I. Core Values', subtitle: 'What you hold sacred, beneath the noise.' },
  { id: 'drives', title: 'II. Inner Drives', subtitle: 'The forces that pull you forward without permission.' },
  { id: 'talents', title: 'III. Natural Talents', subtitle: 'What comes to you before effort does.' },
  { id: 'skills', title: 'IV. Developed Skills', subtitle: 'What you’ve built, earned, refined.' },
  { id: 'energy', title: 'V. Energy Map', subtitle: 'What fills you up. What quietly empties you.' },
  { id: 'impact', title: 'VI. Impact Orientation', subtitle: 'How you want your life to change the world.' },
  { id: 'style', title: 'VII. Working Style', subtitle: 'The conditions under which you become your best self.' },
  { id: 'problems', title: 'VIII. Problem Gravitation', subtitle: 'The wounds of the world that pull at you.' },
  { id: 'legacy', title: 'IX. Legacy & Meaning', subtitle: 'Looking back from the end.' },
  { id: 'reflection', title: 'X. Open Reflection', subtitle: 'Say what can’t be put in boxes.' },
];

// Each question: { id, section, type, prompt, ... type-specific, tags: {dimension: weight} }
// type: 'likert' | 'single' | 'multi' | 'rank' | 'text' | 'paired'

const Q = [
  // ============ I. VALUES (rank + likert) ============
  {
    id: 'v_rank', section: 'values', type: 'rank', prompt: 'Choose the five values that matter most to you, in order. Your first click = #1.',
    instruction: 'Tap up to 5 in priority order. Tap again to remove.',
    items: [
      { id: 'truth', label: 'Truth — honesty, clarity, understanding' },
      { id: 'beauty', label: 'Beauty — craft, aesthetics, meaning-making' },
      { id: 'justice', label: 'Justice — fairness, rights, equity' },
      { id: 'freedom', label: 'Freedom — autonomy, self-determination' },
      { id: 'connection', label: 'Connection — belonging, intimacy, community' },
      { id: 'growth', label: 'Growth — becoming, mastery, transcendence' },
      { id: 'service', label: 'Service — caring, helping, contributing' },
      { id: 'excellence', label: 'Excellence — quality, standards, craft' },
      { id: 'harmony', label: 'Harmony — peace, balance, coexistence' },
      { id: 'impact', label: 'Impact — leverage, influence, scale' },
      { id: 'wisdom', label: 'Wisdom — discernment, long view, depth' },
      { id: 'courage', label: 'Courage — truth-telling, risk, integrity' },
    ],
    max: 5,
  },
  { id: 'v1', section: 'values', type: 'likert', prompt: 'I would rather do meaningful work poorly paid than meaningless work richly paid.' },
  { id: 'v2', section: 'values', type: 'likert', prompt: 'When I compromise on my principles, I notice it physically — in my chest, my sleep, my mood.' },
  { id: 'v3', section: 'values', type: 'likert', prompt: 'I believe most people are doing the best they can with what they have.' },
  { id: 'v4', section: 'values', type: 'likert', prompt: 'I would rather be respected than liked.' },
  { id: 'v5', section: 'values', type: 'likert', prompt: 'The integrity of how something is done matters as much as what it achieves.' },
  { id: 'v6', section: 'values', type: 'single', prompt: 'Which failure would haunt you most?',
    options: [
      { id: 'fail_compromise', label: 'Having compromised what I believed to stay comfortable.' },
      { id: 'fail_unseen', label: 'Having lived a life no one truly saw.' },
      { id: 'fail_unused', label: 'Having left my gifts buried and unused.' },
      { id: 'fail_alone', label: 'Having been too busy to be close to the people I loved.' },
      { id: 'fail_small', label: 'Having thought too small for what was possible.' },
    ],
  },

  // ============ II. DRIVES (likert) ============
  { id: 'd1', section: 'drives', type: 'likert', prompt: 'I feel alive when I am making something that didn’t exist before.' },
  { id: 'd2', section: 'drives', type: 'likert', prompt: 'When I encounter a broken system, I can’t rest until I understand why it’s broken.' },
  { id: 'd3', section: 'drives', type: 'likert', prompt: 'I am drawn to people in pain. I want to be useful to them.' },
  { id: 'd4', section: 'drives', type: 'likert', prompt: 'When something I love is threatened, I become quietly fierce.' },
  { id: 'd5', section: 'drives', type: 'likert', prompt: 'Watching someone understand something new because of me is one of my deepest pleasures.' },
  { id: 'd6', section: 'drives', type: 'likert', prompt: 'I naturally end up coordinating people, even when no one asked me to.' },
  { id: 'd7', section: 'drives', type: 'likert', prompt: 'I’m compelled by building structures — systems, institutions, lasting things.' },
  { id: 'd8', section: 'drives', type: 'likert', prompt: 'The unknown pulls me more than it scares me.' },
  { id: 'd9', section: 'drives', type: 'likert', prompt: 'I see connections between people and ideas that others miss, and I love introducing them.' },
  { id: 'd10', section: 'drives', type: 'likert', prompt: 'Certain injustices make me so angry I can’t look away. I feel responsible.' },
  { id: 'd11', section: 'drives', type: 'likert', prompt: 'I am most myself when I am telling a story — written, spoken, or shaped.' },
  { id: 'd12', section: 'drives', type: 'likert', prompt: 'I want to tend things: places, traditions, people, ideas. Keep them alive and well.' },
  { id: 'd_pick', section: 'drives', type: 'multi', prompt: 'Which verbs genuinely describe what you want to spend your life doing? Choose all that feel true.',
    options: [
      { id: 'dv_make', label: 'Make' }, { id: 'dv_solve', label: 'Solve' }, { id: 'dv_heal', label: 'Heal' },
      { id: 'dv_protect', label: 'Protect' }, { id: 'dv_teach', label: 'Teach' }, { id: 'dv_lead', label: 'Lead' },
      { id: 'dv_build', label: 'Build' }, { id: 'dv_explore', label: 'Explore' }, { id: 'dv_connect', label: 'Connect' },
      { id: 'dv_challenge', label: 'Challenge' }, { id: 'dv_tell', label: 'Tell / express' }, { id: 'dv_tend', label: 'Tend / steward' },
      { id: 'dv_organize', label: 'Organize' }, { id: 'dv_translate', label: 'Translate / interpret' },
    ],
    max: 6,
  },

  // ============ III. TALENTS (likert + single) ============
  { id: 't1', section: 'talents', type: 'likert', prompt: 'I can see the pattern or structure inside a mess before most people can.' },
  { id: 't2', section: 'talents', type: 'likert', prompt: 'I have an ear for language — the right word, the right rhythm.' },
  { id: 't3', section: 'talents', type: 'likert', prompt: 'I read people quickly — what they’re feeling, what they aren’t saying.' },
  { id: 't4', section: 'talents', type: 'likert', prompt: 'I have physical intelligence — coordination, craft with my hands, embodied knowing.' },
  { id: 't5', section: 'talents', type: 'likert', prompt: 'Original ideas arrive to me unbidden. The problem is usually having too many.' },
  { id: 't6', section: 'talents', type: 'likert', prompt: 'I can hold the whole system in my head — see how the parts affect each other over time.' },
  { id: 't7', section: 'talents', type: 'likert', prompt: 'I finish what I start. I can carry an idea all the way to something real in the world.' },
  { id: 't8', section: 'talents', type: 'likert', prompt: 'People trust me quickly. They tell me things. I can move them without pushing.' },
  { id: 't9', section: 'talents', type: 'likert', prompt: 'I notice beauty, ugliness, off-ness — my sense of taste is unusually precise.' },
  { id: 't10', section: 'talents', type: 'likert', prompt: 'I can stay calm and clear when everyone around me is losing the thread.' },
  { id: 't_child', section: 'talents', type: 'single',
    prompt: 'Think of yourself at 10–12 years old. What were you doing when adults said, "you’re so good at that"?',
    options: [
      { id: 'c_words', label: 'Something with words — reading, writing, arguing, explaining.' },
      { id: 'c_numbers', label: 'Something with numbers, puzzles, or logic.' },
      { id: 'c_people', label: 'Something with people — organizing them, mediating, performing for them.' },
      { id: 'c_making', label: 'Something with my hands — building, drawing, making.' },
      { id: 'c_nature', label: 'Something with nature, animals, living things.' },
      { id: 'c_ideas', label: 'Something with imagination — stories, worlds, ideas.' },
      { id: 'c_leading', label: 'Leading, taking charge, making things happen.' },
      { id: 'c_caring', label: 'Caring for someone or something smaller than me.' },
    ],
  },
  { id: 't_effortless', section: 'talents', type: 'text',
    prompt: 'Name one thing you do easily that you notice other people struggle with. Be specific.',
    placeholder: 'e.g., "I can make strangers comfortable within two minutes"',
  },

  // ============ IV. SKILLS (multi + likert) ============
  { id: 's_have', section: 'skills', type: 'multi',
    prompt: 'Which of these skills have you genuinely developed? (Not "I took a class once." Real capacity.)',
    options: [
      { id: 'sk_write', label: 'Writing (essays, copy, fiction, technical)' },
      { id: 'sk_speak', label: 'Public speaking / teaching / presenting' },
      { id: 'sk_code', label: 'Programming / software' },
      { id: 'sk_design', label: 'Design (visual, product, UX)' },
      { id: 'sk_data', label: 'Data / analysis / research' },
      { id: 'sk_build', label: 'Physical making / craft / engineering' },
      { id: 'sk_manage', label: 'Managing people / operations' },
      { id: 'sk_sell', label: 'Sales / persuasion / fundraising' },
      { id: 'sk_strategy', label: 'Strategy / business thinking' },
      { id: 'sk_facilitate', label: 'Facilitation / mediation / coaching' },
      { id: 'sk_clinical', label: 'Clinical / caregiving / therapeutic' },
      { id: 'sk_create_art', label: 'Art / music / performance' },
      { id: 'sk_languages', label: 'Foreign languages / translation' },
      { id: 'sk_legal', label: 'Legal / policy / regulation' },
      { id: 'sk_org', label: 'Organizing / mobilizing / community building' },
      { id: 'sk_finance', label: 'Finance / accounting / investment' },
      { id: 'sk_science', label: 'Scientific method / laboratory / field research' },
      { id: 'sk_care_admin', label: 'Logistics / project management / execution' },
    ],
  },
  { id: 's2', section: 'skills', type: 'likert', prompt: 'I have at least one skill that I believe is in my top 5% of people my age.' },
  { id: 's3', section: 'skills', type: 'likert', prompt: 'I enjoy the long grind of getting technically better at something, even when no one is watching.' },
  { id: 's4', section: 'skills', type: 'text',
    prompt: 'What skill have you worked hardest to develop? What does it allow you to do?',
    placeholder: 'e.g., "Running clinical studies. It lets me turn messy human experience into evidence."',
  },
  { id: 's5', section: 'skills', type: 'text',
    prompt: 'What skill would you most like to develop over the next five years?',
    placeholder: '',
  },

  // ============ V. ENERGY MAP (paired + likert) ============
  { id: 'e1', section: 'energy', type: 'paired',
    prompt: 'Where do you land?', left: 'I gain energy being alone with ideas or work.', right: 'I gain energy being with people and in motion.' },
  { id: 'e2', section: 'energy', type: 'paired',
    prompt: 'Where do you land?', left: 'I love starting things from nothing.', right: 'I love taking something rough and making it excellent.' },
  { id: 'e3', section: 'energy', type: 'paired',
    prompt: 'Where do you land?', left: 'I want to go deep into one thing.', right: 'I want to range broadly across many things.' },
  { id: 'e4', section: 'energy', type: 'paired',
    prompt: 'Where do you land?', left: 'I’m energized by certainty and clear plans.', right: 'I’m energized by ambiguity and open questions.' },
  { id: 'e5', section: 'energy', type: 'paired',
    prompt: 'Where do you land?', left: 'I prefer working behind the scenes.', right: 'I prefer being visible and front-facing.' },
  { id: 'e6', section: 'energy', type: 'paired',
    prompt: 'Where do you land?', left: 'I want slow, patient, long-horizon work.', right: 'I want fast, intense, high-turnover work.' },
  { id: 'e7', section: 'energy', type: 'paired',
    prompt: 'Where do you land?', left: 'I’d rather work on one person at a time.', right: 'I’d rather work at the scale of many, via systems.' },
  { id: 'e_drain', section: 'energy', type: 'multi', prompt: 'Which of these reliably drains you, even when you’re good at them? (Be honest.)',
    options: [
      { id: 'dr_meetings', label: 'Long meetings without clear purpose' },
      { id: 'dr_politics', label: 'Internal politics / managing up' },
      { id: 'dr_routine', label: 'Repetitive, standardized work' },
      { id: 'dr_conflict', label: 'Direct interpersonal conflict' },
      { id: 'dr_detail', label: 'Detailed administrative follow-through' },
      { id: 'dr_small_talk', label: 'Small talk / networking' },
      { id: 'dr_hierarchy', label: 'Operating inside rigid hierarchies' },
      { id: 'dr_isolation', label: 'Working alone for long stretches' },
      { id: 'dr_numbers', label: 'Number-heavy quantitative work' },
      { id: 'dr_ambig', label: 'Ambiguity without deadlines' },
      { id: 'dr_sales', label: 'Selling / persuading reluctant people' },
      { id: 'dr_public', label: 'Being publicly visible / performing' },
    ],
  },
  { id: 'e_flow', section: 'energy', type: 'text',
    prompt: 'Describe the last time you completely lost track of hours because of what you were doing. What was it?',
    placeholder: '',
  },

  // ============ VI. IMPACT ORIENTATION ============
  { id: 'i1', section: 'impact', type: 'single',
    prompt: 'Two causes are equally worthy. One helps 10 people profoundly. The other helps 10,000 slightly. Which pulls you more?',
    options: [
      { id: 'i_deep', label: 'Ten people, profoundly.' },
      { id: 'i_wide', label: 'Ten thousand, slightly.' },
      { id: 'i_depends', label: 'Truly depends on the people and the need.' },
    ],
  },
  { id: 'i2', section: 'impact', type: 'single',
    prompt: 'Your ideal unit of impact is:',
    options: [
      { id: 'unit_person', label: 'A transformed person' },
      { id: 'unit_work', label: 'A beautiful, lasting work' },
      { id: 'unit_system', label: 'A fixed system' },
      { id: 'unit_movement', label: 'A movement that takes on a life of its own' },
      { id: 'unit_truth', label: 'A true thing now known' },
      { id: 'unit_place', label: 'A healthier place / community' },
    ],
  },
  { id: 'i3', section: 'impact', type: 'single',
    prompt: 'Given a choice, would you rather:',
    options: [
      { id: 'i_invent', label: 'Invent something no one has seen' },
      { id: 'i_spread', label: 'Spread something good that already exists, widely' },
      { id: 'i_defend', label: 'Defend something good from being lost' },
      { id: 'i_repair', label: 'Repair something broken' },
    ],
  },
  { id: 'i4', section: 'impact', type: 'likert', prompt: 'I’m willing to be less happy, less comfortable, and less seen if my work matters more.' },
  { id: 'i5', section: 'impact', type: 'likert', prompt: 'I want my work to still matter 50 years after I’m gone.' },
  { id: 'i6', section: 'impact', type: 'likert', prompt: 'I believe small, local, attentive work is more honest than sweeping change.' },
  { id: 'i7', section: 'impact', type: 'single',
    prompt: 'You’re offered two roles of equal status and pay. Which do you pick?',
    options: [
      { id: 'role_direct', label: 'Direct service: daily contact with the people you help.' },
      { id: 'role_behind', label: 'Behind the scenes: shaping the policy / tools / infrastructure.' },
      { id: 'role_research', label: 'Research: producing the knowledge the field relies on.' },
      { id: 'role_leader', label: 'Leadership: building and steering the institution.' },
      { id: 'role_voice', label: 'Voice: telling the story so others act.' },
    ],
  },

  // ============ VII. STYLE ============
  { id: 'w1', section: 'style', type: 'likert', prompt: 'I do my best work inside a small, trusted team (2–6 people).' },
  { id: 'w2', section: 'style', type: 'likert', prompt: 'I do my best work in stable institutions with continuity and depth.' },
  { id: 'w3', section: 'style', type: 'likert', prompt: 'I do my best work in scrappy, fast-moving, improvisational settings.' },
  { id: 'w4', section: 'style', type: 'likert', prompt: 'I need meaningful autonomy over how I use my time.' },
  { id: 'w5', section: 'style', type: 'likert', prompt: 'I want a clearly defined role with clear expectations.' },
  { id: 'w6', section: 'style', type: 'single',
    prompt: 'Your relationship to authority and rules:',
    options: [
      { id: 'auth_rebel', label: 'I quietly or loudly resist unjust rules.' },
      { id: 'auth_reform', label: 'I work within rules to change them.' },
      { id: 'auth_respect', label: 'I respect structure; it frees me to do the work.' },
      { id: 'auth_outside', label: 'I mostly work outside existing systems.' },
    ],
  },
  { id: 'w7', section: 'style', type: 'multi', prompt: 'Which conditions do you genuinely need to flourish? (Pick your real non-negotiables.)',
    options: [
      { id: 'nn_autonomy', label: 'Autonomy over my schedule' },
      { id: 'nn_mission', label: 'A clear mission I believe in' },
      { id: 'nn_learning', label: 'Steep learning curve' },
      { id: 'nn_craft', label: 'Time to do the work well' },
      { id: 'nn_team', label: 'Colleagues I respect and like' },
      { id: 'nn_impact', label: 'Visible impact I can point to' },
      { id: 'nn_stability', label: 'Financial stability / predictability' },
      { id: 'nn_family', label: 'Protected time for family / personal life' },
      { id: 'nn_place', label: 'A place that suits me (city, nature, climate)' },
      { id: 'nn_health', label: 'Physical and mental health preserved' },
      { id: 'nn_creativity', label: 'Room for creativity and experimentation' },
      { id: 'nn_solitude', label: 'Enough solitude to think' },
    ],
    max: 6,
  },

  // ============ VIII. PROBLEM GRAVITATION ============
  { id: 'p_rank', section: 'problems', type: 'rank',
    prompt: 'Which problems of the world pull at you most? Pick up to 5 in order — first = strongest pull.',
    instruction: 'Not what you "should" care about. What your attention actually returns to.',
    items: [
      { id: 'pr_health', label: 'Physical health, disease, medicine' },
      { id: 'pr_mental', label: 'Mental health, meaning, loneliness' },
      { id: 'pr_edu', label: 'Education, learning, opportunity' },
      { id: 'pr_climate', label: 'Climate, environment, biodiversity' },
      { id: 'pr_poverty', label: 'Poverty, economic inequality, hunger' },
      { id: 'pr_justice', label: 'Injustice, discrimination, human rights' },
      { id: 'pr_tech', label: 'Technology, AI, digital systems' },
      { id: 'pr_science', label: 'Scientific frontiers, fundamental understanding' },
      { id: 'pr_culture', label: 'Arts, culture, the quality of human life' },
      { id: 'pr_democracy', label: 'Democracy, governance, civic health' },
      { id: 'pr_work', label: 'Work, economy, how people earn a living' },
      { id: 'pr_children', label: 'Children, families, parenting, youth' },
      { id: 'pr_elderly', label: 'Aging, the elderly, end of life' },
      { id: 'pr_community', label: 'Local community, belonging, civic life' },
      { id: 'pr_animals', label: 'Animals, animal welfare, wild places' },
      { id: 'pr_war', label: 'War, violence, peace-building' },
      { id: 'pr_migration', label: 'Migration, displacement, refugees' },
      { id: 'pr_spirit', label: 'Spirituality, religion, meaning-making traditions' },
    ],
    max: 5,
  },
  { id: 'p1', section: 'problems', type: 'text',
    prompt: 'What news story in the past year made you stop in your tracks, angry or grief-struck?',
    placeholder: '',
  },
  { id: 'p2', section: 'problems', type: 'text',
    prompt: 'Is there a problem you seem to have a strange personal resonance with — something that keeps finding you in your life, in the people you meet, in what you read?',
    placeholder: '',
  },
  { id: 'p3', section: 'problems', type: 'single',
    prompt: 'When you imagine yourself 20 years from now serving others, you are most likely:',
    options: [
      { id: 's_one', label: 'Working with one person at a time, in their real life.' },
      { id: 's_room', label: 'Working with a room of people I know by name.' },
      { id: 's_org', label: 'Leading an organization that serves thousands.' },
      { id: 's_field', label: 'Shaping an entire field through ideas or policy.' },
      { id: 's_work', label: 'Having made a body of work (writing, art, science, product) that’s doing the serving without me.' },
    ],
  },

  // ============ IX. LEGACY & MEANING ============
  { id: 'l1', section: 'legacy', type: 'text',
    prompt: 'Write your own obituary in 3–5 sentences as you would most want it to read. Don’t hedge.',
    placeholder: '',
  },
  { id: 'l2', section: 'legacy', type: 'text',
    prompt: 'Finish the sentence: "I would feel my life was wasted if I never got to _____."',
    placeholder: '',
  },
  { id: 'l3', section: 'legacy', type: 'text',
    prompt: 'Name one person (real or fictional, known or not) whose life feels like a template you’d secretly want to follow. Why them?',
    placeholder: '',
  },
  { id: 'l4', section: 'legacy', type: 'likert', prompt: 'I suspect I’m meant for something specific, even if I don’t yet know what it is.' },
  { id: 'l5', section: 'legacy', type: 'likert', prompt: 'I’d rather do one great thing over 30 years than many small things over 30 years.' },
  { id: 'l6', section: 'legacy', type: 'text',
    prompt: 'If you knew you couldn’t fail, what would you attempt? (First answer, not best answer.)',
    placeholder: '',
  },

  // ============ X. OPEN REFLECTION ============
  { id: 'r1', section: 'reflection', type: 'text',
    prompt: 'What have you been circling around for years, almost daring yourself to do?',
    placeholder: '',
  },
  { id: 'r2', section: 'reflection', type: 'text',
    prompt: 'What do people keep thanking you for — without you having tried very hard?',
    placeholder: '',
  },
  { id: 'r3', section: 'reflection', type: 'text',
    prompt: 'What are you avoiding, that some part of you knows is yours to do?',
    placeholder: '',
  },
  { id: 'r4', section: 'reflection', type: 'text',
    prompt: 'If you had one honest conversation with a wise stranger about your life right now, what would you ask them?',
    placeholder: '',
  },
  { id: 'r5', section: 'reflection', type: 'text',
    prompt: 'Anything else you want to say to yourself before reading the synthesis?',
    placeholder: '',
  },
];

// Scoring tags (which drive each question contributes to)
const DRIVE_MAP = {
  d1: 'create', d2: 'solve', d3: 'heal', d4: 'protect', d5: 'teach', d6: 'lead',
  d7: 'build', d8: 'explore', d9: 'connect', d10: 'challenge', d11: 'tell', d12: 'tend',
};
const TALENT_MAP = {
  t1: 'analytical', t2: 'verbal', t3: 'social', t4: 'physical', t5: 'creative',
  t6: 'strategic', t7: 'practical', t8: 'relational', t9: 'aesthetic', t10: 'composed',
};
const DRIVE_LABELS = {
  create: 'Create (make what didn’t exist)',
  solve: 'Solve (understand and fix)',
  heal: 'Heal (restore wellbeing)',
  protect: 'Protect (defend what matters)',
  teach: 'Teach (transmit understanding)',
  lead: 'Lead (coordinate and direct)',
  build: 'Build (construct durable things)',
  explore: 'Explore (go where it’s unknown)',
  connect: 'Connect (link people and ideas)',
  challenge: 'Challenge (name injustice, push)',
  tell: 'Tell (story, express, voice)',
  tend: 'Tend (care for and sustain)',
};
const TALENT_LABELS = {
  analytical: 'Pattern · analysis', verbal: 'Language · expression', social: 'Empathy · reading people',
  physical: 'Embodied · hands-on', creative: 'Generative · ideational', strategic: 'Systems · long-view',
  practical: 'Execution · finishing', relational: 'Trust · influence', aesthetic: 'Taste · discernment',
  composed: 'Calm · under pressure',
};
const PROBLEM_LABELS = {
  pr_health: 'Physical health & medicine', pr_mental: 'Mental health & meaning', pr_edu: 'Education & learning',
  pr_climate: 'Climate & environment', pr_poverty: 'Poverty & inequality', pr_justice: 'Justice & rights',
  pr_tech: 'Technology & AI', pr_science: 'Science & frontiers', pr_culture: 'Arts & culture',
  pr_democracy: 'Democracy & governance', pr_work: 'Work & economy', pr_children: 'Children & families',
  pr_elderly: 'Aging & end-of-life', pr_community: 'Local community', pr_animals: 'Animals & wild places',
  pr_war: 'Peace & conflict', pr_migration: 'Migration & displacement', pr_spirit: 'Spirituality & meaning',
};
const VALUE_LABELS = {
  truth: 'Truth', beauty: 'Beauty', justice: 'Justice', freedom: 'Freedom', connection: 'Connection',
  growth: 'Growth', service: 'Service', excellence: 'Excellence', harmony: 'Harmony', impact: 'Impact',
  wisdom: 'Wisdom', courage: 'Courage',
};

const ARCHETYPES = [
  {
    id: 'builder', name: 'The Builder',
    tag: 'You construct the thing that wasn’t there.',
    drives: ['create', 'build', 'solve'], talents: ['practical', 'strategic', 'creative'], values: ['excellence', 'impact', 'growth'],
    blurb: 'You’re most alive taking something from zero to one — a product, an institution, a tool, a company. You care how things are made. Service, for you, looks like leaving behind structures other people can use.',
    roles: ['Founder / entrepreneur', 'Product designer or engineer', 'Organization-builder inside NGOs, research labs, or public institutions', 'Architect / craftsperson at scale'],
  },
  {
    id: 'healer', name: 'The Healer',
    tag: 'You sit with suffering and reduce it.',
    drives: ['heal', 'tend', 'connect'], talents: ['social', 'relational', 'composed'], values: ['service', 'connection', 'harmony'],
    blurb: 'You’re pulled toward people in pain, and you have the nervous system to stay with them without flinching. Service, for you, is one-on-one or small group, face-to-face, over time. It ages well.',
    roles: ['Therapist / counselor / psychiatrist', 'Physician, nurse, hospice worker', 'Coach / spiritual director', 'Case worker / trauma specialist'],
  },
  {
    id: 'teacher', name: 'The Teacher',
    tag: 'You light others up with what you know.',
    drives: ['teach', 'tell', 'connect'], talents: ['verbal', 'social', 'creative'], values: ['growth', 'truth', 'connection'],
    blurb: 'You feel a particular joy when a person — or a room — suddenly understands. Service, for you, is transmission: taking something hard and making it available.',
    roles: ['Teacher / professor', 'Curriculum designer', 'Mentor / training program lead', 'Popular communicator (writing, video, speaking)'],
  },
  {
    id: 'advocate', name: 'The Advocate',
    tag: 'You fight for what’s right, out loud.',
    drives: ['challenge', 'protect', 'lead'], talents: ['verbal', 'relational', 'composed'], values: ['justice', 'courage', 'freedom'],
    blurb: 'Your anger at injustice is a compass. You can name what others are afraid to say, and you can organize people around it. Service, for you, means confrontation and change.',
    roles: ['Human rights / civil rights lawyer', 'Community organizer / activist leader', 'Policy advocate / campaigner', 'Investigative journalist'],
  },
  {
    id: 'investigator', name: 'The Investigator',
    tag: 'You chase truth past where it’s comfortable.',
    drives: ['solve', 'explore', 'tell'], talents: ['analytical', 'strategic', 'aesthetic'], values: ['truth', 'wisdom', 'excellence'],
    blurb: 'You want to know. Rigorously, honestly, past the easy answer. Service, for you, is producing reliable knowledge — and refusing to let sloppy thinking pass.',
    roles: ['Scientist / researcher', 'Investigative journalist / nonfiction writer', 'Analyst / policy researcher', 'Detective / auditor / epistemic watchdog'],
  },
  {
    id: 'connector', name: 'The Connector',
    tag: 'You weave people, ideas, and communities together.',
    drives: ['connect', 'lead', 'tend'], talents: ['social', 'relational', 'verbal'], values: ['connection', 'harmony', 'growth'],
    blurb: 'You see the social graph everyone else misses. You know who should meet, what should merge, where the energy wants to go. Service, for you, is making the fabric thicker.',
    roles: ['Community builder / convener', 'Non-profit or platform leader', 'Network weaver / matchmaker', 'Diplomat / mediator / partnership lead'],
  },
  {
    id: 'artist', name: 'The Artist',
    tag: 'You make meaning, beauty, and truth into something you can hold.',
    drives: ['create', 'tell', 'explore'], talents: ['creative', 'aesthetic', 'verbal'], values: ['beauty', 'truth', 'courage'],
    blurb: 'You transmute experience into form. Service, for you, is giving people images, stories, music, or objects that change how they see their own lives.',
    roles: ['Writer / filmmaker / musician / visual artist', 'Cultural critic / curator', 'Designer of deep experiences', 'Documentarian / memoirist of your people’s lives'],
  },
  {
    id: 'steward', name: 'The Steward',
    tag: 'You keep what matters alive.',
    drives: ['tend', 'protect', 'build'], talents: ['practical', 'composed', 'strategic'], values: ['harmony', 'service', 'wisdom'],
    blurb: 'You don’t need to invent the new thing; you need to make sure the good existing thing doesn’t die. Service, for you, is maintenance as a sacred practice.',
    roles: ['Executive director / long-tenure institutional leader', 'Operations / infrastructure guardian', 'Land steward / conservationist', 'Family or community pillar / caretaker of a tradition'],
  },
];

// ---------- SCORING ----------

function score(answers) {
  const drives = {}, talents = {}, values = {}, problems = {}, verbs = {};
  Object.keys(DRIVE_LABELS).forEach(k => { drives[k] = 0; });
  Object.keys(TALENT_LABELS).forEach(k => { talents[k] = 0; });
  Object.keys(VALUE_LABELS).forEach(k => { values[k] = 0; });
  Object.keys(PROBLEM_LABELS).forEach(k => { problems[k] = 0; });

  // Drives from likert
  Object.entries(DRIVE_MAP).forEach(([qid, dkey]) => {
    const v = answers[qid];
    if (typeof v === 'number') drives[dkey] += (v - 4);
  });
  // Drives from verb multi-select
  const verbPick = answers['d_pick'] || [];
  const verbMap = { dv_make: 'create', dv_solve: 'solve', dv_heal: 'heal', dv_protect: 'protect',
    dv_teach: 'teach', dv_lead: 'lead', dv_build: 'build', dv_explore: 'explore', dv_connect: 'connect',
    dv_challenge: 'challenge', dv_tell: 'tell', dv_tend: 'tend', dv_organize: 'lead', dv_translate: 'teach' };
  verbPick.forEach(v => { if (verbMap[v]) drives[verbMap[v]] += 2; verbs[v] = true; });

  // Talents from likert
  Object.entries(TALENT_MAP).forEach(([qid, tkey]) => {
    const v = answers[qid];
    if (typeof v === 'number') talents[tkey] += (v - 4);
  });
  // Talents from childhood
  const childMap = { c_words: 'verbal', c_numbers: 'analytical', c_people: 'social', c_making: 'physical',
    c_nature: 'practical', c_ideas: 'creative', c_leading: 'relational', c_caring: 'social' };
  const c = answers['t_child']; if (c && childMap[c]) talents[childMap[c]] += 2;

  // Values from ranking (v_rank is array in priority order)
  const vRank = answers['v_rank'] || [];
  vRank.forEach((id, idx) => { if (values[id] !== undefined) values[id] += (vRank.length - idx) * 2; });

  // Problems from ranking
  const pRank = answers['p_rank'] || [];
  pRank.forEach((id, idx) => { if (problems[id] !== undefined) problems[id] += (pRank.length - idx); });

  return { drives, talents, values, problems, verbs };
}

function topN(obj, n) {
  return Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, n);
}

function matchArchetypes(scores) {
  const results = ARCHETYPES.map(a => {
    let s = 0;
    a.drives.forEach(d => { s += (scores.drives[d] || 0) * 1.2; });
    a.talents.forEach(t => { s += (scores.talents[t] || 0) * 1.0; });
    a.values.forEach(v => { s += (scores.values[v] || 0) * 0.6; });
    return { ...a, score: s };
  }).sort((a, b) => b.score - a.score);
  return results;
}

// ---------- UI ----------

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..800;1,9..144,300..800&family=Geist:wght@300;400;500;600&display=swap');
  .oq-root { font-family: 'Geist', ui-sans-serif, system-ui, sans-serif; color: #1C1817; background: #F4EFE3; }
  .oq-serif { font-family: 'Fraunces', 'Times New Roman', serif; font-variation-settings: 'opsz' 72, 'SOFT' 50; }
  .oq-accent { color: #B04A22; }
  .oq-bg-accent { background: #B04A22; }
  .oq-muted { color: #6B625A; }
  .oq-border { border-color: #D8CFBD; }
  .oq-card { background: #FBF8F1; border: 1px solid #D8CFBD; }
  .oq-rule { border-top: 1px solid #D8CFBD; }
  .oq-ink { color: #1C1817; }
  .oq-btn-primary { background: #1C1817; color: #F4EFE3; }
  .oq-btn-primary:hover { background: #B04A22; }
  .oq-btn-ghost { background: transparent; color: #1C1817; border: 1px solid #1C1817; }
  .oq-btn-ghost:hover { background: #1C1817; color: #F4EFE3; }
  .oq-btn-ghost:disabled { opacity: 0.3; cursor: not-allowed; }
  .oq-opt { border: 1px solid #D8CFBD; background: #FBF8F1; transition: all 0.15s ease; }
  .oq-opt:hover { border-color: #1C1817; }
  .oq-opt.selected { border-color: #B04A22; background: #F9EFE6; box-shadow: inset 3px 0 0 #B04A22; }
  .oq-likert-btn { width: 42px; height: 42px; border: 1px solid #D8CFBD; background: #FBF8F1; transition: all 0.15s; }
  .oq-likert-btn:hover { border-color: #1C1817; }
  .oq-likert-btn.selected { background: #1C1817; color: #F4EFE3; border-color: #1C1817; }
  .oq-textarea { background: #FBF8F1; border: 1px solid #D8CFBD; color: #1C1817; font-family: 'Geist', sans-serif; }
  .oq-textarea:focus { outline: none; border-color: #B04A22; }
  .oq-progress-track { background: #D8CFBD; }
  .oq-progress-fill { background: #1C1817; transition: width 0.3s ease; }
  .oq-rank-badge { background: #B04A22; color: #F4EFE3; font-family: 'Fraunces', serif; }
  .oq-bar { background: #D8CFBD; }
  .oq-bar-fill { background: #B04A22; }
  .oq-divider { height: 1px; background: linear-gradient(to right, transparent, #B04A22, transparent); }
  @keyframes fadein { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  .oq-fadein { animation: fadein 0.4s ease; }
  @keyframes pulse-dot { 0%,100% { opacity: 0.3; } 50% { opacity: 1; } }
  .oq-pulse > span { animation: pulse-dot 1.4s infinite; display: inline-block; }
  .oq-pulse > span:nth-child(2) { animation-delay: 0.2s; }
  .oq-pulse > span:nth-child(3) { animation-delay: 0.4s; }
  .oq-compass-line { stroke: #D8CFBD; stroke-width: 1; }
  .oq-compass-axis { stroke: #1C1817; stroke-width: 1; }
  .oq-compass-label { font-family: 'Fraunces', serif; font-size: 11px; fill: #6B625A; letter-spacing: 0.15em; text-transform: uppercase; }
  .oq-compass-dot { fill: #B04A22; }
  .oq-compass-halo { fill: #B04A22; opacity: 0.12; }
  .oq-cover { page-break-after: always; }
  .oq-serif-drop::first-letter { font-family: 'Fraunces', serif; font-size: 3.5em; float: left; line-height: 0.9; margin: 0.08em 0.08em 0 0; font-weight: 500; color: #B04A22; font-variation-settings: 'opsz' 144, 'SOFT' 50; }
  .oq-section-num { font-family: 'Fraunces', serif; font-weight: 300; font-size: 0.85em; color: #B04A22; letter-spacing: 0.05em; }
  .oq-quote-mark { font-family: 'Fraunces', serif; color: #B04A22; font-size: 3em; line-height: 0.6; opacity: 0.4; }
  .oq-paper-edge { position: relative; }
  .oq-paper-edge::before { content: ''; position: absolute; top: 0; bottom: 0; left: -2px; width: 2px; background: #B04A22; opacity: 0.7; }
  @media print {
    @page { margin: 18mm 16mm; size: A4; }
    .oq-root { background: white !important; color: black !important; }
    .oq-no-print { display: none !important; }
    .oq-card { background: white !important; border-color: #999 !important; }
    .oq-cover { page-break-after: always; min-height: 100vh; }
    .oq-page-break { page-break-before: always; }
    .oq-avoid-break { page-break-inside: avoid; }
    .oq-accent { color: #7A2F10 !important; }
    .oq-bar-fill { background: #7A2F10 !important; }
    .oq-compass-dot { fill: #7A2F10 !important; }
    .oq-compass-halo { fill: #7A2F10 !important; opacity: 0.15 !important; }
  }
`;

function Intro({ onStart, hasProgress, onReset }) {
  return (
    <div className="max-w-2xl mx-auto px-6 py-16 oq-fadein">
      <div className="text-xs tracking-widest oq-muted uppercase mb-8">An Orientation</div>
      <h1 className="oq-serif text-5xl md:text-6xl leading-tight mb-8" style={{ fontWeight: 400 }}>
        What are you <em className="oq-accent">for</em>?
      </h1>
      <div className="oq-divider mb-8" />
      <p className="text-base leading-relaxed mb-5 oq-ink">
        This is not a quick quiz. It’s a careful inventory of what drives you, what you’re made of, and where the world
        quietly needs what only you have.
      </p>
      <p className="text-base leading-relaxed mb-5 oq-ink">
        Expect around 70 questions across ten sections: values, drives, talents, skills, energy patterns,
        impact orientation, working style, problem domains, legacy, and open reflection.
      </p>
      <p className="text-base leading-relaxed mb-5 oq-ink">
        Take your time. Answer as you <em>are</em>, not as you wish you were. Your progress saves automatically,
        so you can leave and return.
      </p>
      <p className="text-base leading-relaxed mb-10 oq-muted italic oq-serif">
        At the end, you’ll receive a synthesis: your dominant drives and talents, the problem domains that fit
        your shape, a matched archetype, and questions to sit with.
      </p>
      <div className="flex flex-wrap gap-3">
        <button onClick={onStart} className="oq-btn-primary px-8 py-4 text-sm tracking-wider uppercase">
          {hasProgress ? 'Continue' : 'Begin'}
        </button>
        {hasProgress && (
          <button onClick={onReset} className="oq-btn-ghost px-8 py-4 text-sm tracking-wider uppercase">
            Start Over
          </button>
        )}
      </div>
    </div>
  );
}

function SectionIntro({ section, onNext }) {
  return (
    <div className="max-w-xl mx-auto px-6 py-24 oq-fadein text-center">
      <div className="text-xs tracking-widest oq-muted uppercase mb-6">Section</div>
      <h2 className="oq-serif text-4xl md:text-5xl mb-6" style={{ fontWeight: 400 }}>{section.title}</h2>
      <div className="oq-divider mb-6 mx-auto" style={{ maxWidth: '120px' }} />
      <p className="oq-serif italic text-lg oq-muted mb-12">{section.subtitle}</p>
      <button onClick={onNext} className="oq-btn-primary px-8 py-3 text-sm tracking-wider uppercase">Continue</button>
    </div>
  );
}

function LikertQ({ q, value, onChange }) {
  const labels = ['Strongly disagree', '', '', 'Neutral', '', '', 'Strongly agree'];
  return (
    <div>
      <p className="oq-serif text-2xl leading-snug mb-8" style={{ fontWeight: 400 }}>{q.prompt}</p>
      <div className="flex flex-wrap gap-2 items-center mb-3">
        {[1, 2, 3, 4, 5, 6, 7].map(n => (
          <button key={n} onClick={() => onChange(n)}
            className={`oq-likert-btn oq-serif text-lg ${value === n ? 'selected' : ''}`}>
            {n}
          </button>
        ))}
      </div>
      <div className="flex justify-between text-xs oq-muted mt-2">
        <span>{labels[0]}</span><span>{labels[6]}</span>
      </div>
    </div>
  );
}

function SingleQ({ q, value, onChange }) {
  return (
    <div>
      <p className="oq-serif text-2xl leading-snug mb-8" style={{ fontWeight: 400 }}>{q.prompt}</p>
      <div className="space-y-2">
        {q.options.map(opt => (
          <button key={opt.id} onClick={() => onChange(opt.id)}
            className={`oq-opt w-full text-left px-5 py-4 ${value === opt.id ? 'selected' : ''}`}>
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function MultiQ({ q, value, onChange }) {
  const selected = value || [];
  const toggle = (id) => {
    if (selected.includes(id)) onChange(selected.filter(x => x !== id));
    else if (!q.max || selected.length < q.max) onChange([...selected, id]);
  };
  return (
    <div>
      <p className="oq-serif text-2xl leading-snug mb-3" style={{ fontWeight: 400 }}>{q.prompt}</p>
      {q.max && <p className="text-xs oq-muted mb-6">Up to {q.max}. Selected: {selected.length}/{q.max}</p>}
      {!q.max && <p className="text-xs oq-muted mb-6">Selected: {selected.length}</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {q.options.map(opt => (
          <button key={opt.id} onClick={() => toggle(opt.id)}
            className={`oq-opt text-left px-4 py-3 text-sm ${selected.includes(opt.id) ? 'selected' : ''}`}>
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function RankQ({ q, value, onChange }) {
  const ranked = value || [];
  const toggle = (id) => {
    if (ranked.includes(id)) onChange(ranked.filter(x => x !== id));
    else if (ranked.length < (q.max || 5)) onChange([...ranked, id]);
  };
  return (
    <div>
      <p className="oq-serif text-2xl leading-snug mb-3" style={{ fontWeight: 400 }}>{q.prompt}</p>
      {q.instruction && <p className="text-xs oq-muted mb-6 italic">{q.instruction}</p>}
      <p className="text-xs oq-muted mb-4">Selected: {ranked.length}/{q.max || 5}</p>
      <div className="space-y-2">
        {q.items.map(item => {
          const idx = ranked.indexOf(item.id);
          const selected = idx >= 0;
          return (
            <button key={item.id} onClick={() => toggle(item.id)}
              className={`oq-opt w-full text-left px-4 py-3 flex items-center gap-3 ${selected ? 'selected' : ''}`}>
              <span className={`oq-rank-badge flex items-center justify-center rounded-full text-sm ${selected ? '' : 'invisible'}`}
                style={{ width: '28px', height: '28px', minWidth: '28px' }}>
                {selected ? idx + 1 : ''}
              </span>
              <span className="text-sm">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TextQ({ q, value, onChange }) {
  return (
    <div>
      <p className="oq-serif text-2xl leading-snug mb-6" style={{ fontWeight: 400 }}>{q.prompt}</p>
      <textarea value={value || ''} onChange={(e) => onChange(e.target.value)}
        placeholder={q.placeholder || 'Take your time.'}
        rows={5}
        className="oq-textarea w-full px-4 py-3 text-base leading-relaxed rounded-none"
      />
      <p className="text-xs oq-muted mt-2 italic">You can leave this blank, but the synthesis gets richer when you don’t.</p>
    </div>
  );
}

function PairedQ({ q, value, onChange }) {
  const v = typeof value === 'number' ? value : null;
  return (
    <div>
      <p className="oq-serif text-2xl leading-snug mb-8" style={{ fontWeight: 400 }}>{q.prompt}</p>
      <div className="grid grid-cols-7 gap-1 mb-3">
        {[1, 2, 3, 4, 5, 6, 7].map(n => (
          <button key={n} onClick={() => onChange(n)}
            className={`oq-likert-btn oq-serif ${v === n ? 'selected' : ''}`}
            style={{ width: '100%' }}>
            {n}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4 text-sm oq-muted mt-3">
        <div className="oq-serif italic">{q.left}</div>
        <div className="oq-serif italic text-right">{q.right}</div>
      </div>
    </div>
  );
}

function QuestionView({ q, value, onChange }) {
  switch (q.type) {
    case 'likert': return <LikertQ q={q} value={value} onChange={onChange} />;
    case 'single': return <SingleQ q={q} value={value} onChange={onChange} />;
    case 'multi': return <MultiQ q={q} value={value} onChange={onChange} />;
    case 'rank': return <RankQ q={q} value={value} onChange={onChange} />;
    case 'text': return <TextQ q={q} value={value} onChange={onChange} />;
    case 'paired': return <PairedQ q={q} value={value} onChange={onChange} />;
    default: return null;
  }
}

function isAnswered(q, v) {
  if (q.type === 'text') return true; // optional
  if (q.type === 'multi' || q.type === 'rank') return Array.isArray(v) && v.length > 0;
  return v !== undefined && v !== null;
}

// ---------- VISUALS ----------

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function Compass({ x, y, size = 320 }) {
  const c = size / 2;
  const r = size / 2 - 44;
  const px = c + (x * r);
  const py = c - (y * r); // flip y for SVG
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto block">
      <circle cx={c} cy={c} r={r} fill="none" className="oq-compass-line" />
      <circle cx={c} cy={c} r={r * 0.66} fill="none" className="oq-compass-line" strokeDasharray="2 5" />
      <circle cx={c} cy={c} r={r * 0.33} fill="none" className="oq-compass-line" strokeDasharray="2 5" />
      <line x1={c - r} y1={c} x2={c + r} y2={c} className="oq-compass-axis" />
      <line x1={c} y1={c - r} x2={c} y2={c + r} className="oq-compass-axis" />
      <text x={c} y={c - r - 20} textAnchor="middle" className="oq-compass-label">Transform</text>
      <text x={c} y={c + r + 28} textAnchor="middle" className="oq-compass-label">Sustain</text>
      <text x={c + r + 14} y={c + 4} textAnchor="start" className="oq-compass-label">Outward</text>
      <text x={c - r - 14} y={c + 4} textAnchor="end" className="oq-compass-label">Inward</text>
      <circle cx={px} cy={py} r={24} className="oq-compass-halo" />
      <circle cx={px} cy={py} r={16} className="oq-compass-halo" opacity="0.25" />
      <circle cx={px} cy={py} r={6} className="oq-compass-dot" />
    </svg>
  );
}

function computeCompass(scores, answers) {
  // x: outward (+) vs inward (-)
  let x = 0;
  x += (scores.talents.social || 0) * 0.10;
  x += (scores.talents.relational || 0) * 0.10;
  x += (scores.talents.verbal || 0) * 0.06;
  x -= (scores.talents.analytical || 0) * 0.08;
  x -= (scores.talents.aesthetic || 0) * 0.05;
  if (typeof answers.e1 === 'number') x += (answers.e1 - 4) * 0.11;
  if (typeof answers.e5 === 'number') x += (answers.e5 - 4) * 0.07;

  // y: transform (+) vs sustain (-)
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

function quadrantWords(x, y) {
  const h = y >= 0 ? 'transformative' : 'stewarding';
  const v = x >= 0 ? 'outward-facing' : 'inward-working';
  const mag = Math.abs(x) + Math.abs(y);
  const strength = mag > 1.1 ? 'decisively' : mag > 0.55 ? 'clearly' : 'modestly';
  return `You sit ${strength} in the ${h} · ${v} quadrant.`;
}

// ---------- AI SYNTHESIS ----------

function buildProfilePayload(answers, scores, archetypes) {
  const topDrivesP = topN(scores.drives, 5).map(([k, v]) => `${DRIVE_LABELS[k]} (${v.toFixed(1)})`);
  const topTalentsP = topN(scores.talents, 5).map(([k, v]) => `${TALENT_LABELS[k]} (${v.toFixed(1)})`);
  const topValuesP = topN(scores.values, 5).filter(([_, v]) => v > 0).map(([k]) => VALUE_LABELS[k]);
  const topProblemsP = topN(scores.problems, 5).filter(([_, v]) => v > 0).map(([k]) => PROBLEM_LABELS[k]);

  const open = {};
  const OPEN_KEYS = {
    t_effortless: 'what is effortless for me', s4: 'hardest-won skill', s5: 'skill I want to build',
    e_flow: 'where I lose time', p1: 'news story that stopped me', p2: 'problem that keeps finding me',
    l1: 'my obituary', l2: 'life wasted without', l3: 'life that feels like a template',
    l6: 'if I could not fail', r1: 'what I circle', r2: 'what people thank me for',
    r3: 'what I am avoiding', r4: 'what I would ask a wise stranger', r5: 'final thoughts',
  };
  Object.entries(OPEN_KEYS).forEach(([k, label]) => {
    if (answers[k] && String(answers[k]).trim()) open[label] = String(answers[k]).trim();
  });

  const nonNegs = (answers.w7 || []).map(id => {
    const q = Q.find(x => x.id === 'w7');
    return q.options.find(o => o.id === id)?.label;
  }).filter(Boolean);

  const drains = (answers.e_drain || []).map(id => {
    const q = Q.find(x => x.id === 'e_drain');
    return q.options.find(o => o.id === id)?.label;
  }).filter(Boolean);

  return {
    stage: answers._stage || 'unspecified',
    name: answers._name || '',
    primary_archetype: archetypes[0].name,
    secondary_archetype: archetypes[1].name,
    top_drives: topDrivesP,
    top_talents: topTalentsP,
    top_values: topValuesP,
    top_problem_domains: topProblemsP,
    non_negotiables: nonNegs,
    drains: drains,
    depth_vs_breadth: answers.i1,
    unit_of_impact: answers.i2,
    invent_spread_defend_repair: answers.i3,
    open_responses: open,
  };
}

async function callClaude(prompt, max_tokens = 1024) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!response.ok) throw new Error(`API ${response.status}`);
  const data = await response.json();
  const text = data.content.filter(c => c.type === 'text').map(c => c.text).join('');
  const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/i, '').trim();
  return JSON.parse(cleaned);
}

async function generateProse(payload) {
  const prompt = `You are an orientation counselor writing a personalized synthesis for a person who completed a deep self-assessment. Voice: literary, honest, mature — like a wise mentor writing a long letter. Specific, not generic. Reference their actual words. No platitudes, no corporate coach-speak, no hedging. Respect the reader's intelligence.

Their profile:
${JSON.stringify(payload, null, 2)}

Return ONLY a JSON object (no markdown fences, no preamble) with these keys:
{
  "narrative": "3 paragraphs, second person ('you'), 220-280 words total. Weave their archetype with their specific drives, talents, and at least TWO direct references to their open_responses. Name what is distinctive about THEIR particular combination — not generic archetype prose. Do not use em-dashes.",
  "one_line": "one sentence (max 22 words), quote-worthy, specific, their essential orientation.",
  "tensions": [{"title": "short", "body": "40-55 words naming a real contradiction in their profile"}, {"title": "short", "body": "40-55 words"}],
  "shadow": [{"title": "short", "body": "40-55 words naming a specific failure mode for THEIR archetype combination"}, {"title": "short", "body": "40-55 words"}]
}

Be concrete. Tensions should cite specific things they ranked or said. Shadow should be how they would betray themselves, not generic warnings.`;
  return callClaude(prompt, 1024);
}

async function generatePlan(payload) {
  const stageNote = payload.stage === 'student'
    ? 'They are a student — include majors, minors, internships, graduate paths.'
    : payload.stage === 'early-career'
    ? 'Early career — include first-job shapes, companies, graduate programs if relevant.'
    : payload.stage === 'mid-career'
    ? 'Mid-career — include lateral moves, adjacent fields, leadership paths.'
    : payload.stage === 'transition'
    ? 'They are in transition — include bridge roles, skill-pivot paths, low-risk re-entry points.'
    : 'Any stage — be concrete about roles and paths.';

  const prompt = `You are writing the actionable section of a personalized orientation report. Every item must be specific to THIS person's profile. No generic advice. ${stageNote}

Profile:
${JSON.stringify(payload, null, 2)}

Return ONLY a JSON object (no markdown fences, no preamble):
{
  "fields": [{"title": "specific field or role", "body": "35-50 words on why it fits THEM specifically"}, ... 4 items],
  "experiments": [{"title": "concrete action", "body": "30-45 words", "horizon": "30 days|60 days|90 days"}, ... 4 items, mix of horizons],
  "say_no": ["short sentence, max 16 words", ... 5 items — concrete things THIS person should decline, walk away from, or stop explaining, derived from their drains and non_negotiables and avoided-but-theirs answers],
  "reading": ["Title — Author (reason in under 10 words)", ... 3 items specific to their profile]
}

Be bold. Name real fields and real titles. No hedging.`;
  return callClaude(prompt, 1024);
}

// ---------- GENERATING / ERROR ----------

function GeneratingScreen({ phase }) {
  const msgs = {
    prose: 'Reading your answers, finding the pattern, drafting the portrait',
    plan: 'Building your fields, experiments, and what to say no to',
  };
  return (
    <div className="max-w-xl mx-auto px-6 py-32 oq-fadein text-center">
      <div className="text-xs tracking-widest oq-muted uppercase mb-8">Synthesizing</div>
      <h2 className="oq-serif text-3xl md:text-4xl mb-6" style={{ fontWeight: 400 }}>
        {phase === 'prose' ? 'Drafting the portrait' : 'Drawing the map'}
      </h2>
      <p className="oq-serif italic text-lg oq-muted mb-8">{msgs[phase] || 'Working'}</p>
      <div className="oq-pulse oq-serif text-3xl oq-accent">
        <span>·</span><span>·</span><span>·</span>
      </div>
      <p className="text-xs oq-muted mt-12">This usually takes 20 to 40 seconds.</p>
    </div>
  );
}

function ErrorScreen({ error, onRetry, onSkipToBasic }) {
  return (
    <div className="max-w-xl mx-auto px-6 py-24 oq-fadein text-center">
      <div className="text-xs tracking-widest oq-muted uppercase mb-6">Synthesis interrupted</div>
      <h2 className="oq-serif text-3xl mb-6" style={{ fontWeight: 400 }}>The personalized report could not be generated.</h2>
      <p className="oq-muted mb-8 text-sm">{error}</p>
      <div className="flex gap-3 justify-center flex-wrap">
        <button onClick={onRetry} className="oq-btn-primary px-6 py-3 text-xs tracking-wider uppercase">Try again</button>
        <button onClick={onSkipToBasic} className="oq-btn-ghost px-6 py-3 text-xs tracking-wider uppercase">See basic version</button>
      </div>
    </div>
  );
}

// ---------- RESULTS ----------

function Results({ answers, onRestart }) {
  const scores = useMemo(() => score(answers), [answers]);
  const archetypes = useMemo(() => matchArchetypes(scores), [scores]);
  const primary = archetypes[0];
  const secondary = archetypes[1];
  const compass = useMemo(() => computeCompass(scores, answers), [scores, answers]);

  const topDrives = topN(scores.drives, 5);
  const topTalents = topN(scores.talents, 5);
  const topValues = topN(scores.values, 5);
  const topProblems = topN(scores.problems, 5);

  const [synthesis, setSynthesis] = useState(null);
  const [phase, setPhase] = useState('loading'); // loading | prose | plan | done | error | basic
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get('orientation-synthesis-v2');
        if (r?.value) { setSynthesis(JSON.parse(r.value)); setPhase('done'); return; }
      } catch {}
      runGeneration();
    })();
    // eslint-disable-next-line
  }, []);

  const runGeneration = async () => {
    setError('');
    setPhase('prose');
    try {
      const payload = buildProfilePayload(answers, scores, archetypes);
      const prose = await generateProse(payload);
      setPhase('plan');
      const plan = await generatePlan(payload);
      const full = { ...prose, ...plan };
      setSynthesis(full);
      try { await window.storage.set('orientation-synthesis-v2', JSON.stringify(full)); } catch {}
      setPhase('done');
    } catch (e) {
      setError(e.message || 'Unknown error');
      setPhase('error');
    }
  };

  if (phase === 'loading' || phase === 'prose' || phase === 'plan') return <GeneratingScreen phase={phase} />;
  if (phase === 'error') return <ErrorScreen error={error} onRetry={runGeneration} onSkipToBasic={() => setPhase('basic')} />;

  const s = synthesis || {};
  const driveMax = Math.max(...topDrives.map(([_, v]) => v), 1);
  const talentMax = Math.max(...topTalents.map(([_, v]) => v), 1);
  const name = answers._name;
  const dateStr = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  const Bar = ({ value, max, label }) => (
    <div className="mb-3 oq-avoid-break">
      <div className="flex justify-between items-baseline mb-1">
        <div className="oq-serif text-base">{label}</div>
      </div>
      <div className="oq-bar h-1 w-full">
        <div className="oq-bar-fill h-1" style={{ width: `${Math.max(6, (value / max) * 100)}%` }} />
      </div>
    </div>
  );

  const Quote = ({ label, text }) => text ? (
    <blockquote className="oq-paper-edge pl-5 py-1 oq-avoid-break">
      <div className="text-xs oq-muted uppercase tracking-wide mb-1">{label}</div>
      <p className="oq-serif text-lg italic leading-relaxed">{text}</p>
    </blockquote>
  ) : null;

  return (
    <div className="oq-fadein">
      {/* ===== COVER ===== */}
      <div className="oq-cover max-w-3xl mx-auto px-6 py-20 min-h-screen flex flex-col">
        <div className="flex justify-between items-start mb-20 text-xs tracking-widest oq-muted uppercase">
          <span>An Orientation</span>
          <span>{dateStr}</span>
        </div>
        <div className="flex-1 flex flex-col justify-center">
          <div className="oq-serif italic text-lg oq-muted mb-4">
            {name ? `Prepared for ${name}` : 'A personal synthesis'}
          </div>
          <h1 className="oq-serif leading-none mb-8" style={{ fontWeight: 400, fontSize: 'clamp(3rem, 8vw, 6rem)' }}>
            {primary.name}
          </h1>
          <p className="oq-serif italic text-2xl md:text-3xl oq-accent mb-12 leading-snug">
            {s.one_line || primary.tag}
          </p>
          <div className="oq-divider mb-12" />
          <Compass x={compass.x} y={compass.y} size={300} />
          <p className="oq-serif italic oq-muted text-center mt-6">{quadrantWords(compass.x, compass.y)}</p>
        </div>
        <div className="text-xs oq-muted mt-20 flex justify-between">
          <span>Reflection, not diagnosis.</span>
          <span className="oq-serif italic">§ I \u2014 Portrait</span>
        </div>
      </div>

      {/* ===== NARRATIVE ===== */}
      <div className="oq-page-break max-w-2xl mx-auto px-6 py-16">
        <div className="mb-12">
          <div className="oq-section-num mb-3 tracking-widest">§ II</div>
          <h2 className="oq-serif text-4xl md:text-5xl mb-2" style={{ fontWeight: 400 }}>The portrait</h2>
          <p className="oq-serif italic oq-muted">Your shape, in sentences.</p>
        </div>
        {s.narrative ? (
          <div className="oq-serif-drop oq-serif text-lg leading-relaxed" style={{ fontWeight: 400 }}>
            {s.narrative.split('\n\n').map((p, i) => (
              <p key={i} className={i === 0 ? '' : 'mt-5'}>{p}</p>
            ))}
          </div>
        ) : (
          <div className="oq-serif text-lg leading-relaxed">
            <p>{primary.blurb}</p>
            {secondary && <p className="mt-5 oq-muted italic">With strong shading of {secondary.name} — {secondary.tag.toLowerCase()}</p>}
          </div>
        )}
      </div>

      {/* ===== SCORING DETAIL ===== */}
      <div className="oq-page-break max-w-2xl mx-auto px-6 py-16">
        <div className="mb-12">
          <div className="oq-section-num mb-3 tracking-widest">§ III</div>
          <h2 className="oq-serif text-4xl md:text-5xl mb-2" style={{ fontWeight: 400 }}>The anatomy</h2>
          <p className="oq-serif italic oq-muted">What you are made of, measured.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-10 mb-12">
          <div>
            <div className="text-xs tracking-widest uppercase oq-muted mb-4">Dominant drives</div>
            {topDrives.map(([k, v]) => <Bar key={k} value={Math.max(0, v)} max={driveMax} label={DRIVE_LABELS[k]} />)}
          </div>
          <div>
            <div className="text-xs tracking-widest uppercase oq-muted mb-4">Natural talents</div>
            {topTalents.map(([k, v]) => <Bar key={k} value={Math.max(0, v)} max={talentMax} label={TALENT_LABELS[k]} />)}
          </div>
        </div>
        <div className="mb-10">
          <div className="text-xs tracking-widest uppercase oq-muted mb-4">Core values</div>
          <div className="flex flex-wrap gap-2">
            {topValues.filter(([_, v]) => v > 0).map(([k], i) => (
              <div key={k} className="oq-card px-4 py-2 flex items-center gap-3">
                <span className="oq-serif oq-accent text-xl">{i + 1}</span>
                <span className="oq-serif text-base">{VALUE_LABELS[k]}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="text-xs tracking-widest uppercase oq-muted mb-4">Problem domains that pull you</div>
          <ol className="space-y-2">
            {topProblems.filter(([_, v]) => v > 0).map(([k], i) => (
              <li key={k} className="flex items-baseline gap-4">
                <span className="oq-serif oq-accent text-xl" style={{ minWidth: '24px' }}>{i + 1}</span>
                <span className="oq-serif text-lg">{PROBLEM_LABELS[k]}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* ===== TENSIONS & SHADOW ===== */}
      {(s.tensions?.length || s.shadow?.length) && (
        <div className="oq-page-break max-w-2xl mx-auto px-6 py-16">
          <div className="mb-12">
            <div className="oq-section-num mb-3 tracking-widest">§ IV</div>
            <h2 className="oq-serif text-4xl md:text-5xl mb-2" style={{ fontWeight: 400 }}>The tensions</h2>
            <p className="oq-serif italic oq-muted">Where your profile argues with itself \u2014 and where you might betray yourself.</p>
          </div>
          {s.tensions?.length > 0 && (
            <div className="mb-12">
              <div className="text-xs tracking-widest uppercase oq-muted mb-5">Contradictions to hold</div>
              <div className="space-y-5">
                {s.tensions.map((t, i) => (
                  <div key={i} className="oq-card p-5 oq-avoid-break">
                    <div className="oq-serif text-xl mb-2 oq-accent" style={{ fontWeight: 500 }}>{t.title}</div>
                    <p className="leading-relaxed">{t.body}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {s.shadow?.length > 0 && (
            <div>
              <div className="text-xs tracking-widest uppercase oq-muted mb-5">Shadow · failure modes</div>
              <div className="space-y-5">
                {s.shadow.map((t, i) => (
                  <div key={i} className="oq-card p-5 oq-avoid-break" style={{ borderLeftWidth: '3px', borderLeftColor: '#B04A22' }}>
                    <div className="oq-serif text-xl mb-2" style={{ fontWeight: 500 }}>{t.title}</div>
                    <p className="leading-relaxed">{t.body}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===== FIELDS ===== */}
      {s.fields?.length > 0 && (
        <div className="oq-page-break max-w-2xl mx-auto px-6 py-16">
          <div className="mb-12">
            <div className="oq-section-num mb-3 tracking-widest">§ V</div>
            <h2 className="oq-serif text-4xl md:text-5xl mb-2" style={{ fontWeight: 400 }}>Fields to investigate</h2>
            <p className="oq-serif italic oq-muted">Specific paths fitted to your specific shape.</p>
          </div>
          <div className="space-y-6">
            {s.fields.map((f, i) => (
              <div key={i} className="flex gap-5 oq-avoid-break">
                <div className="oq-serif oq-accent text-2xl" style={{ minWidth: '48px' }}>{String(i + 1).padStart(2, '0')}</div>
                <div>
                  <div className="oq-serif text-xl mb-1" style={{ fontWeight: 500 }}>{f.title}</div>
                  <p className="leading-relaxed">{f.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== EXPERIMENTS ===== */}
      {s.experiments?.length > 0 && (
        <div className="oq-page-break max-w-2xl mx-auto px-6 py-16">
          <div className="mb-12">
            <div className="oq-section-num mb-3 tracking-widest">§ VI</div>
            <h2 className="oq-serif text-4xl md:text-5xl mb-2" style={{ fontWeight: 400 }}>Experiments</h2>
            <p className="oq-serif italic oq-muted">Low-cost, reversible, in the next 90 days. Pick one.</p>
          </div>
          <div className="space-y-5">
            {s.experiments.map((e, i) => (
              <div key={i} className="oq-card p-5 oq-avoid-break">
                <div className="flex items-baseline justify-between mb-2">
                  <div className="oq-serif text-xl" style={{ fontWeight: 500 }}>{e.title}</div>
                  <div className="text-xs tracking-widest uppercase oq-accent">{e.horizon}</div>
                </div>
                <p className="leading-relaxed">{e.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== SAY NO + READING ===== */}
      {(s.say_no?.length || s.reading?.length) && (
        <div className="oq-page-break max-w-2xl mx-auto px-6 py-16">
          <div className="mb-12">
            <div className="oq-section-num mb-3 tracking-widest">§ VII</div>
            <h2 className="oq-serif text-4xl md:text-5xl mb-2" style={{ fontWeight: 400 }}>Edges</h2>
            <p className="oq-serif italic oq-muted">What to decline. What to read next.</p>
          </div>
          {s.say_no?.length > 0 && (
            <div className="mb-12">
              <div className="text-xs tracking-widest uppercase oq-muted mb-4">What to say no to</div>
              <ul className="space-y-3">
                {s.say_no.map((n, i) => (
                  <li key={i} className="flex items-start gap-3 oq-serif text-lg leading-relaxed">
                    <span className="oq-accent" style={{ marginTop: '0.3em' }}>×</span>
                    <span>{n}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {s.reading?.length > 0 && (
            <div>
              <div className="text-xs tracking-widest uppercase oq-muted mb-4">Reading for your shape</div>
              <ul className="space-y-2 oq-serif text-lg">
                {s.reading.map((r, i) => <li key={i} className="leading-relaxed">— {r}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* ===== OWN WORDS ===== */}
      <div className="oq-page-break max-w-2xl mx-auto px-6 py-16">
        <div className="mb-12">
          <div className="oq-section-num mb-3 tracking-widest">§ VIII</div>
          <h2 className="oq-serif text-4xl md:text-5xl mb-2" style={{ fontWeight: 400 }}>Your own words</h2>
          <p className="oq-serif italic oq-muted">Returned to you. Read them again, slowly.</p>
        </div>
        <div className="space-y-6">
          <Quote label="Your obituary" text={answers.l1} />
          <Quote label="If you could not fail" text={answers.l6} />
          <Quote label="What you circle" text={answers.r1} />
          <Quote label="What you are avoiding" text={answers.r3} />
          <Quote label="What people thank you for" text={answers.r2} />
          <Quote label="What is effortless for you" text={answers.t_effortless} />
          <Quote label="Where you lose time" text={answers.e_flow} />
          <Quote label="The problem that keeps finding you" text={answers.p2} />
          <Quote label="A life that feels like a template" text={answers.l3} />
          <Quote label="What you would ask a wise stranger" text={answers.r4} />
        </div>
      </div>

      {/* ===== SUMMARY CARD ===== */}
      <div className="oq-page-break max-w-2xl mx-auto px-6 py-16">
        <div className="oq-card p-8 md:p-10 oq-avoid-break">
          <div className="text-xs tracking-widest uppercase oq-muted mb-6 text-center">One-page summary</div>
          <h2 className="oq-serif text-4xl md:text-5xl mb-3 text-center oq-accent" style={{ fontWeight: 400 }}>{primary.name}</h2>
          <p className="oq-serif italic text-center text-lg mb-8">{s.one_line || primary.tag}</p>
          <div className="oq-divider mb-8" />
          <div className="grid md:grid-cols-2 gap-8 text-sm">
            <div>
              <div className="text-xs tracking-widest uppercase oq-muted mb-2">Top drives</div>
              <div className="oq-serif text-base">{topDrives.slice(0, 3).map(([k]) => DRIVE_LABELS[k].split(' ')[0]).join(' · ')}</div>
            </div>
            <div>
              <div className="text-xs tracking-widest uppercase oq-muted mb-2">Top talents</div>
              <div className="oq-serif text-base">{topTalents.slice(0, 3).map(([k]) => TALENT_LABELS[k]).join(' · ')}</div>
            </div>
            <div>
              <div className="text-xs tracking-widest uppercase oq-muted mb-2">Core values</div>
              <div className="oq-serif text-base">{topValues.slice(0, 3).filter(([_, v]) => v > 0).map(([k]) => VALUE_LABELS[k]).join(' · ')}</div>
            </div>
            <div>
              <div className="text-xs tracking-widest uppercase oq-muted mb-2">Domains</div>
              <div className="oq-serif text-base">{topProblems.slice(0, 3).filter(([_, v]) => v > 0).map(([k]) => PROBLEM_LABELS[k].split(' ')[0]).join(' · ')}</div>
            </div>
          </div>
          {s.experiments?.[0] && (
            <div className="mt-8 pt-8 border-t oq-border">
              <div className="text-xs tracking-widest uppercase oq-muted mb-2">Next experiment ({s.experiments[0].horizon})</div>
              <div className="oq-serif text-lg">{s.experiments[0].title}</div>
            </div>
          )}
        </div>
      </div>

      {/* ===== FOOTER / ACTIONS ===== */}
      <div className="oq-no-print max-w-2xl mx-auto px-6 py-16">
        <div className="oq-divider mb-8" />
        <div className="flex flex-wrap gap-3 mb-6">
          <button onClick={() => window.print()} className="oq-btn-primary px-6 py-3 text-xs tracking-wider uppercase">Print / Save as PDF</button>
          <button onClick={runGeneration} className="oq-btn-ghost px-6 py-3 text-xs tracking-wider uppercase">Regenerate</button>
          <button onClick={onRestart} className="oq-btn-ghost px-6 py-3 text-xs tracking-wider uppercase">Start over</button>
        </div>
        <p className="text-xs oq-muted italic">
          This synthesis is a mirror built from a single sitting. Return to it in a week. Note what you agree with, what bristles, and what you had not admitted yet. This is not a diagnostic or a prescription; it is a reflection tool.
        </p>
      </div>
    </div>
  );
}

// ---------- MAIN ----------

function Intake({ answers, onSubmit }) {
  const [name, setName] = useState(answers._name || '');
  const [stage, setStage] = useState(answers._stage || '');
  return (
    <div className="max-w-xl mx-auto px-6 py-20 oq-fadein">
      <div className="text-xs tracking-widest oq-muted uppercase mb-6">Before we begin</div>
      <h2 className="oq-serif text-4xl md:text-5xl mb-4" style={{ fontWeight: 400 }}>A moment about you.</h2>
      <p className="oq-serif italic oq-muted mb-10 text-lg">Both are optional. Both make the synthesis more yours.</p>

      <div className="mb-8">
        <label className="text-xs tracking-widest uppercase oq-muted mb-3 block">Your name (or what you want the report addressed to)</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Optional"
          className="oq-textarea w-full px-4 py-3 text-base"
        />
      </div>

      <div className="mb-10">
        <label className="text-xs tracking-widest uppercase oq-muted mb-3 block">Where are you right now?</label>
        <div className="space-y-2">
          {[
            { id: 'student', label: 'Student — deciding a field, major, or first path' },
            { id: 'early-career', label: 'Early career — first few years of working life' },
            { id: 'mid-career', label: 'Mid-career — established, considering what\u2019s next' },
            { id: 'transition', label: 'In transition — between things, rebuilding' },
            { id: 'other', label: 'Other / prefer not to say' },
          ].map(o => (
            <button key={o.id} onClick={() => setStage(o.id)}
              className={`oq-opt w-full text-left px-5 py-3 ${stage === o.id ? 'selected' : ''}`}>
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={() => onSubmit({ name: name.trim(), stage })}
        className="oq-btn-primary px-8 py-4 text-sm tracking-wider uppercase">
        Begin the quiz
      </button>
    </div>
  );
}

export default function OrientationQuiz() {
  const [screen, setScreen] = useState('intro'); // intro | section_intro | quiz | results
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [seenSections, setSeenSections] = useState({});

  // Load saved state
  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get('orientation-quiz-v1');
        if (r?.value) {
          const s = JSON.parse(r.value);
          setAnswers(s.answers || {});
          setCurrentIdx(s.currentIdx || 0);
          setScreen(s.screen || 'intro');
          setSeenSections(s.seenSections || {});
        }
      } catch (e) { /* first run */ }
      setLoaded(true);
    })();
  }, []);

  // Persist
  useEffect(() => {
    if (!loaded) return;
    (async () => {
      try {
        await window.storage.set('orientation-quiz-v1',
          JSON.stringify({ answers, currentIdx, screen, seenSections }));
      } catch (e) {}
    })();
  }, [answers, currentIdx, screen, seenSections, loaded]);

  const hasProgress = Object.keys(answers).length > 0;

  const start = () => {
    setCurrentIdx(0);
    setScreen('intake');
  };

  const beginQuiz = ({ name, stage }) => {
    const updated = { ...answers, _name: name, _stage: stage };
    setAnswers(updated);
    const firstSec = Q[0].section;
    if (!seenSections[firstSec]) {
      setSeenSections({ ...seenSections, [firstSec]: true });
      setScreen('section_intro');
    } else {
      setScreen('quiz');
    }
  };

  const reset = async () => {
    try { await window.storage.delete('orientation-synthesis-v2'); } catch {}
    setAnswers({});
    setCurrentIdx(0);
    setSeenSections({});
    setScreen('intro');
  };

  const setAns = (qid, v) => setAnswers(a => ({ ...a, [qid]: v }));

  const next = () => {
    if (currentIdx >= Q.length - 1) {
      setScreen('results');
      return;
    }
    const nextIdx = currentIdx + 1;
    const nextQ = Q[nextIdx];
    const currSec = Q[currentIdx].section;
    if (nextQ.section !== currSec && !seenSections[nextQ.section]) {
      setSeenSections({ ...seenSections, [nextQ.section]: true });
      setCurrentIdx(nextIdx);
      setScreen('section_intro');
    } else {
      setCurrentIdx(nextIdx);
    }
  };

  const prev = () => {
    if (currentIdx > 0) setCurrentIdx(currentIdx - 1);
  };

  const jumpToSection = (secId) => {
    const idx = Q.findIndex(q => q.section === secId);
    if (idx >= 0) {
      setCurrentIdx(idx);
      setScreen('quiz');
    }
  };

  if (!loaded) {
    return (
      <div className="oq-root min-h-screen flex items-center justify-center">
        <style>{STYLES}</style>
        <div className="oq-serif italic oq-muted">Loading…</div>
      </div>
    );
  }

  return (
    <div className="oq-root min-h-screen">
      <style>{STYLES}</style>

      {screen === 'intro' && <Intro onStart={start} hasProgress={hasProgress} onReset={reset} />}

      {screen === 'intake' && <Intake answers={answers} onSubmit={beginQuiz} />}

      {screen === 'section_intro' && (
        <SectionIntro
          section={SECTIONS.find(s => s.id === Q[currentIdx].section)}
          onNext={() => setScreen('quiz')}
        />
      )}

      {screen === 'quiz' && (() => {
        const q = Q[currentIdx];
        const sectionObj = SECTIONS.find(s => s.id === q.section);
        const qInSection = Q.filter(x => x.section === q.section);
        const qSecIdx = qInSection.findIndex(x => x.id === q.id);
        const globalProgress = ((currentIdx + 1) / Q.length) * 100;
        const v = answers[q.id];
        const answered = isAnswered(q, v);

        return (
          <div>
            {/* Top bar */}
            <div className="sticky top-0 z-10 oq-root border-b oq-border" style={{ backdropFilter: 'blur(8px)', background: 'rgba(244, 239, 227, 0.95)' }}>
              <div className="max-w-3xl mx-auto px-6 py-4">
                <div className="flex justify-between items-center mb-2 text-xs">
                  <div className="oq-muted tracking-widest uppercase">{sectionObj.title}</div>
                  <div className="oq-muted">{currentIdx + 1} / {Q.length}</div>
                </div>
                <div className="oq-progress-track h-0.5 w-full">
                  <div className="oq-progress-fill h-0.5" style={{ width: `${globalProgress}%` }} />
                </div>
              </div>
            </div>

            {/* Question */}
            <div className="max-w-2xl mx-auto px-6 py-12 oq-fadein" key={q.id}>
              <div className="text-xs oq-muted tracking-widest uppercase mb-8">
                Question {qSecIdx + 1} of {qInSection.length} · {sectionObj.title.split('. ')[1]}
              </div>
              <QuestionView q={q} value={v} onChange={(val) => setAns(q.id, val)} />

              <div className="mt-12 flex justify-between items-center gap-4">
                <button onClick={prev} disabled={currentIdx === 0}
                  className="oq-btn-ghost px-5 py-3 text-xs tracking-wider uppercase">
                  Back
                </button>
                <div className="flex-1 oq-rule" />
                <button onClick={next} disabled={!answered}
                  className="oq-btn-primary px-8 py-3 text-xs tracking-wider uppercase"
                  style={{ opacity: answered ? 1 : 0.4, cursor: answered ? 'pointer' : 'not-allowed' }}>
                  {currentIdx === Q.length - 1 ? 'See synthesis' : 'Next'}
                </button>
              </div>

              {/* Section nav */}
              <div className="mt-16 pt-8 border-t oq-border">
                <div className="text-xs oq-muted tracking-widest uppercase mb-4">Jump to section</div>
                <div className="flex flex-wrap gap-2">
                  {SECTIONS.map(s => {
                    const secQs = Q.filter(x => x.section === s.id);
                    const answeredCount = secQs.filter(x => isAnswered(x, answers[x.id]) && answers[x.id] !== undefined).length;
                    const totalCount = secQs.filter(x => x.type !== 'text').length + secQs.filter(x => x.type === 'text' && answers[x.id]).length;
                    return (
                      <button key={s.id} onClick={() => jumpToSection(s.id)}
                        className={`text-xs px-3 py-1.5 border oq-border ${s.id === q.section ? 'oq-btn-primary' : 'oq-btn-ghost'}`}
                        style={{ opacity: s.id === q.section ? 1 : 0.7 }}>
                        {s.title.split('. ')[0]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {screen === 'results' && <Results answers={answers} onRestart={reset} />}
    </div>
  );
}
