// ============================================================
// UI CONTROLLER
// ============================================================

const UI = {
  currentDialogueIndex: 0,
  isTyping: false,
  typingTimer: null,
  qaRevealIndex: null,
  draggedNoteId: null,
  touchStartX: 0,
  touchStartY: 0,
  sectionBoostPending: false,

  // ── Show/Hide Screens ──────────────────────────────────
  show(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const el = document.getElementById('screen-' + screenId);
    if (el) { el.classList.add('active'); el.scrollTop = 0; window.scrollTo(0,0); }
  },

  toast(msg, duration = 2200) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => t.classList.remove('show'), duration);
  },

  updateDate() {
    const el = document.getElementById('header-date');
    if (el) el.textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).toUpperCase();
  },

  // ── Title Screen ──────────────────────────────────────
  showTitle() {
    this.updateDate();
    this.show('title');
  },

  startGame() {
    const input = document.getElementById('player-name-input');
    const name = (input?.value || '').trim();
    if (!name) { this.toast('Please enter your name to begin.'); return; }
    GameState.init(name);
    this.showPresscon('application');
  },

  // ── Presscon Screen ───────────────────────────────────
  showPresscon(stageId) {
    const pc = GameState.currentPresscon;
    const isTraining = GameState.isTraining;

    document.getElementById('presscon-stage-banner').textContent =
      isTraining ? '⬛ TRAINING SESSION' :
      { application: '◆ APPLICATION', dspc: '◆ DISTRICT SPC', division: '◆ DIVISION SPC', rspc: '◆ REGIONAL SPC', nspc: '◆ NATIONAL SPC' }[stageId] || '◆ PRESS CONFERENCE';

    document.getElementById('presscon-headline').textContent = pc.title;
    document.getElementById('presscon-topic').textContent = `"${pc.topic}"`;

    this.currentDialogueIndex = 0;
    this.renderDialogue();
    this.renderNotebook();
    this.renderStatPills();
    this.show('presscon');
  },

  renderDialogue() {
    const pc = GameState.currentPresscon;
    const idx = this.currentDialogueIndex;
    const line = pc.dialogue[idx];
    const char = pc.characters[line.speaker];

    document.getElementById('portrait').textContent = char.portrait;
    document.getElementById('speaker-name').textContent = char.name;
    document.getElementById('speaker-role').textContent = char.role;
    document.getElementById('presscon-progress').textContent = `${idx + 1} / ${pc.dialogue.length}`;

    const box = document.getElementById('dialogue-text');
    box.textContent = '';
    this.typeText(box, line.text);

    // Show a note button for every line — match by speaker or cycle through notes
    const noteForLine = this._getNoteForLine(pc, line, idx);
    this.renderDialogueNoteBtn(noteForLine, idx);
  },

  _getNoteForLine(pc, line, idx) {
    // Map each dialogue line to a note by index (cycle if more dialogue than notes)
    const notes = pc.notes;
    if (!notes || notes.length === 0) return null;
    // Skip moderator intro lines (first line) — usually no note to take
    if (idx === 0) return null;
    // Assign notes to lines evenly across dialogue
    const noteIdx = Math.floor((idx - 1) * notes.length / Math.max(1, pc.dialogue.length - 1));
    return notes[Math.min(noteIdx, notes.length - 1)];
  },

  typeText(el, text, speed = 22) {
    this.isTyping = true;
    clearInterval(this.typingTimer);
    let i = 0;
    const cursor = document.getElementById('dialogue-cursor');
    if (cursor) cursor.style.display = 'inline-block';
    this.typingTimer = setInterval(() => {
      if (i < text.length) {
        el.textContent += text[i++];
      } else {
        clearInterval(this.typingTimer);
        this.isTyping = false;
        if (cursor) cursor.style.display = 'none';
      }
    }, speed);
  },

  advanceDialogue() {
    const pc = GameState.currentPresscon;
    if (this.isTyping) {
      clearInterval(this.typingTimer);
      this.isTyping = false;
      const box = document.getElementById('dialogue-text');
      box.textContent = pc.dialogue[this.currentDialogueIndex].text;
      document.getElementById('dialogue-cursor')?.style && (document.getElementById('dialogue-cursor').style.display = 'none');
      return;
    }
    if (this.currentDialogueIndex < pc.dialogue.length - 1) {
      this.currentDialogueIndex++;
      this.renderDialogue();
    } else {
      this.showQAPhase();
    }
  },

  renderDialogueNoteBtn(note, idx) {
    const container = document.getElementById('note-btn-container');
    if (!container) return;
    if (!note) { container.innerHTML = ''; return; }
    const taken = GameState.collectedNotes.find(n => n.id === note.id);
    const full = GameState.collectedNotes.length >= GameState.getMaxNotes();
    container.innerHTML = `
      <button class="note-btn-inline ${taken ? 'taken' : ''}" 
        onclick="UI.takeDialogueNote('${note.id}')" 
        ${(taken || full) ? 'disabled' : ''}>
        📋 ${taken ? 'Noted ✓' : (full ? 'Notebook full' : 'Take note of this')}
      </button>`;
  },

  takeDialogueNote(noteId) {
    const note = GameState.currentPresscon.notes.find(n => n.id === noteId);
    if (!note) return;
    if (GameState.addNote(note)) {
      this.toast(`\u{1F4CB} Noted: "${note.text.slice(0, 40)}..."`);
      this.renderNotebook();
      this.renderStatPills();
      const pc = GameState.currentPresscon;
      const line = pc.dialogue[this.currentDialogueIndex];
      const refreshedNote = this._getNoteForLine(pc, line, this.currentDialogueIndex);
      this.renderDialogueNoteBtn(refreshedNote, this.currentDialogueIndex);
    } else {
      this.toast('Notebook is full! (max ' + GameState.getMaxNotes() + ' notes)');
    }
  },

  // ── Q&A Phase ─────────────────────────────────────────
  showQAPhase() {
    const pc = GameState.currentPresscon;
    const avail = GameState.qaQuestionsAvailable;
    document.getElementById('qa-headline').textContent = pc.title;
    document.getElementById('qa-available').textContent = `You can ask up to ${avail} question${avail !== 1 ? 's' : ''}`;
    this.renderQAQuestions();
    this.renderNotebook('qa');
    this.renderStatPills('qa');
    this.show('qa');
  },

  renderQAQuestions() {
    const pc = GameState.currentPresscon;
    const container = document.getElementById('qa-questions-list');
    container.innerHTML = '';
    pc.qa.forEach((q, i) => {
      const used = GameState.qaQuestionsUsed >= GameState.qaQuestionsAvailable;
      const div = document.createElement('div');
      div.className = 'qa-question-card';
      div.id = `qa-q-${i}`;
      div.innerHTML = `<div class="qa-q">${q.question}</div>
        <div class="qa-note-hint">${used ? 'No more questions available' : 'Tap to ask'}</div>`;
      if (used) div.classList.add('used');
      else div.addEventListener('click', () => this.askQAQuestion(i));
      container.appendChild(div);
    });

    // Update counter
    document.getElementById('qa-used-count').textContent = GameState.qaQuestionsUsed;
    document.getElementById('qa-max-count').textContent = GameState.qaQuestionsAvailable;
  },

  askQAQuestion(idx) {
    if (GameState.qaQuestionsUsed >= GameState.qaQuestionsAvailable) return;
    const pc = GameState.currentPresscon;
    const qa = pc.qa[idx];
    GameState.qaQuestionsUsed++;

    // Mark question as used visually
    document.getElementById(`qa-q-${idx}`)?.classList.add('used');

    // Auto-add as note if space
    let noted = false;
    if (GameState.collectedNotes.length < GameState.getMaxNotes()) {
      const noteFromQA = {
        id: `qa_${idx}`,
        text: qa.answer,
        angle: qa.angle,
        accuracy: qa.accuracy,
        relevance: qa.relevance,
        impact: qa.impact,
        clarity: qa.clarity,
        fromQA: true
      };
      GameState.addNote(noteFromQA);
      noted = true;
    }

    // Show answer reveal
    const reveal = document.getElementById('qa-answer-reveal');
    const { ANGLES } = window.GAME_DATA;
    reveal.innerHTML = `
      <strong style="font-family:'Special Elite',monospace;font-size:0.65rem;letter-spacing:1px;text-transform:uppercase;color:var(--gray);">Answer:</strong><br>
      <span style="font-size:0.8rem;line-height:1.6;">${qa.answer}</span>
      ${noted ? '<span class="noted-badge">✓ Auto-noted in your notebook</span>' : '<span class="noted-badge" style="color:var(--red);">✗ Notebook full — not noted</span>'}
    `;
    reveal.style.display = 'block';

    this.renderNotebook('qa');
    this.renderQAQuestions();
  },

  proceedToWriting() {
    this.show('writing');
    this.renderWritingScreen();
  },

  // ── Writing Screen ────────────────────────────────────
  renderWritingScreen() {
    const { ANGLES } = window.GAME_DATA;
    const notes = GameState.collectedNotes;
    
    // Notes pool
    const pool = document.getElementById('writing-notes-pool');
    pool.innerHTML = '';
    notes.forEach(note => {
      const angle = ANGLES[note.angle];
      const div = document.createElement('div');
      div.className = 'pool-note';
      div.id = `pool-${note.id}`;
      div.draggable = true;
      div.dataset.noteId = note.id;
      div.innerHTML = `
        <div class="pool-note-text">${note.text}</div>
        <div class="pool-note-tags">
          <span class="note-angle-tag" style="background:${angle?.color || '#666'}">${angle?.label || note.angle}</span>
        </div>
        <div class="pool-note-tags" style="margin-top:4px;">
          <span class="pool-note-stat">A:<span style="color:var(--ink)">${Math.round(note.accuracy*100)}%</span></span>
          <span class="pool-note-stat">R:<span style="color:var(--ink)">${Math.round(note.relevance*100)}%</span></span>
          <span class="pool-note-stat">I:<span style="color:var(--ink)">${Math.round(note.impact*100)}%</span></span>
          <span class="pool-note-stat">C:<span style="color:var(--ink)">${Math.round(note.clarity*100)}%</span></span>
        </div>`;
      // Desktop drag
      div.addEventListener('dragstart', e => { this.draggedNoteId = note.id; div.classList.add('dragging'); e.dataTransfer.setData('text/plain', note.id); });
      div.addEventListener('dragend', () => div.classList.remove('dragging'));
      // Mobile touch
      div.addEventListener('touchstart', e => this.touchStart(e, note.id), { passive: true });
      div.addEventListener('touchmove', e => this.touchMove(e), { passive: false });
      div.addEventListener('touchend', e => this.touchEnd(e));
      pool.appendChild(div);
    });

    // Article sections
    const { ARTICLE_SECTIONS } = window.GAME_DATA;
    const layout = document.getElementById('article-layout');
    layout.innerHTML = '';
    ARTICLE_SECTIONS.forEach(section => {
      const div = document.createElement('div');
      div.className = 'article-section';
      div.id = `section-${section.replace(/ /g,'_')}`;
      div.dataset.section = section;
      div.innerHTML = `
        <div class="article-section-label">${section}</div>
        <div class="article-section-content" id="section-content-${section.replace(/ /g,'_')}">
          <span class="article-section-placeholder">Drop a note here…</span>
        </div>`;
      div.addEventListener('dragover', e => { e.preventDefault(); div.classList.add('drag-over'); });
      div.addEventListener('dragleave', () => div.classList.remove('drag-over'));
      div.addEventListener('drop', e => { e.preventDefault(); div.classList.remove('drag-over'); if (this.draggedNoteId) this.placeNoteInSection(this.draggedNoteId, section); });
      layout.appendChild(div);
    });

    this.updateWritingSectionDisplay();
    this.renderStatPills('writing');
    
    // Section boost select
    if (this.sectionBoostPending) {
      this.toast('Tap a section label to boost it!');
      document.querySelectorAll('.article-section-label').forEach(el => {
        el.style.cursor = 'pointer';
        el.style.background = 'var(--gold)';
        el.addEventListener('click', () => {
          const section = el.closest('.article-section').dataset.section;
          GameState.sectionBoostTarget = section;
          this.sectionBoostPending = false;
          el.style.background = '';
          document.querySelectorAll('.article-section-label').forEach(e => { e.style.cursor = ''; e.style.background = ''; });
          this.toast(`⚡ Section boost applied to ${section}`);
        }, { once: true });
      });
    }
  },

  placeNoteInSection(noteId, section) {
    const { ANGLES } = window.GAME_DATA;
    const note = GameState.collectedNotes.find(n => n.id === noteId);
    if (!note) return;

    // Remove from previous section
    Object.keys(GameState.articleSlots).forEach(s => {
      if (GameState.articleSlots[s]?.id === noteId) {
        GameState.articleSlots[s] = null;
      }
    });

    GameState.articleSlots[section] = note;
    this.updateWritingSectionDisplay();

    // Update pool note placed state
    document.querySelectorAll('.pool-note').forEach(el => {
      const nid = el.dataset.noteId;
      const isPlaced = Object.values(GameState.articleSlots).some(n => n?.id === nid);
      el.classList.toggle('placed', isPlaced);
    });
  },

  updateWritingSectionDisplay() {
    const { ANGLES, ARTICLE_SECTIONS } = window.GAME_DATA;
    ARTICLE_SECTIONS.forEach(section => {
      const contentEl = document.getElementById(`section-content-${section.replace(/ /g,'_')}`);
      if (!contentEl) return;
      const note = GameState.articleSlots[section];
      if (note) {
        const angle = ANGLES[note.angle];
        contentEl.innerHTML = `
          <div class="section-note-placed">
            <span class="note-angle-tag" style="background:${angle?.color||'#666'};margin-right:4px;">${angle?.label||note.angle}</span>
            ${note.text}
          </div>
          <span class="section-remove-btn" onclick="UI.removeFromSection('${section}')">✕</span>`;
      } else {
        contentEl.innerHTML = `<span class="article-section-placeholder">Drop a note here…</span>`;
      }
    });
    // Update pool placed states
    document.querySelectorAll('.pool-note').forEach(el => {
      const nid = el.dataset.noteId;
      const isPlaced = Object.values(GameState.articleSlots).some(n => n?.id === nid);
      el.classList.toggle('placed', isPlaced);
    });
  },

  removeFromSection(section) {
    GameState.articleSlots[section] = null;
    this.updateWritingSectionDisplay();
  },

  // Mobile touch drag simulation
  _touchGhost: null,
  touchStart(e, noteId) {
    this.draggedNoteId = noteId;
    this.touchStartX = e.touches[0].clientX;
    this.touchStartY = e.touches[0].clientY;
  },
  touchMove(e) {
    if (!this.draggedNoteId) return;
    e.preventDefault();
    const t = e.touches[0];
    if (!this._touchGhost) {
      const orig = document.querySelector(`[data-note-id="${this.draggedNoteId}"]`);
      if (orig) {
        this._touchGhost = orig.cloneNode(true);
        this._touchGhost.style.cssText = `position:fixed;opacity:0.75;pointer-events:none;z-index:999;width:160px;font-size:0.68rem;background:var(--paper);border:2px solid var(--ink);padding:8px;`;
        document.body.appendChild(this._touchGhost);
      }
    }
    if (this._touchGhost) {
      this._touchGhost.style.left = (t.clientX - 80) + 'px';
      this._touchGhost.style.top = (t.clientY - 40) + 'px';
    }
    // Highlight section under touch
    document.querySelectorAll('.article-section').forEach(s => {
      const r = s.getBoundingClientRect();
      const over = t.clientX >= r.left && t.clientX <= r.right && t.clientY >= r.top && t.clientY <= r.bottom;
      s.classList.toggle('drag-over', over);
    });
  },
  touchEnd(e) {
    if (this._touchGhost) { this._touchGhost.remove(); this._touchGhost = null; }
    const t = e.changedTouches[0];
    let dropped = false;
    document.querySelectorAll('.article-section').forEach(s => {
      s.classList.remove('drag-over');
      const r = s.getBoundingClientRect();
      if (t.clientX >= r.left && t.clientX <= r.right && t.clientY >= r.top && t.clientY <= r.bottom) {
        this.placeNoteInSection(this.draggedNoteId, s.dataset.section);
        dropped = true;
      }
    });
    this.draggedNoteId = null;
  },

  submitArticle() {
    const placed = Object.values(GameState.articleSlots).filter(Boolean).length;
    if (placed < 2) { this.toast('Place at least 2 notes before submitting.'); return; }
    const result = GameState.scoreArticle();
    this.showScoreScreen(result);
  },

  // ── Score Screen ──────────────────────────────────────
  showScoreScreen(scoreData) {
    const { score, sectionScores, angleBonus, dominantAngle, uniformityRatio } = scoreData;
    const result = GameState.lastResult;
    const { ANGLES, ARTICLE_SECTIONS } = window.GAME_DATA;

    document.getElementById('score-number').textContent = score;
    document.getElementById('score-angle').textContent = dominantAngle
      ? `${ANGLES[dominantAngle]?.label || dominantAngle} angle (${Math.round(uniformityRatio*100)}% uniform)`
      : 'No dominant angle';

    // Section score bars
    const barsEl = document.getElementById('score-bars');
    barsEl.innerHTML = '';
    ARTICLE_SECTIONS.forEach(s => {
      const val = sectionScores[s] || 0;
      barsEl.innerHTML += `
        <div class="score-bar-row">
          <div class="score-bar-label">${s.split(' ')[0]}</div>
          <div class="score-bar-track"><div class="score-bar-fill" style="width:${Math.min(100, val * 4)}%"></div></div>
          <div class="score-bar-val">${val}</div>
        </div>`;
    });

    // Competitor results
    const tbody = document.getElementById('results-tbody');
    tbody.innerHTML = '';
    result.results.forEach((r, i) => {
      const tr = document.createElement('tr');
      if (r.isPlayer) tr.classList.add('player-row');
      tr.innerHTML = `<td class="rank-cell">#${i+1}</td><td>${r.name}</td><td class="score-cell">${r.score}</td>`;
      tbody.appendChild(tr);
    });

    const passed = result.passed;
    document.getElementById('result-badge').className = `rank-badge ${passed ? 'pass' : 'fail'}`;
    document.getElementById('result-badge').textContent = passed ? `✓ RANK #${result.playerRank} — QUALIFIED` : `✗ RANK #${result.playerRank} — NOT QUALIFIED`;
    document.getElementById('result-next-btn').textContent = passed ? 'Proceed ›' : 'Try Again';
    document.getElementById('result-next-btn').onclick = passed ? () => this.handleAdvance() : () => this.showGameOver();

    // Stage label
    const stages = { application: 'APPLICATION', dspc: 'DISTRICT SPC', division: 'DIVISION SPC', rspc: 'REGIONAL SPC', nspc: 'NATIONAL SPC' };
    const stageId = GameState.stageOrder[GameState.currentStageIndex];
    document.getElementById('result-stage-label').textContent = (GameState.isTraining ? 'TRAINING — ' : '') + (stages[stageId] || stageId.toUpperCase());

    this.show('results');
  },

  handleAdvance() {
    const outcome = GameState.advanceStage();
    if (outcome.action === 'gameover') { this.showGameOver(); return; }
    if (outcome.action === 'victory') { this.showVictory(outcome.earned); return; }
    if (outcome.action === 'training') {
      this.showTrainingBriefing(outcome.nextStage, outcome.earned);
    }
  },

  // ── Training Briefing ─────────────────────────────────
  showTrainingBriefing(stageId, earnedStat) {
    const stages = { dspc: 'DISTRICT SPC', division: 'DIVISION SPC', rspc: 'REGIONAL SPC', nspc: 'NATIONAL SPC' };
    document.getElementById('training-stage-name').textContent = stages[stageId] || stageId.toUpperCase();
    const { ACTIVE_STATS } = window.GAME_DATA;
    document.getElementById('training-ear    this.updateDate();
    this.show('title');
  },

  startGame() {
    const input = document.getElementById('player-name-input');
    const name = (input?.value || '').trim();
    if (!name) { this.toast('Please enter your name to begin.'); return; }
    GameState.init(name);
    this.showPresscon('application');
  },

  // ── Presscon Screen ───────────────────────────────────
  showPresscon(stageId) {
    const pc = GameState.currentPresscon;
    const isTraining = GameState.isTraining;

    document.getElementById('presscon-stage-banner').textContent =
      isTraining ? '⬛ TRAINING SESSION' :
      { application: '◆ APPLICATION', dspc: '◆ DISTRICT SPC', division: '◆ DIVISION SPC', rspc: '◆ REGIONAL SPC', nspc: '◆ NATIONAL SPC' }[stageId] || '◆ PRESS CONFERENCE';

    document.getElementById('presscon-headline').textContent = pc.title;
    document.getElementById('presscon-topic').textContent = `"${pc.topic}"`;

    this.currentDialogueIndex = 0;
    this.renderDialogue();
    this.renderNotebook();
    this.renderStatPills();
    this.show('presscon');
  },

  renderDialogue() {
    const pc = GameState.currentPresscon;
    const idx = this.currentDialogueIndex;
    const line = pc.dialogue[idx];
    const char = pc.characters[line.speaker];

    document.getElementById('portrait').textContent = char.portrait;
    document.getElementById('speaker-name').textContent = char.name;
    document.getElementById('speaker-role').textContent = char.role;
    document.getElementById('presscon-progress').textContent = `${idx + 1} / ${pc.dialogue.length}`;

    const box = document.getElementById('dialogue-text');
    box.textContent = '';
    this.typeText(box, line.text);

    // Show note button for this line?
    const matchingNote = pc.notes.find(n => n.text.includes(line.text.slice(0, 25)));
    this.renderDialogueNoteBtn(matchingNote, idx);
  },

  typeText(el, text, speed = 22) {
    this.isTyping = true;
    clearInterval(this.typingTimer);
    let i = 0;
    const cursor = document.getElementById('dialogue-cursor');
    if (cursor) cursor.style.display = 'inline-block';
    this.typingTimer = setInterval(() => {
      if (i < text.length) {
        el.textContent += text[i++];
      } else {
        clearInterval(this.typingTimer);
        this.isTyping = false;
        if (cursor) cursor.style.display = 'none';
      }
    }, speed);
  },

  advanceDialogue() {
    const pc = GameState.currentPresscon;
    if (this.isTyping) {
      clearInterval(this.typingTimer);
      this.isTyping = false;
      const box = document.getElementById('dialogue-text');
      box.textContent = pc.dialogue[this.currentDialogueIndex].text;
      document.getElementById('dialogue-cursor')?.style && (document.getElementById('dialogue-cursor').style.display = 'none');
      return;
    }
    if (this.currentDialogueIndex < pc.dialogue.length - 1) {
      this.currentDialogueIndex++;
      this.renderDialogue();
    } else {
      this.showQAPhase();
    }
  },

  renderDialogueNoteBtn(note, idx) {
    const container = document.getElementById('note-btn-container');
    if (!container) return;
    if (!note) { container.innerHTML = ''; return; }
    const taken = GameState.collectedNotes.find(n => n.id === note.id);
    const full = GameState.collectedNotes.length >= GameState.getMaxNotes();
    container.innerHTML = `
      <button class="note-btn-inline ${taken ? 'taken' : ''}" 
        onclick="UI.takeDialogueNote('${note.id}')" 
        ${(taken || full) ? 'disabled' : ''}>
        📋 ${taken ? 'Noted ✓' : (full ? 'Notebook full' : 'Take note of this')}
      </button>`;
  },

  takeDialogueNote(noteId) {
    const note = GameState.currentPresscon.notes.find(n => n.id === noteId);
    if (!note) return;
    if (GameState.addNote(note)) {
      this.toast(`📋 Noted: "${note.text.slice(0, 40)}..."`);
      this.renderNotebook();
      this.renderStatPills();
      const matchingNote = GameState.currentPresscon.notes.find(n => n.text.includes(GameState.currentPresscon.dialogue[this.currentDialogueIndex].text.slice(0, 25)));
      this.renderDialogueNoteBtn(matchingNote, this.currentDialogueIndex);
    } else {
      this.toast('Notebook is full! (max ' + GameState.getMaxNotes() + ' notes)');
    }
  },

  // ── Q&A Phase ─────────────────────────────────────────
  showQAPhase() {
    const pc = GameState.currentPresscon;
    const avail = GameState.qaQuestionsAvailable;
    document.getElementById('qa-headline').textContent = pc.title;
    document.getElementById('qa-available').textContent = `You can ask up to ${avail} question${avail !== 1 ? 's' : ''}`;
    this.renderQAQuestions();
    this.renderNotebook('qa');
    this.renderStatPills('qa');
    this.show('qa');
  },

  renderQAQuestions() {
    const pc = GameState.currentPresscon;
    const container = document.getElementById('qa-questions-list');
    container.innerHTML = '';
    pc.qa.forEach((q, i) => {
      const used = GameState.qaQuestionsUsed >= GameState.qaQuestionsAvailable;
      const div = document.createElement('div');
      div.className = 'qa-question-card';
      div.id = `qa-q-${i}`;
      div.innerHTML = `<div class="qa-q">${q.question}</div>
        <div class="qa-note-hint">${used ? 'No more questions available' : 'Tap to ask'}</div>`;
      if (used) div.classList.add('used');
      else div.addEventListener('click', () => this.askQAQuestion(i));
      container.appendChild(div);
    });

    // Update counter
    document.getElementById('qa-used-count').textContent = GameState.qaQuestionsUsed;
    document.getElementById('qa-max-count').textContent = GameState.qaQuestionsAvailable;
  },

  askQAQuestion(idx) {
    if (GameState.qaQuestionsUsed >= GameState.qaQuestionsAvailable) return;
    const pc = GameState.currentPresscon;
    const qa = pc.qa[idx];
    GameState.qaQuestionsUsed++;

    // Mark question as used visually
    document.getElementById(`qa-q-${idx}`)?.classList.add('used');

    // Auto-add as note if space
    let noted = false;
    if (GameState.collectedNotes.length < GameState.getMaxNotes()) {
      const noteFromQA = {
        id: `qa_${idx}`,
        text: qa.answer,
        angle: qa.angle,
        accuracy: qa.accuracy,
        relevance: qa.relevance,
        impact: qa.impact,
        clarity: qa.clarity,
        fromQA: true
      };
      GameState.addNote(noteFromQA);
      noted = true;
    }

    // Show answer reveal
    const reveal = document.getElementById('qa-answer-reveal');
    const { ANGLES } = window.GAME_DATA;
    reveal.innerHTML = `
      <strong style="font-family:'Special Elite',monospace;font-size:0.65rem;letter-spacing:1px;text-transform:uppercase;color:var(--gray);">Answer:</strong><br>
      <span style="font-size:0.8rem;line-height:1.6;">${qa.answer}</span>
      ${noted ? '<span class="noted-badge">✓ Auto-noted in your notebook</span>' : '<span class="noted-badge" style="color:var(--red);">✗ Notebook full — not noted</span>'}
    `;
    reveal.style.display = 'block';

    this.renderNotebook('qa');
    this.renderQAQuestions();
  },

  proceedToWriting() {
    this.show('writing');
    this.renderWritingScreen();
  },

  // ── Writing Screen ────────────────────────────────────
  renderWritingScreen() {
    const { ANGLES } = window.GAME_DATA;
    const notes = GameState.collectedNotes;
    
    // Notes pool
    const pool = document.getElementById('writing-notes-pool');
    pool.innerHTML = '';
    notes.forEach(note => {
      const angle = ANGLES[note.angle];
      const div = document.createElement('div');
      div.className = 'pool-note';
      div.id = `pool-${note.id}`;
      div.draggable = true;
      div.dataset.noteId = note.id;
      div.innerHTML = `
        <div class="pool-note-text">${note.text}</div>
        <div class="pool-note-tags">
          <span class="note-angle-tag" style="background:${angle?.color || '#666'}">${angle?.label || note.angle}</span>
        </div>
        <div class="pool-note-tags" style="margin-top:4px;">
          <span class="pool-note-stat">A:<span style="color:var(--ink)">${Math.round(note.accuracy*100)}%</span></span>
          <span class="pool-note-stat">R:<span style="color:var(--ink)">${Math.round(note.relevance*100)}%</span></span>
          <span class="pool-note-stat">I:<span style="color:var(--ink)">${Math.round(note.impact*100)}%</span></span>
          <span class="pool-note-stat">C:<span style="color:var(--ink)">${Math.round(note.clarity*100)}%</span></span>
        </div>`;
      // Desktop drag
      div.addEventListener('dragstart', e => { this.draggedNoteId = note.id; div.classList.add('dragging'); e.dataTransfer.setData('text/plain', note.id); });
      div.addEventListener('dragend', () => div.classList.remove('dragging'));
      // Mobile touch
      div.addEventListener('touchstart', e => this.touchStart(e, note.id), { passive: true });
      div.addEventListener('touchmove', e => this.touchMove(e), { passive: false });
      div.addEventListener('touchend', e => this.touchEnd(e));
      pool.appendChild(div);
    });

    // Article sections
    const { ARTICLE_SECTIONS } = window.GAME_DATA;
    const layout = document.getElementById('article-layout');
    layout.innerHTML = '';
    ARTICLE_SECTIONS.forEach(section => {
      const div = document.createElement('div');
      div.className = 'article-section';
      div.id = `section-${section.replace(/ /g,'_')}`;
      div.dataset.section = section;
      div.innerHTML = `
        <div class="article-section-label">${section}</div>
        <div class="article-section-content" id="section-content-${section.replace(/ /g,'_')}">
          <span class="article-section-placeholder">Drop a note here…</span>
        </div>`;
      div.addEventListener('dragover', e => { e.preventDefault(); div.classList.add('drag-over'); });
      div.addEventListener('dragleave', () => div.classList.remove('drag-over'));
      div.addEventListener('drop', e => { e.preventDefault(); div.classList.remove('drag-over'); if (this.draggedNoteId) this.placeNoteInSection(this.draggedNoteId, section); });
      layout.appendChild(div);
    });

    this.updateWritingSectionDisplay();
    this.renderStatPills('writing');
    
    // Section boost select
    if (this.sectionBoostPending) {
      this.toast('Tap a section label to boost it!');
      document.querySelectorAll('.article-section-label').forEach(el => {
        el.style.cursor = 'pointer';
        el.style.background = 'var(--gold)';
        el.addEventListener('click', () => {
          const section = el.closest('.article-section').dataset.section;
          GameState.sectionBoostTarget = section;
          this.sectionBoostPending = false;
          el.style.background = '';
          document.querySelectorAll('.article-section-label').forEach(e => { e.style.cursor = ''; e.style.background = ''; });
          this.toast(`⚡ Section boost applied to ${section}`);
        }, { once: true });
      });
    }
  },

  placeNoteInSection(noteId, section) {
    const { ANGLES } = window.GAME_DATA;
    const note = GameState.collectedNotes.find(n => n.id === noteId);
    if (!note) return;

    // Remove from previous section
    Object.keys(GameState.articleSlots).forEach(s => {
      if (GameState.articleSlots[s]?.id === noteId) {
        GameState.articleSlots[s] = null;
      }
    });

    GameState.articleSlots[section] = note;
    this.updateWritingSectionDisplay();

    // Update pool note placed state
    document.querySelectorAll('.pool-note').forEach(el => {
      const nid = el.dataset.noteId;
      const isPlaced = Object.values(GameState.articleSlots).some(n => n?.id === nid);
      el.classList.toggle('placed', isPlaced);
    });
  },

  updateWritingSectionDisplay() {
    const { ANGLES, ARTICLE_SECTIONS } = window.GAME_DATA;
    ARTICLE_SECTIONS.forEach(section => {
      const contentEl = document.getElementById(`section-content-${section.replace(/ /g,'_')}`);
      if (!contentEl) return;
      const note = GameState.articleSlots[section];
      if (note) {
        const angle = ANGLES[note.angle];
        contentEl.innerHTML = `
          <div class="section-note-placed">
            <span class="note-angle-tag" style="background:${angle?.color||'#666'};margin-right:4px;">${angle?.label||note.angle}</span>
            ${note.text}
          </div>
          <span class="section-remove-btn" onclick="UI.removeFromSection('${section}')">✕</span>`;
      } else {
        contentEl.innerHTML = `<span class="article-section-placeholder">Drop a note here…</span>`;
      }
    });
    // Update pool placed states
    document.querySelectorAll('.pool-note').forEach(el => {
      const nid = el.dataset.noteId;
      const isPlaced = Object.values(GameState.articleSlots).some(n => n?.id === nid);
      el.classList.toggle('placed', isPlaced);
    });
  },

  removeFromSection(section) {
    GameState.articleSlots[section] = null;
    this.updateWritingSectionDisplay();
  },

  // Mobile touch drag simulation
  _touchGhost: null,
  touchStart(e, noteId) {
    this.draggedNoteId = noteId;
    this.touchStartX = e.touches[0].clientX;
    this.touchStartY = e.touches[0].clientY;
  },
  touchMove(e) {
    if (!this.draggedNoteId) return;
    e.preventDefault();
    const t = e.touches[0];
    if (!this._touchGhost) {
      const orig = document.querySelector(`[data-note-id="${this.draggedNoteId}"]`);
      if (orig) {
        this._touchGhost = orig.cloneNode(true);
        this._touchGhost.style.cssText = `position:fixed;opacity:0.75;pointer-events:none;z-index:999;width:160px;font-size:0.68rem;background:var(--paper);border:2px solid var(--ink);padding:8px;`;
        document.body.appendChild(this._touchGhost);
      }
    }
    if (this._touchGhost) {
      this._touchGhost.style.left = (t.clientX - 80) + 'px';
      this._touchGhost.style.top = (t.clientY - 40) + 'px';
    }
    // Highlight section under touch
    document.querySelectorAll('.article-section').forEach(s => {
      const r = s.getBoundingClientRect();
      const over = t.clientX >= r.left && t.clientX <= r.right && t.clientY >= r.top && t.clientY <= r.bottom;
      s.classList.toggle('drag-over', over);
    });
  },
  touchEnd(e) {
    if (this._touchGhost) { this._touchGhost.remove(); this._touchGhost = null; }
    const t = e.changedTouches[0];
    let dropped = false;
    document.querySelectorAll('.article-section').forEach(s => {
      s.classList.remove('drag-over');
      const r = s.getBoundingClientRect();
      if (t.clientX >= r.left && t.clientX <= r.right && t.clientY >= r.top && t.clientY <= r.bottom) {
        this.placeNoteInSection(this.draggedNoteId, s.dataset.section);
        dropped = true;
      }
    });
    this.draggedNoteId = null;
  },

  submitArticle() {
    const placed = Object.values(GameState.articleSlots).filter(Boolean).length;
    if (placed < 2) { this.toast('Place at least 2 notes before submitting.'); return; }
    const result = GameState.scoreArticle();
    this.showScoreScreen(result);
  },

  // ── Score Screen ──────────────────────────────────────
  showScoreScreen(scoreData) {
    const { score, sectionScores, angleBonus, dominantAngle, uniformityRatio } = scoreData;
    const result = GameState.lastResult;
    const { ANGLES, ARTICLE_SECTIONS } = window.GAME_DATA;

    document.getElementById('score-number').textContent = score;
    document.getElementById('score-angle').textContent = dominantAngle
      ? `${ANGLES[dominantAngle]?.label || dominantAngle} angle (${Math.round(uniformityRatio*100)}% uniform)`
      : 'No dominant angle';

    // Section score bars
    const barsEl = document.getElementById('score-bars');
    barsEl.innerHTML = '';
    ARTICLE_SECTIONS.forEach(s => {
      const val = sectionScores[s] || 0;
      barsEl.innerHTML += `
        <div class="score-bar-row">
          <div class="score-bar-label">${s.split(' ')[0]}</div>
          <div class="score-bar-track"><div class="score-bar-fill" style="width:${Math.min(100, val * 4)}%"></div></div>
          <div class="score-bar-val">${val}</div>
        </div>`;
    });

    // Competitor results
    const tbody = document.getElementById('results-tbody');
    tbody.innerHTML = '';
    result.results.forEach((r, i) => {
      const tr = document.createElement('tr');
      if (r.isPlayer) tr.classList.add('player-row');
      tr.innerHTML = `<td class="rank-cell">#${i+1}</td><td>${r.name}</td><td class="score-cell">${r.score}</td>`;
      tbody.appendChild(tr);
    });

    const passed = result.passed;
    document.getElementById('result-badge').className = `rank-badge ${passed ? 'pass' : 'fail'}`;
    document.getElementById('result-badge').textContent = passed ? `✓ RANK #${result.playerRank} — QUALIFIED` : `✗ RANK #${result.playerRank} — NOT QUALIFIED`;
    document.getElementById('result-next-btn').textContent = passed ? 'Proceed ›' : 'Try Again';
    document.getElementById('result-next-btn').onclick = passed ? () => this.handleAdvance() : () => this.showGameOver();

    // Stage label
    const stages = { application: 'APPLICATION', dspc: 'DISTRICT SPC', division: 'DIVISION SPC', rspc: 'REGIONAL SPC', nspc: 'NATIONAL SPC' };
    const stageId = GameState.stageOrder[GameState.currentStageIndex];
    document.getElementById('result-stage-label').textContent = (GameState.isTraining ? 'TRAINING — ' : '') + (stages[stageId] || stageId.toUpperCase());

    this.show('results');
  },

  handleAdvance() {
    const outcome = GameState.advanceStage();
    if (outcome.action === 'gameover') { this.showGameOver(); return; }
    if (outcome.action === 'victory') { this.showVictory(outcome.earned); return; }
    if (outcome.action === 'training') {
      this.showTrainingBriefing(outcome.nextStage, outcome.earned);
    }
  },

  // ── Training Briefing ─────────────────────────────────
  showTrainingBriefing(stageId, earnedStat) {
    const stages = { dspc: 'DISTRICT SPC', division: 'DIVISION SPC', rspc: 'REGIONAL SPC', nspc: 'NATIONAL SPC' };
    document.getElementById('training-stage-name').textContent = stages[stageId] || stageId.toUpperCase();
    const { ACTIVE_STATS } = window.GAME_DATA;
    document.getElementById('training-earned-stat').textContent = earnedStat
      ? `You earned: ${ACTIVE_STATS[earnedStat]?.icon} ${ACTIVE_STATS[earnedStat]?.label}`
      : '';

    // Generate advice from last score
    const advice = GameState.generateTrainingAdvice(GameState.lastResult?.sectionScores || {});
    const adviceEl = document.getElementById('training-advice-list');
    adviceEl.innerHTML = '';
    advice.forEach(a => {
      const div = document.createElement('div');
      div.className = 'advice-item';
      div.id = `advice-${a.id}`;
      div.innerHTML = `
        ${a.text}
        <span class="advice-stat-tag">📈 Tap to apply — boosts ${a.stat} +${a.boost}</span>`;
      div.addEventListener('click', () => {
        if (GameState.applyAdvice(a.id)) {
          div.classList.add('followed');
          div.innerHTML += `<span class="advice-checkmark">✓</span>`;
          this.toast(`📈 Applied! ${a.stat} improved.`);
        }
      });
      adviceEl.appendChild(div);
    });

    document.getElementById('training-start-btn').onclick = () => {
      GameState.startTraining(stageId);
      this.showPresscon(stageId);
    };
    document.getElementById('training-skip-btn').onclick = () => {
      GameState.startCompetition(stageId);
      this.showPresscon(stageId);
    };

    this.show('training');
  },

  // ── Notebook Render ───────────────────────────────────
  renderNotebook(context = 'presscon') {
    const notebookId = context === 'qa' ? 'qa-notebook-inner' : 'presscon-notebook-inner';
    const counterEl = document.getElementById(context === 'qa' ? 'qa-note-counter' : 'presscon-note-counter');
    const el = document.getElementById(notebookId);
    if (!el) return;

    const { ANGLES } = window.GAME_DATA;
    const notes = GameState.collectedNotes;
    const maxNotes = GameState.getMaxNotes();
    el.innerHTML = '';

    for (let i = 0; i < maxNotes; i++) {
      const note = notes[i];
      const div = document.createElement('div');
      div.className = 'note-slot';
      if (note) {
        const angle = ANGLES[note.angle];
        div.innerHTML = `
          <span class="note-num">${i+1}.</span>
          <span class="note-text">${note.text}</span>
          <span class="note-angle-tag" style="background:${angle?.color||'#666'}">${angle?.id||note.angle}</span>`;
      } else {
        div.innerHTML = `<span class="note-num">${i+1}.</span><span class="note-empty">—</span>`;
      }
      el.appendChild(div);
    }

    if (counterEl) counterEl.textContent = `${notes.length} / ${maxNotes} notes`;
  },

  // ── Active Stats Pills ─────────────────────────────────
  renderStatPills(context = 'presscon') {
    const ids = {
      presscon: 'presscon-stat-pills',
      qa: 'qa-stat-pills',
      writing: 'writing-stat-pills'
    };
    const el = document.getElementById(ids[context]);
    if (!el) return;

    const { ACTIVE_STATS } = window.GAME_DATA;
    el.innerHTML = '';
    Object.entries(ACTIVE_STATS).forEach(([key, stat]) => {
      const count = GameState.activeStats[key] || 0;
      const btn = document.createElement('button');
      btn.className = `stat-pill ${count > 0 ? 'has-stat' : ''}`;
      btn.innerHTML = `${stat.icon} ${stat.label} ${count > 0 ? `<span class="pill-count">${count}</span>` : ''}`;
      btn.onclick = () => this.openStatModal(key, context);
      el.appendChild(btn);
    });
  },

  openStatModal(statKey, context) {
    const { ACTIVE_STATS } = window.GAME_DATA;
    const stat = ACTIVE_STATS[statKey];
    const count = GameState.activeStats[statKey];
    if (!count) { this.toast(`No ${stat.label} available.`); return; }

    const modal = document.getElementById('stat-modal');
    document.getElementById('modal-stat-title').textContent = stat.label;
    document.getElementById('modal-stat-body').innerHTML = `
      <div style="font-size:2rem;text-align:center;padding:8px 0">${stat.icon}</div>
      <p style="font-size:0.8rem;line-height:1.6;margin-bottom:12px;text-align:center;color:var(--gray)">${stat.description}</p>
      <p style="font-family:'Special Elite',monospace;font-size:0.7rem;letter-spacing:1px;text-align:center;color:var(--gold)">You have <strong>${count}</strong> use${count>1?'s':''} available.</p>
      <div style="margin-top:14px;display:flex;gap:8px;flex-direction:column">
        <button class="btn full" onclick="UI.useActiveStat('${statKey}','${context}')">Use Now</button>
        <button class="btn outline full" onclick="UI.closeModal()">Cancel</button>
      </div>`;
    modal.classList.add('open');
  },

  useActiveStat(statKey, context) {
    if (!GameState.spendActiveStat(statKey)) { this.toast('Not enough!'); return; }
    this.closeModal();
    const { ACTIVE_STATS } = window.GAME_DATA;

    switch(statKey) {
      case 'EXTRA_NOTE':
        this.toast('📋 Extra note slot unlocked for this round!');
        this.renderNotebook(context);
        break;
      case 'REREAD_PRESSCON':
        this.show('presscon');
        this.currentDialogueIndex = 0;
        this.renderDialogue();
        this.toast('🔄 Re-reading the press conference...');
        break;
      case 'SECTION_BOOST':
        if (context === 'writing') {
          this.sectionBoostPending = true;
          this.toast('⚡ Tap a section label to boost it!');
        } else {
          this.sectionBoostPending = true;
          this.toast('⚡ Section boost ready — use it in the writing phase.');
        }
        break;
      case 'BONUS_POINTS':
        GameState.bonusPointsActive = true;
        this.toast('✨ Bonus +20 points applied to your final score!');
        break;
    }
    this.renderStatPills(context);
  },

  closeModal() {
    document.getElementById('stat-modal').classList.remove('open');
  },

  // ── Game Over ─────────────────────────────────────────
  showGameOver() {
    const stage = GameState.stageOrder[GameState.currentStageIndex];
    const stages = { application: 'the Application', dspc: 'District SPC', division: 'Division SPC', rspc: 'Regional SPC', nspc: 'National SPC' };
    document.getElementById('gameover-stage').textContent = stages[stage] || stage;
    document.getElementById('gameover-score').textContent = GameState.lastScore;
    this.show('gameover');
  },

  // ── Victory ───────────────────────────────────────────
  showVictory(earnedStat) {
    const { ACTIVE_STATS } = window.GAME_DATA;
    document.getElementById('victory-stat').textContent = earnedStat
      ? `Final reward: ${ACTIVE_STATS[earnedStat]?.icon} ${ACTIVE_STATS[earnedStat]?.label}`
      : '';
    this.show('victory');
  },

  restartGame() {
    GameState.restart();
    this.showTitle();
  }
};

window.UI = UI;
