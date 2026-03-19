// ============================================================
// GAME DATA
// ============================================================

const ANGLES = {
  EVENT: {
    id: 'EVENT',
    label: 'Event-Angled',
    color: '#2c5f2e',
    points: 8,
    description: 'Focuses on what happened'
  },
  HUMAN: {
    id: 'HUMAN',
    label: 'Human-Angled',
    color: '#8b1a1a',
    points: 10,
    description: 'Centers on a person\'s story'
  },
  ISSUE: {
    id: 'ISSUE',
    label: 'Issue-Angled',
    color: '#1a3a5c',
    points: 12,
    description: 'Highlights a broader problem'
  },
  INDIGENOUS: {
    id: 'INDIGENOUS',
    label: 'Indigenous Story',
    color: '#5c3d1a',
    points: 14,
    description: 'Roots in cultural narrative'
  },
  FEATURE: {
    id: 'FEATURE',
    label: 'Feature-Angled',
    color: '#3d1a5c',
    points: 9,
    description: 'In-depth storytelling focus'
  }
};

const ARTICLE_SECTIONS = ['HEADLINE', 'LEAD', 'SUPPORTING LEAD', 'BODY', 'ADDITIONAL INFORMATION'];

const SECTION_IDEAL = {
  'HEADLINE': { accuracy: 0.9, relevance: 0.8, impact: 0.7, clarity: 0.9 },
  'LEAD': { accuracy: 0.8, relevance: 0.9, impact: 0.9, clarity: 0.8 },
  'SUPPORTING LEAD': { accuracy: 0.8, relevance: 0.8, impact: 0.7, clarity: 0.7 },
  'BODY': { accuracy: 0.7, relevance: 0.7, impact: 0.6, clarity: 0.6 },
  'ADDITIONAL INFORMATION': { accuracy: 0.6, relevance: 0.6, impact: 0.5, clarity: 0.6 }
};

// ============================================================
// PRESS CONFERENCES
// ============================================================

const PRESS_CONFERENCES = {
  application: {
    id: 'application',
    title: 'TorchPoint Publication Drive',
    topic: 'School canteen price hike sparks student concern',
    characters: {
      moderator: { name: 'Ms. Reyes', role: 'Faculty Adviser', portrait: '👩‍🏫' },
      speaker1: { name: 'Principal Aquino', role: 'School Principal', portrait: '👨‍💼' },
      speaker2: { name: 'Cathy Dizon', role: 'Student Council President', portrait: '👧' },
      reporter: { name: 'Canteen Manager Lola Rosa', role: 'Canteen Vendor', portrait: '👵' }
    },
    dialogue: [
      { speaker: 'moderator', text: 'Good morning, everyone. Today\'s presscon covers the recent canteen price adjustments. We have Principal Aquino, Student Council President Cathy Dizon, and canteen manager Lola Rosa with us.' },
      { speaker: 'speaker1', text: 'The administration had no choice but to approve the price adjustments. The cost of goods has risen significantly — rice alone is up 40% from last year.' },
      { speaker: 'speaker2', text: 'Students are frustrated. A regular meal used to cost ₱25. Now it\'s ₱45. Many classmates skip lunch because they can\'t afford it anymore.' },
      { speaker: 'reporter', text: 'I\'ve been running this canteen for 12 years. Believe me, I don\'t want to raise prices. But my suppliers raised theirs. I can\'t absorb the loss forever.' },
      { speaker: 'speaker1', text: 'We are exploring a subsidized meal program for financial aid scholars. Details are still being finalized with the PTA.' },
      { speaker: 'speaker2', text: 'The StuCo is launching a feeding drive next week. We\'re asking alumni to donate. It\'s not a solution — it\'s a band-aid. We need real policy change.' },
      { speaker: 'moderator', text: 'We now open the floor for questions from the press.' }
    ],
    qa: [
      {
        question: 'How many students are affected by the price hike?',
        answer: 'Approximately 800 out of 1,200 enrolled students buy from the canteen daily, according to Lola Rosa\'s estimates.',
        angle: 'EVENT', accuracy: 0.85, relevance: 0.9, impact: 0.7, clarity: 0.8
      },
      {
        question: 'When exactly did the prices change?',
        answer: 'The new price list was posted on June 3, the first week of school, with no prior announcement to students.',
        angle: 'EVENT', accuracy: 0.9, relevance: 0.8, impact: 0.75, clarity: 0.9
      },
      {
        question: 'Can you share the story of a student who was directly affected?',
        answer: 'Grade 10 student Marco Bautista said he now brings only ₱20 to school. "I just drink water at lunch," he told us.',
        angle: 'HUMAN', accuracy: 0.8, relevance: 0.85, impact: 0.95, clarity: 0.85
      },
      {
        question: 'How does Lola Rosa feel about the pressure from students?',
        answer: '"It hurts me too," she said, visibly emotional. "These kids are like my apos. But I also have a family to feed."',
        angle: 'HUMAN', accuracy: 0.75, relevance: 0.8, impact: 0.9, clarity: 0.8
      },
      {
        question: 'Is the price hike a sign of deeper systemic problems in school funding?',
        answer: 'Principal Aquino admitted the school\'s budget from DepEd has not increased in three years despite rising operational costs.',
        angle: 'ISSUE', accuracy: 0.85, relevance: 0.85, impact: 0.9, clarity: 0.8
      },
      {
        question: 'What policy changes are being demanded by students?',
        answer: 'The StuCo is formally requesting a price cap ordinance and a school feeding program to be included in the annual school improvement plan.',
        angle: 'ISSUE', accuracy: 0.9, relevance: 0.9, impact: 0.85, clarity: 0.85
      },
      {
        question: 'Are there any traditional or community-based solutions being considered?',
        answer: 'A teacher suggested reviving the school garden program, a tradition from the 1980s, to grow vegetables for the canteen.',
        angle: 'INDIGENOUS', accuracy: 0.7, relevance: 0.75, impact: 0.8, clarity: 0.75
      },
      {
        question: 'What is the broader community impact beyond the school?',
        answer: 'Several students from nearby barangays rely on the school canteen as their only guaranteed meal. Local DSWD has not been contacted yet.',
        angle: 'FEATURE', accuracy: 0.8, relevance: 0.85, impact: 0.88, clarity: 0.8
      }
    ],
    notes: [
      { id: 'n1', text: 'Canteen prices rose from ₱25 to ₱45 per meal starting June 3', angle: 'EVENT', accuracy: 0.9, relevance: 0.85, impact: 0.7, clarity: 0.9 },
      { id: 'n2', text: '800 of 1,200 students buy from canteen daily — majority affected', angle: 'EVENT', accuracy: 0.85, relevance: 0.9, impact: 0.75, clarity: 0.85 },
      { id: 'n3', text: 'Student Cathy Dizon: "Many classmates skip lunch because they can\'t afford it"', angle: 'HUMAN', accuracy: 0.8, relevance: 0.85, impact: 0.95, clarity: 0.85 },
      { id: 'n4', text: 'Lola Rosa (vendor): "I\'ve been here 12 years. I don\'t want to raise prices but my suppliers did."', angle: 'HUMAN', accuracy: 0.75, relevance: 0.8, impact: 0.88, clarity: 0.8 },
      { id: 'n5', text: 'DepEd budget unchanged for 3 years despite rising school costs', angle: 'ISSUE', accuracy: 0.9, relevance: 0.85, impact: 0.9, clarity: 0.8 },
      { id: 'n6', text: 'StuCo demands price cap and feeding program in School Improvement Plan', angle: 'ISSUE', accuracy: 0.85, relevance: 0.9, impact: 0.85, clarity: 0.85 },
    ]
  },

  dspc: {
    id: 'dspc',
    title: 'District SPC Press Conference',
    topic: 'Flash floods displace 300 families in coastal barangays',
    characters: {
      moderator: { name: 'Mr. Santos', role: 'MDRRMO Head', portrait: '👨‍💼' },
      speaker1: { name: 'Mayor Villanueva', role: 'Municipal Mayor', portrait: '👨‍⚖️' },
      speaker2: { name: 'Nena Ramos', role: 'Displaced Resident', portrait: '👩' },
      reporter: { name: 'Dr. Chua', role: 'Health Officer', portrait: '👩‍⚕️' }
    },
    dialogue: [
      { speaker: 'moderator', text: 'This presscon addresses last Tuesday\'s flooding that displaced over 300 families across Barangays Sto. Tomas, Libjo, and Calatagbak.' },
      { speaker: 'speaker1', text: 'We declared a state of calamity at 6AM. All evacuation centers are now operational. We have received relief goods from provincial government.' },
      { speaker: 'speaker2', text: 'The water rose so fast. By midnight it was chest-high. We lost everything — furniture, documents, my children\'s school supplies.' },
      { speaker: 'reporter', text: 'We have documented 14 cases of acute gastroenteritis and 3 leptospirosis suspects in the evacuation centers. We are monitoring closely.' },
      { speaker: 'speaker1', text: 'A pre-disaster risk assessment warned about the drainage system in those barangays two years ago. Funding for repairs was delayed.' },
      { speaker: 'speaker2', text: 'Every year this happens. Every year they promise. We are tired of rebuilding. When will there be a permanent solution?' },
      { speaker: 'moderator', text: 'We now open for questions.' }
    ],
    qa: [
      {
        question: 'How many families are in evacuation centers right now?',
        answer: '312 families — approximately 1,400 individuals — are currently housed across 4 evacuation centers as of this morning.',
        angle: 'EVENT', accuracy: 0.9, relevance: 0.9, impact: 0.75, clarity: 0.9
      },
      {
        question: 'What triggered the flooding — rain or drainage failure?',
        answer: 'MDRRMO data shows rainfall was within normal range. Engineers confirm the flooding was primarily caused by clogged and undersized drainage canals.',
        angle: 'EVENT', accuracy: 0.88, relevance: 0.85, impact: 0.8, clarity: 0.85
      },
      {
        question: 'Can Nena share what it\'s like for her children in the evacuation center?',
        answer: '"My youngest hasn\'t stopped crying," Nena said. "She keeps asking when we can go home. I don\'t know what to tell her."',
        angle: 'HUMAN', accuracy: 0.78, relevance: 0.82, impact: 0.95, clarity: 0.85
      },
      {
        question: 'How is this affecting the mental health of residents?',
        answer: 'Dr. Chua noted 20+ residents showing signs of acute stress. No psychosocial support team has been deployed yet.',
        angle: 'HUMAN', accuracy: 0.8, relevance: 0.85, impact: 0.88, clarity: 0.8
      },
      {
        question: 'Who is accountable for the delayed drainage repairs?',
        answer: 'The mayor confirmed funds were allocated in 2022 but diverted to road projects. No official has been held accountable.',
        angle: 'ISSUE', accuracy: 0.88, relevance: 0.9, impact: 0.92, clarity: 0.85
      },
      {
        question: 'Is climate change making flooding worse in this area?',
        answer: 'PAGASA data shows a 30% increase in extreme rainfall events in the province over the past decade.',
        angle: 'ISSUE', accuracy: 0.85, relevance: 0.85, impact: 0.88, clarity: 0.82
      },
      {
        question: 'Did local fishermen have traditional warning signs before the flood?',
        answer: 'Elder fisherman Mang Totoy said old-timers read cloud patterns and bird behavior, signs ignored by younger generations.',
        angle: 'INDIGENOUS', accuracy: 0.75, relevance: 0.75, impact: 0.82, clarity: 0.78
      },
      {
        question: 'What is the long-term community plan to prevent this from repeating?',
        answer: 'The LGU is considering a community relocation program for the most flood-prone areas, but faces resistance from long-time residents.',
        angle: 'FEATURE', accuracy: 0.82, relevance: 0.85, impact: 0.88, clarity: 0.82
      }
    ],
    notes: [
      { id: 'n1', text: '312 families (1,400 individuals) displaced by flash floods on Tuesday night', angle: 'EVENT', accuracy: 0.9, relevance: 0.9, impact: 0.75, clarity: 0.9 },
      { id: 'n2', text: 'Flooding caused by clogged drainage — rainfall was within normal range', angle: 'EVENT', accuracy: 0.88, relevance: 0.85, impact: 0.8, clarity: 0.85 },
      { id: 'n3', text: 'Nena Ramos: "By midnight the water was chest-high. We lost everything."', angle: 'HUMAN', accuracy: 0.8, relevance: 0.85, impact: 0.95, clarity: 0.85 },
      { id: 'n4', text: '14 gastroenteritis cases, 3 leptospirosis suspects — Dr. Chua monitoring', angle: 'HUMAN', accuracy: 0.85, relevance: 0.82, impact: 0.88, clarity: 0.82 },
      { id: 'n5', text: 'Drainage repair funds were diverted in 2022 — risk assessment was ignored', angle: 'ISSUE', accuracy: 0.88, relevance: 0.9, impact: 0.92, clarity: 0.85 },
      { id: 'n6', text: 'PAGASA: 30% increase in extreme rainfall events in province over last decade', angle: 'ISSUE', accuracy: 0.85, relevance: 0.85, impact: 0.88, clarity: 0.82 },
    ]
  },

  dspc_training: {
    id: 'dspc_training',
    title: 'DSPC Training Session',
    topic: 'Youth unemployment hits record high in province',
    characters: {
      moderator: { name: 'Coach Mendoza', role: 'Publication Adviser', portrait: '👨‍🏫' },
      speaker1: { name: 'Gov. Castillo', role: 'Provincial Governor', portrait: '👩‍⚖️' },
      speaker2: { name: 'Jake Reyes', role: 'Out-of-school Youth', portrait: '👦' },
      reporter: { name: 'PESO Director Cruz', role: 'Employment Officer', portrait: '👨‍💼' }
    },
    dialogue: [
      { speaker: 'moderator', text: 'Today\'s training presscon simulates a real District SPC scenario. Listen carefully and take notes strategically. The topic is youth unemployment.' },
      { speaker: 'speaker1', text: 'Our latest data shows 42% of youth aged 18-24 are unemployed or underemployed. This is the highest figure we\'ve recorded in 15 years.' },
      { speaker: 'speaker2', text: 'I graduated with honors but I\'ve been job hunting for 8 months. Most postings require 2 years experience. How can fresh graduates compete?' },
      { speaker: 'reporter', text: 'PESO has facilitated 1,200 job placements this year but demand far outstrips supply. Many youth lack basic employability skills and documentation.' },
      { speaker: 'speaker1', text: 'We are launching a ₱50M livelihood fund for youth-led micro-enterprises. We also partnered with 12 BPO companies to absorb fresh graduates.' },
      { speaker: 'speaker2', text: 'My barkada gave up. Three of them are now working as OFWs even though they never wanted to leave. The system failed us.' },
      { speaker: 'moderator', text: 'Remember — this is training. Identify the strongest angle and build your article around it. Questions are now open.' }
    ],
    qa: [
      {
        question: 'What is the exact unemployment rate breakdown by municipality?',
        answer: 'Talisay has the highest at 48%, followed by Bauan at 44% and Lemery at 39%, per PESO provincial data.',
        angle: 'EVENT', accuracy: 0.9, relevance: 0.88, impact: 0.78, clarity: 0.9
      },
      {
        question: 'When was this data collected and is it reliable?',
        answer: 'Data was gathered through a household survey last March. PESO admits a 12% margin of error due to incomplete barangay-level coverage.',
        angle: 'EVENT', accuracy: 0.85, relevance: 0.82, impact: 0.72, clarity: 0.85
      },
      {
        question: 'Can Jake share how unemployment has affected his family?',
        answer: '"My parents are getting old. I should be the one supporting them now. Instead they\'re still supporting me. It\'s humiliating," Jake said.',
        angle: 'HUMAN', accuracy: 0.78, relevance: 0.85, impact: 0.95, clarity: 0.85
      },
      {
        question: 'How many youth have given up looking for work entirely?',
        answer: 'PESO estimates 15% of unemployed youth are "discouraged workers" — they\'ve stopped applying and aren\'t counted in official figures.',
        angle: 'HUMAN', accuracy: 0.82, relevance: 0.85, impact: 0.9, clarity: 0.82
      },
      {
        question: 'Is the education system partly responsible for this crisis?',
        answer: 'Gov. Castillo: "We have colleges producing thousands of IT graduates but our local economy needs carpenters and electricians more."',
        angle: 'ISSUE', accuracy: 0.85, relevance: 0.9, impact: 0.9, clarity: 0.85
      },
      {
        question: 'What systemic changes are needed beyond the ₱50M fund?',
        answer: 'Experts say skills matching reform, school-to-work transition programs, and local industry development must happen simultaneously.',
        angle: 'ISSUE', accuracy: 0.88, relevance: 0.9, impact: 0.88, clarity: 0.85
      },
      {
        question: 'Are there traditional skills or crafts that could provide sustainable livelihood?',
        answer: 'A local weaving cooperative in Talisay employs 40 youth in traditional buri craft, earning ₱8,000–₱15,000/month.',
        angle: 'INDIGENOUS', accuracy: 0.78, relevance: 0.8, impact: 0.85, clarity: 0.8
      },
      {
        question: 'What does this trend mean for the province\'s future workforce?',
        answer: 'Economists warn of a "lost generation" — youth who miss the critical window of early career development may face lifetime earning deficits.',
        angle: 'FEATURE', accuracy: 0.85, relevance: 0.88, impact: 0.92, clarity: 0.85
      }
    ],
    notes: [
      { id: 'n1', text: '42% of youth aged 18-24 unemployed or underemployed — 15-year high', angle: 'EVENT', accuracy: 0.9, relevance: 0.88, impact: 0.78, clarity: 0.9 },
      { id: 'n2', text: 'Talisay highest at 48% youth unemployment among municipalities', angle: 'EVENT', accuracy: 0.9, relevance: 0.85, impact: 0.75, clarity: 0.88 },
      { id: 'n3', text: 'Jake Reyes (honors grad): "8 months job hunting. Most posts require experience I don\'t have."', angle: 'HUMAN', accuracy: 0.8, relevance: 0.88, impact: 0.95, clarity: 0.85 },
      { id: 'n4', text: '15% of unemployed youth are "discouraged workers" — not counted in official stats', angle: 'HUMAN', accuracy: 0.82, relevance: 0.85, impact: 0.9, clarity: 0.82 },
      { id: 'n5', text: 'Gov: Education mismatch — too many IT grads, not enough skilled trades workers', angle: 'ISSUE', accuracy: 0.85, relevance: 0.9, impact: 0.9, clarity: 0.85 },
      { id: 'n6', text: 'Economists warn of "lost generation" if early career window is missed', angle: 'FEATURE', accuracy: 0.85, relevance: 0.88, impact: 0.92, clarity: 0.85 },
    ]
  },

  division: {
    id: 'division',
    title: 'Division SPC Press Conference',
    topic: 'Mental health crisis among students intensifies post-pandemic',
    characters: {
      moderator: { name: 'Dr. Flores', role: 'Division Superintendent', portrait: '👩‍💼' },
      speaker1: { name: 'Dr. Morales', role: 'Child Psychologist', portrait: '👨‍⚕️' },
      speaker2: { name: 'Aya Cruz', role: 'Grade 11 Student', portrait: '👧' },
      reporter: { name: 'Ms. Tan', role: 'DepEd Mental Health Officer', portrait: '👩‍🏫' }
    },
    dialogue: [
      { speaker: 'moderator', text: 'This Division SPC addresses a growing crisis: student mental health. Data from 47 schools across the division paints a troubling picture.' },
      { speaker: 'speaker1', text: 'We\'ve seen a 67% increase in reported anxiety and depression cases among students since 2020. Only 12% of affected students seek help.' },
      { speaker: 'speaker2', text: 'I had a breakdown during finals last semester. My parents thought I was just being lazy. There\'s nobody at school who really understands.' },
      { speaker: 'reporter', text: 'DepEd Memorandum 2023-031 mandates a guidance counselor per school, but 63% of schools in this division have only one for 1,000+ students.' },
      { speaker: 'speaker1', text: 'The stigma is the biggest barrier. In Filipino culture, mental health struggles are often seen as weakness or lack of faith.' },
      { speaker: 'speaker2', text: 'I almost dropped out. My friends didn\'t know how to help. We need peer support training — students helping students.' },
      { speaker: 'moderator', text: 'The floor is now open for press questions.' }
    ],
    qa: [
      {
        question: 'How many student suicide attempts have been recorded this school year?',
        answer: 'Ms. Tan confirmed 23 recorded suicide attempts across the division this school year — a figure she called "conservative" given underreporting.',
        angle: 'EVENT', accuracy: 0.88, relevance: 0.92, impact: 0.95, clarity: 0.88
      },
      {
        question: 'Which grade levels are most affected?',
        answer: 'Grades 10 and 11 show the highest rates, coinciding with major academic transitions and career decision pressure.',
        angle: 'EVENT', accuracy: 0.85, relevance: 0.88, impact: 0.82, clarity: 0.88
      },
      {
        question: 'What was Aya\'s turning point — what finally helped her?',
        answer: '"A teacher noticed I stopped participating. She texted me privately. That one text changed everything," Aya said, her voice breaking.',
        angle: 'HUMAN', accuracy: 0.78, relevance: 0.85, impact: 0.98, clarity: 0.85
      },
      {
        question: 'How do parents typically react when their child asks for mental health help?',
        answer: 'Dr. Morales: "The most common response we hear from students is: \'My parents said to just pray harder.\' This is both loving and harmful."',
        angle: 'HUMAN', accuracy: 0.8, relevance: 0.88, impact: 0.92, clarity: 0.85
      },
      {
        question: 'Why has DepEd failed to meet its own mandated counselor ratio?',
        answer: 'Ms. Tan admitted budget constraints and shortage of licensed counselors. Only 200 are licensed in the entire province.',
        angle: 'ISSUE', accuracy: 0.88, relevance: 0.9, impact: 0.9, clarity: 0.85
      },
      {
        question: 'Is social media making this worse?',
        answer: 'Dr. Morales cited studies linking 3+ hours of daily social media use to 40% higher depression risk, but stressed it\'s correlation, not causation.',
        angle: 'ISSUE', accuracy: 0.85, relevance: 0.85, impact: 0.85, clarity: 0.82
      },
      {
        question: 'How did Filipino communities traditionally handle mental wellness?',
        answer: 'Anthropologist Dr. Reyes noted pre-colonial bayanihan practices — communal support systems that modern urban life has eroded.',
        angle: 'INDIGENOUS', accuracy: 0.75, relevance: 0.78, impact: 0.82, clarity: 0.78
      },
      {
        question: 'What does this crisis mean for the future of Philippine education?',
        answer: 'Experts warn that an untreated mental health crisis now will produce adults unable to sustain careers or healthy families — a generational ripple effect.',
        angle: 'FEATURE', accuracy: 0.85, relevance: 0.9, impact: 0.95, clarity: 0.85
      }
    ],
    notes: [
      { id: 'n1', text: '67% increase in student anxiety/depression cases since 2020 across division', angle: 'EVENT', accuracy: 0.88, relevance: 0.92, impact: 0.88, clarity: 0.88 },
      { id: 'n2', text: '23 recorded student suicide attempts this school year — likely underreported', angle: 'EVENT', accuracy: 0.88, relevance: 0.92, impact: 0.95, clarity: 0.88 },
      { id: 'n3', text: 'Aya Cruz: "One teacher\'s text changed everything. Nobody else noticed."', angle: 'HUMAN', accuracy: 0.8, relevance: 0.88, impact: 0.98, clarity: 0.85 },
      { id: 'n4', text: 'Dr. Morales: "Parents saying \'pray harder\' is both loving and harmful"', angle: 'HUMAN', accuracy: 0.8, relevance: 0.88, impact: 0.92, clarity: 0.85 },
      { id: 'n5', text: '63% of schools have only 1 counselor for 1,000+ students — DepEd mandate unmet', angle: 'ISSUE', accuracy: 0.88, relevance: 0.9, impact: 0.9, clarity: 0.85 },
      { id: 'n6', text: 'Cultural stigma: mental struggle seen as weakness or lack of faith in Filipino context', angle: 'ISSUE', accuracy: 0.82, relevance: 0.88, impact: 0.88, clarity: 0.82 },
    ]
  },

  rspc: {
    id: 'rspc',
    title: 'Regional SPC Press Conference',
    topic: 'Fisherfolk communities battle illegal fishing and food insecurity',
    characters: {
      moderator: { name: 'Director Bautista', role: 'Regional DepEd Director', portrait: '👨‍💼' },
      speaker1: { name: 'BFAR Rep. Lim', role: 'Bureau of Fisheries', portrait: '👩‍💼' },
      speaker2: { name: 'Mang Celso', role: 'Artisanal Fisherman', portrait: '👴' },
      reporter: { name: 'Mayor Lara', role: 'Coastal Municipality Mayor', portrait: '👩‍⚖️' }
    },
    dialogue: [
      { speaker: 'moderator', text: 'Today\'s regional presscon spotlights the crisis facing coastal communities across CALABARZON as illegal fishing decimates fish stocks and livelihoods.' },
      { speaker: 'speaker1', text: 'BFAR monitoring data shows a 55% decline in small pelagic fish catch over five years. Illegal trawlers are the primary cause, operating mostly at night.' },
      { speaker: 'speaker2', text: 'Before, one night of fishing fed my family for a week. Now I go out three nights and barely earn enough for rice. My son wants to stop schooling to help.' },
      { speaker: 'reporter', text: 'Our municipality has confiscated 14 trawlers this year, but they\'re back in three days with new documents. The system is broken at the top.' },
      { speaker: 'speaker1', text: 'We are deploying 12 additional patrol vessels in the region. We are also strengthening community-based monitoring with fisherfolk organizations.' },
      { speaker: 'speaker2', text: 'My father taught me the fishing grounds by the stars and the currents. Those grounds are now empty. I don\'t know what to teach my son.' },
      { speaker: 'moderator', text: 'This is a landmark issue for the region. Journalists, ask wisely.' }
    ],
    qa: [
      {
        question: 'How many fisherfolk families are directly affected in the region?',
        answer: 'BFAR estimates 45,000 registered artisanal fishing households in CALABARZON, with 70% reporting income drops of over 50%.',
        angle: 'EVENT', accuracy: 0.9, relevance: 0.9, impact: 0.85, clarity: 0.9
      },
      {
        question: 'Which fishing grounds have been most devastated?',
        answer: 'The Verde Island Passage — once called the "center of marine biodiversity" — has shown the steepest decline with 60% fish stock reduction.',
        angle: 'EVENT', accuracy: 0.88, relevance: 0.88, impact: 0.85, clarity: 0.88
      },
      {
        question: 'What does Mang Celso\'s daily life look like now versus five years ago?',
        answer: '"Before, I\'d be home by 4AM with a full boat. Now I come home at 6AM with almost nothing. My wife stopped asking what I caught."',
        angle: 'HUMAN', accuracy: 0.78, relevance: 0.88, impact: 0.98, clarity: 0.88
      },
      {
        question: 'How is this affecting the children of fisherfolk families?',
        answer: 'A study by UP Visayas found 1 in 3 children from fisherfolk families now shows signs of food insecurity, affecting school performance.',
        angle: 'HUMAN', accuracy: 0.85, relevance: 0.9, impact: 0.95, clarity: 0.88
      },
      {
        question: 'Why are illegal trawlers able to operate with impunity?',
        answer: 'Mayor Lara alleged that some patrol officers are paid off by trawler syndicates. "Everyone knows. Nobody acts," she said.',
        angle: 'ISSUE', accuracy: 0.85, relevance: 0.92, impact: 0.95, clarity: 0.88
      },
      {
        question: 'What international laws or agreements are being violated?',
        answer: 'The trawling operations violate UNCLOS provisions and the Philippine Fisheries Code, but enforcement remains weak due to jurisdictional confusion.',
        angle: 'ISSUE', accuracy: 0.88, relevance: 0.88, impact: 0.9, clarity: 0.85
      },
      {
        question: 'What traditional fishing knowledge is being lost?',
        answer: 'Mang Celso described "pamamalakaya" — a seasonal fishing ritual with prayers and offerings that also functioned as a stock management system.',
        angle: 'INDIGENOUS', accuracy: 0.8, relevance: 0.82, impact: 0.88, clarity: 0.82
      },
      {
        question: 'What does the collapse of this industry mean for regional food security?',
        answer: 'Analysts warn that CALABARZON, once self-sufficient in fish protein, may become entirely import-dependent within a decade without drastic intervention.',
        angle: 'FEATURE', accuracy: 0.88, relevance: 0.9, impact: 0.95, clarity: 0.88
      }
    ],
    notes: [
      { id: 'n1', text: '55% decline in small pelagic fish catch over 5 years — illegal trawlers blamed', angle: 'EVENT', accuracy: 0.9, relevance: 0.9, impact: 0.85, clarity: 0.9 },
      { id: 'n2', text: '70% of 45,000 fisherfolk families report over 50% income drop', angle: 'EVENT', accuracy: 0.9, relevance: 0.9, impact: 0.88, clarity: 0.9 },
      { id: 'n3', text: 'Mang Celso: "My wife stopped asking what I caught." — nightly yields near zero', angle: 'HUMAN', accuracy: 0.8, relevance: 0.9, impact: 0.98, clarity: 0.88 },
      { id: 'n4', text: '1 in 3 fisherfolk children shows food insecurity signs — UP Visayas study', angle: 'HUMAN', accuracy: 0.85, relevance: 0.9, impact: 0.95, clarity: 0.88 },
      { id: 'n5', text: 'Mayor: "Everyone knows patrol officers are bribed. Nobody acts."', angle: 'ISSUE', accuracy: 0.85, relevance: 0.92, impact: 0.95, clarity: 0.88 },
      { id: 'n6', text: 'Traditional pamamalakaya ritual also served as stock management — now lost', angle: 'INDIGENOUS', accuracy: 0.8, relevance: 0.82, impact: 0.88, clarity: 0.82 },
    ]
  },

  nspc: {
    id: 'nspc',
    title: 'National SPC Press Conference',
    topic: 'Child labor resurges as families struggle amid inflation',
    characters: {
      moderator: { name: 'Sec. Paez', role: 'DOLE Secretary', portrait: '👨‍⚖️' },
      speaker1: { name: 'UNICEF Rep. Torres', role: 'UNICEF Philippines', portrait: '👩‍💼' },
      speaker2: { name: 'Lito, age 14', role: 'Working Child', portrait: '👦' },
      reporter: { name: 'Sen. Maceda', role: 'Senate Committee Chair', portrait: '👩‍⚖️' }
    },
    dialogue: [
      { speaker: 'moderator', text: 'The NSPC\'s final presscon addresses a national emergency: child labor has increased by 38% in two years. We have UNICEF, a Senate representative, and a working child with us today.' },
      { speaker: 'speaker1', text: 'UNICEF data shows 3.2 million Filipino children between 5 and 17 are now engaged in child labor. This is a regression of 20 years of progress.' },
      { speaker: 'speaker2', text: 'I wake up at 4AM to sell fish at the market before school. By the time I get to class, I\'m already tired. My grades are getting worse.' },
      { speaker: 'reporter', text: 'We passed the Child Labor Prevention Act in 2019. Its implementing rules remain incomplete. Nobody has been convicted under this law.' },
      { speaker: 'speaker1', text: 'The link between poverty and child labor is undeniable. The 4Ps program reached only 60% of its target last year. The remaining 40% are the most vulnerable.' },
      { speaker: 'speaker2', text: 'My father is sick. My mother sells vegetables. If I stop working, we don\'t eat. I don\'t want to stop school. But what choice do I have?' },
      { speaker: 'moderator', text: 'You are the next generation of journalists. Tell this story with truth and humanity.' }
    ],
    qa: [
      {
        question: 'In which industries is child labor most prevalent?',
        answer: 'Agriculture accounts for 71% of child labor, followed by domestic work at 18% and small-scale mining at 7%, per DOLE 2024 data.',
        angle: 'EVENT', accuracy: 0.92, relevance: 0.9, impact: 0.85, clarity: 0.92
      },
      {
        question: 'Which regions have the highest rates?',
        answer: 'BARMM leads at 28% child labor prevalence, followed by Eastern Visayas and Caraga. All three are also among the poorest regions.',
        angle: 'EVENT', accuracy: 0.9, relevance: 0.88, impact: 0.82, clarity: 0.9
      },
      {
        question: 'Can Lito describe a typical day and how school is affected?',
        answer: '"I fell asleep during an exam last month," Lito said quietly. "The teacher didn\'t wake me. I think she knew. I failed that exam."',
        angle: 'HUMAN', accuracy: 0.8, relevance: 0.9, impact: 1.0, clarity: 0.9
      },
      {
        question: 'What do working children dream about for their future?',
        answer: 'UNICEF\'s study found 89% of working children still aspire to finish school. "They haven\'t given up," said Torres. "The system has given up on them."',
        angle: 'HUMAN', accuracy: 0.85, relevance: 0.9, impact: 0.98, clarity: 0.88
      },
      {
        question: 'Why has the Child Labor Prevention Act never been enforced?',
        answer: 'Sen. Maceda revealed that implementing rules were deliberately delayed due to lobbying from agricultural corporations and household employer associations.',
        angle: 'ISSUE', accuracy: 0.9, relevance: 0.95, impact: 0.98, clarity: 0.9
      },
      {
        question: 'Is the government\'s cash transfer program reaching the most vulnerable?',
        answer: 'DSWD data shows the bottom 15% of the poor — those in remote areas and informal settlements — are systematically excluded from 4Ps due to documentation requirements.',
        angle: 'ISSUE', accuracy: 0.9, relevance: 0.92, impact: 0.95, clarity: 0.88
      },
      {
        question: 'Does Filipino indigenous culture have values around children and work?',
        answer: 'In many Lumad communities, children participate in farm work as cultural education — a distinction blurred when poverty transforms tradition into exploitation.',
        angle: 'INDIGENOUS', accuracy: 0.82, relevance: 0.85, impact: 0.9, clarity: 0.85
      },
      {
        question: 'What does this trend mean for the Philippines in 20 years?',
        answer: 'Economists project that the current generation of child laborers, if not educated, will produce the next generation of impoverished parents — a cycle that may become unbreakable.',
        angle: 'FEATURE', accuracy: 0.9, relevance: 0.92, impact: 0.98, clarity: 0.9
      }
    ],
    notes: [
      { id: 'n1', text: '3.2M Filipino children in child labor — 38% increase in 2 years, UNICEF', angle: 'EVENT', accuracy: 0.92, relevance: 0.9, impact: 0.9, clarity: 0.92 },
      { id: 'n2', text: 'Agriculture 71%, domestic work 18%, small-scale mining 7% — child labor breakdown', angle: 'EVENT', accuracy: 0.92, relevance: 0.88, impact: 0.82, clarity: 0.9 },
      { id: 'n3', text: 'Lito, 14: "I fell asleep during an exam. The teacher didn\'t wake me. I failed."', angle: 'HUMAN', accuracy: 0.8, relevance: 0.9, impact: 1.0, clarity: 0.9 },
      { id: 'n4', text: '89% of working children still dream of finishing school — UNICEF', angle: 'HUMAN', accuracy: 0.85, relevance: 0.9, impact: 0.98, clarity: 0.88 },
      { id: 'n5', text: 'Child Labor Act enforcement deliberately delayed by lobbyists — Sen. Maceda', angle: 'ISSUE', accuracy: 0.9, relevance: 0.95, impact: 0.98, clarity: 0.9 },
      { id: 'n6', text: 'Bottom 15% of poor excluded from 4Ps due to documentation requirements', angle: 'ISSUE', accuracy: 0.9, relevance: 0.92, impact: 0.95, clarity: 0.88 },
    ]
  }
};

// ============================================================
// COMPETITORS
// ============================================================

const COMPETITORS = {
  application: [
    'Ana Reyes', 'Carlos Mendoza', 'Sofia Bautista', 'Luis Garcia',
    'Maria Santos', 'Jose Dela Cruz', 'Patricia Lim', 'Marco Villanueva'
  ],
  dspc: [
    'Bauan NHS', 'Lemery NHS', 'San Luis NHS', 'Agoncillo NHS',
    'Taal NHS', 'Cuenca NHS', 'Alitagtag NHS'
  ],
  division: [
    'Batangas NHS', 'Lipa NHS', 'Sto. Tomas NHS', 'Nasugbu NHS',
    'San Jose NHS', 'Rosario NHS', 'Ibaan NHS', 'Taysan NHS'
  ],
  rspc: [
    'Cavite NHS', 'Laguna NHS', 'Rizal NHS', 'Quezon NHS',
    'Lucena NHS', 'Calamba NHS', 'Antipolo NHS'
  ],
  nspc: [
    'NCR Delegate', 'Cebu NHS', 'Davao NHS', 'Iloilo NHS',
    'Pampanga NHS', 'Pangasinan NHS', 'Leyte NHS', 'Zamboanga NHS'
  ]
};

// ============================================================
// ADVISOR ADVICE (training feedback)
// ============================================================

const ADVISOR_ADVICE = [
  { id: 'advice_angle', text: 'Your angle was inconsistent. Try to pick notes that all share the same angle — this gives your article focus and coherence.', stat: 'writing', boost: 8 },
  { id: 'advice_lead', text: 'Your lead needs a stronger impact. The most emotionally resonant note should often anchor your lead or headline.', stat: 'impact', boost: 10 },
  { id: 'advice_headline', text: 'A great headline must have clarity above everything else. Choose your clearest, most accurate note for it.', stat: 'clarity', boost: 8 },
  { id: 'advice_body', text: 'Your body section needs depth. High-accuracy notes work best here — they provide factual backbone.', stat: 'accuracy', boost: 8 },
  { id: 'advice_relevance', text: 'Relevance matters throughout but especially in your lead. Ask: does this connect directly to the presscon topic?', stat: 'relevance', boost: 8 },
  { id: 'advice_structure', text: 'Think of your article as an inverted pyramid. Most important → least important, top to bottom.', stat: 'writing', boost: 12 },
];

// ============================================================
// ACTIVE STAT TYPES
// ============================================================

const ACTIVE_STATS = {
  EXTRA_NOTE: { id: 'EXTRA_NOTE', label: 'Extra Note Slot', icon: '📋', description: 'Unlocks a 7th note slot for this round' },
  REREAD_PRESSCON: { id: 'REREAD_PRESSCON', label: 'Re-read Presscon', icon: '🔄', description: 'Review the presscon dialogue one more time' },
  SECTION_BOOST: { id: 'SECTION_BOOST', label: 'Section Boost', icon: '⚡', description: 'Add +15% to one article section score' },
  BONUS_POINTS: { id: 'BONUS_POINTS', label: 'Bonus Points', icon: '✨', description: 'Add flat +20 bonus points to final score' }
};

// Export everything
window.GAME_DATA = {
  ANGLES,
  ARTICLE_SECTIONS,
  SECTION_IDEAL,
  PRESS_CONFERENCES,
  COMPETITORS,
  ADVISOR_ADVICE,
  ACTIVE_STATS
};
