// ============================================================
// GAME STATE MANAGER
// ============================================================

const GameState = {
  // Player info
  playerName: '',
  
  // Hidden stats (0-100)
  hiddenStats: {
    writing: 30,
    interviewing: 20,
    observation: 25,
    persistence: 15,
  },

  // Active stats (spendable)
  activeStats: {
    EXTRA_NOTE: 0,
    REREAD_PRESSCON: 0,
    SECTION_BOOST: 0,
    BONUS_POINTS: 0,
  },

  // Game progress
  currentStage: 'title', // title, name_entry, application, dspc_training, dspc, division_training, division, rspc_training, rspc, nspc_training, nspc, results, gameover
  
  // Stage order
  stageOrder: ['application', 'dspc', 'division', 'rspc', 'nspc'],
  currentStageIndex: 0,
  isTraining: false,

  // Current round state
  currentPresscon: null,
  collectedNotes: [],      // notes player selected from dialogue
  maxNotes: 6,
  qaQuestionsAvailable: 0,
  qaQuestionsUsed: 0,
  articleSlots: {
    'HEADLINE': null,
    'LEAD': null,
    'SUPPORTING LEAD': null,
    'BODY': null,
    'ADDITIONAL INFORMATION': null,
  },
  lastScore: 0,
  lastResult: null, // { score, rank, competitors, passed }
  trainingAdvice: [],
  advisorAdviceFollowed: [],
  sectionBoostTarget: null,
  bonusPointsActive: false,

  // History
  completedStages: [],

  // ─── Methods ───────────────────────────────────────────────

  init(name) {
    this.playerName = name;
    this.currentStage = 'presscon';
    this.currentStageIndex = 0;
    this.isTraining = false;
    this.initRound('application');
  },

  initRound(stageId) {
    const { PRESS_CONFERENCES } = window.GAME_DATA;
    const pcKey = stageId === 'dspc' && this.isTraining ? 'dspc_training' : stageId;
    this.currentPresscon = PRESS_CONFERENCES[pcKey] || PRESS_CONFERENCES[stageId];
    this.collectedNotes = [];
    this.articleSlots = {
      'HEADLINE': null,
      'LEAD': null,
      'SUPPORTING LEAD': null,
      'BODY': null,
      'ADDITIONAL INFORMATION': null,
    };
    this.qaQuestionsAvailable = this.calcQACount();
    this.qaQuestionsUsed = 0;
    this.trainingAdvice = [];
    this.advisorAdviceFollowed = [];
    this.sectionBoostTarget = null;
    this.bonusPointsActive = false;
  },

  calcQACount() {
    // Range 1-8, influenced by interviewing stat
    const base = Math.floor(Math.random() * 4) + 1; // 1-4
    const bonus = Math.floor(this.hiddenStats.interviewing / 25); // 0-3
    return Math.min(8, base + bonus);
  },

  getMaxNotes() {
    return this.maxNotes + (this.activeStats.EXTRA_NOTE > 0 ? 1 : 0);
  },

  addNote(note) {
    if (this.collectedNotes.length < this.getMaxNotes()) {
      if (!this.collectedNotes.find(n => n.id === note.id)) {
        this.collectedNotes.push({ ...note });
        return true;
      }
    }
    return false;
  },

  removeNote(noteId) {
    this.collectedNotes = this.collectedNotes.filter(n => n.id !== noteId);
    // Remove from article slots too
    for (const section of Object.keys(this.articleSlots)) {
      if (this.articleSlots[section]?.id === noteId) {
        this.articleSlots[section] = null;
      }
    }
  },

  placeNote(noteId, section) {
    // Remove from old section if it was placed
    for (const s of Object.keys(this.articleSlots)) {
      if (this.articleSlots[s]?.id === noteId) {
        this.articleSlots[s] = null;
      }
    }
    const note = this.collectedNotes.find(n => n.id === noteId);
    if (note) {
      // If section already has a note, return it to unplaced
      this.articleSlots[section] = note;
    }
  },

  scoreArticle() {
    const { SECTION_IDEAL, ANGLES } = window.GAME_DATA;
    let totalScore = 0;
    let sectionScores = {};
    const placedNotes = Object.entries(this.articleSlots).filter(([, n]) => n !== null);

    // Angle uniformity bonus
    const angles = placedNotes.map(([, n]) => n.angle);
    const angleCounts = {};
    angles.forEach(a => { angleCounts[a] = (angleCounts[a] || 0) + 1; });
    const dominantAngle = Object.entries(angleCounts).sort((a,b) => b[1]-a[1])[0];
    const uniformityRatio = dominantAngle ? dominantAngle[1] / Math.max(1, placedNotes.length) : 0;
    const angleBonus = uniformityRatio * ANGLES[dominantAngle?.[0]]?.points || 0;

    // Score each section
    for (const [section, note] of Object.entries(this.articleSlots)) {
      if (!note) { sectionScores[section] = 0; continue; }
      const ideal = SECTION_IDEAL[section];
      const statScore = (
        note.accuracy * ideal.accuracy * 25 +
        note.relevance * ideal.relevance * 25 +
        note.impact * ideal.impact * 25 +
        note.clarity * ideal.clarity * 25
      );
      sectionScores[section] = Math.round(statScore);
      totalScore += statScore;
    }

    // Writing hidden stat bonus
    totalScore += this.hiddenStats.writing * 0.5;

    // Angle uniformity
    totalScore += angleBonus * (placedNotes.length / 5);

    // Section boost
    if (this.sectionBoostTarget && this.articleSlots[this.sectionBoostTarget]) {
      sectionScores[this.sectionBoostTarget] = Math.round(sectionScores[this.sectionBoostTarget] * 1.15);
      totalScore += sectionScores[this.sectionBoostTarget] * 0.15;
    }

    // Bonus points
    if (this.bonusPointsActive) totalScore += 20;

    this.lastScore = Math.round(Math.min(100, totalScore / 5.5));
    this.lastResult = this.generateCompetitorResults(this.lastScore);

    // Update hidden stats
    this.hiddenStats.writing = Math.min(100, this.hiddenStats.writing + Math.floor(this.lastScore / 20));
    this.hiddenStats.observation = Math.min(100, this.hiddenStats.observation + 2);

    return { score: this.lastScore, sectionScores, angleBonus: Math.round(angleBonus), dominantAngle: dominantAngle?.[0], uniformityRatio };
  },

  generateCompetitorResults(playerScore) {
    const { COMPETITORS } = window.GAME_DATA;
    const stage = this.stageOrder[this.currentStageIndex];
    const names = COMPETITORS[stage] || COMPETITORS.application;
    
    const results = names.map(name => ({
      name,
      score: Math.round(50 + Math.random() * 45)
    }));

    results.push({ name: this.playerName + ' (You)', score: playerScore, isPlayer: true });
    results.sort((a, b) => b.score - a.score);

    const playerRank = results.findIndex(r => r.isPlayer) + 1;
    const passed = playerRank === 1 || (playerRank <= 2 && results.length > 5);

    return { results, playerRank, passed, total: results.length };
  },

  generateTrainingAdvice(sectionScores) {
    const { ADVISOR_ADVICE } = window.GAME_DATA;
    const advice = [];
    
    // Pick relevant advice based on what went wrong
    if (sectionScores['HEADLINE'] < 15) advice.push(ADVISOR_ADVICE[2]);
    if (sectionScores['LEAD'] < 15) advice.push(ADVISOR_ADVICE[1]);
    if (Object.values(sectionScores).filter(Boolean).length < 4) advice.push(ADVISOR_ADVICE[5]);
    
    // Always add angle advice if not uniform
    if (!this.lastResult || this.lastScore < 60) advice.push(ADVISOR_ADVICE[0]);
    
    // Pick max 3
    this.trainingAdvice = advice.slice(0, 3);
    if (this.trainingAdvice.length === 0) this.trainingAdvice = [ADVISOR_ADVICE[Math.floor(Math.random() * ADVISOR_ADVICE.length)]];
    
    return this.trainingAdvice;
  },

  applyAdvice(adviceId) {
    const advice = this.trainingAdvice.find(a => a.id === adviceId);
    if (advice && !this.advisorAdviceFollowed.includes(adviceId)) {
      this.hiddenStats[advice.stat] = Math.min(100, (this.hiddenStats[advice.stat] || 0) + advice.boost);
      this.advisorAdviceFollowed.push(adviceId);
      return true;
    }
    return false;
  },

  spendActiveStat(statId) {
    if (this.activeStats[statId] > 0) {
      this.activeStats[statId]--;
      return true;
    }
    return false;
  },

  earnActiveStat() {
    const { ACTIVE_STATS } = window.GAME_DATA;
    const keys = Object.keys(ACTIVE_STATS);
    const earned = keys[Math.floor(Math.random() * keys.length)];
    this.activeStats[earned] = (this.activeStats[earned] || 0) + 1;
    return earned;
  },

  advanceStage() {
    const passed = this.lastResult?.passed;
    const currentStage = this.stageOrder[this.currentStageIndex];
    
    if (!passed) {
      return { action: 'gameover', stage: currentStage };
    }

    this.completedStages.push(currentStage);
    
    // Earn a random active stat on win
    const earned = this.earnActiveStat();

    if (this.currentStageIndex >= this.stageOrder.length - 1) {
      return { action: 'victory', earned };
    }

    this.currentStageIndex++;
    const nextStage = this.stageOrder[this.currentStageIndex];
    return { action: 'training', nextStage, earned };
  },

  startTraining(stageId) {
    this.isTraining = true;
    const trainingPcId = stageId === 'dspc' ? 'dspc_training' : stageId;
    this.initRound(trainingPcId);
  },

  startCompetition(stageId) {
    this.isTraining = false;
    this.initRound(stageId);
  },

  restart() {
    this.playerName = '';
    this.hiddenStats = { writing: 30, interviewing: 20, observation: 25, persistence: 15 };
    this.activeStats = { EXTRA_NOTE: 0, REREAD_PRESSCON: 0, SECTION_BOOST: 0, BONUS_POINTS: 0 };
    this.currentStage = 'title';
    this.currentStageIndex = 0;
    this.isTraining = false;
    this.currentPresscon = null;
    this.collectedNotes = [];
    this.articleSlots = { 'HEADLINE': null, 'LEAD': null, 'SUPPORTING LEAD': null, 'BODY': null, 'ADDITIONAL INFORMATION': null };
    this.lastScore = 0;
    this.lastResult = null;
    this.completedStages = [];
  }
};

window.GameState = GameState;
