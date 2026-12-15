const $ = id => document.getElementById(id);
const SAVE = 'norden-v1';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const todayStr = (d = new Date()) => d.toLocaleDateString('sv-SE');

let S = (() => {
    try { const s = JSON.parse(localStorage.getItem(SAVE)); if (s && LANGS[s.lang]) return s; } catch (e) {}
    return { lang: 'sv', xp: 0, streak: 0, last: '', levels: {} };
})();
const save = () => localStorage.setItem(SAVE, JSON.stringify(S));
// Each unit has 4 lessons; level = how many are done. Old saves (3 "stars") are converted once.
if (S.v !== 2) {
    for (const l in S.levels) for (const u in S.levels[l]) S.levels[l][u] = Math.min(4, S.levels[l][u] * 2);
    S.v = 2; save();
}
const LESSONS = 8;      // lessons per unit
const EXAM_NEEDS = 4;   // lessons of every unit you need before the final exam opens
const level = (lang, unit) => (S.levels[lang] && S.levels[lang][unit]) || 0;
ensureState();   // gems, goals, badges ... (games.js)

function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
}

/* ---------- text helpers ---------- */
const norm = s => s.toLowerCase().replace(/[?.!,]/g, '').trim().replace(/\s+/g, ' ');
// Only real accents (é, ü ...) are forgiven. å ä ö æ ø are letters of their own, so o is never accepted for ö.
const plain = s => [...norm(s).normalize('NFC')].map(c => 'åäöæø'.includes(c) ? c : c.normalize('NFD').replace(/[̀-ͯ]/g, '')).join('');
const tokens = s => s.replace(/[?.!,]/g, '').split(' ');

/* ---------- speech ---------- */
// Without a native voice we borrow a German one: its o, ä and ö are much closer than English ones
const GERMAN_LETTERS = { 'å': 'o', 'æ': 'ä', 'ø': 'ö' };

// Respell a word so a German voice says it like the Nordic original
// (German v = f, s = z before a vowel, y = i, sj = sh are all different there)
function forGerman(text, lang) {
    let t = text.toLowerCase();
    // Swedish and Norwegian: a long o (one consonant after it, or the word ends) is “oo”: mor, sol, skog, bok.
    // Before a double consonant it stays short: kommen, ost.
    if (lang === 'sv' || lang === 'no') {
        t = t.split(' ').map(w => w.replace(/o(?=[bcdfghjklmnpqrstvwxz]?(?:[aeiouyåäöæø]|$))/g, 'u')).join(' ');
    }
    return t
        .replace(/stj|skj|sj|sch/g, 'sch')
        .replace(/kj|tj/g, 'ch')
        .replace(/[åæø]/g, c => GERMAN_LETTERS[c])
        .replace(/v/g, 'w')
        .replace(/y/g, 'ü')
        .replace(/s(?!ch)/g, 'ß');
}

function speak(text, lang = S.lang, waited = false) {
    if (!window.speechSynthesis) return;
    // browsers often load their voice list late: wait for it once instead of using the wrong voice
    if (!waited && speechSynthesis.getVoices().length === 0) {
        let done = false;
        const go = () => { if (!done) { done = true; speak(text, lang, true); } };
        speechSynthesis.addEventListener('voiceschanged', go, { once: true });
        setTimeout(go, 700);
        return;
    }
    speechSynthesis.cancel();
    const voices = speechSynthesis.getVoices();
    const codes = LANGS[lang].speech.map(c => c.toLowerCase());
    const starts = (v, c) => v.lang.replace('_', '-').toLowerCase().startsWith(c);
    // prefer a natural/online voice when there are several
    const matches = voices.filter(v => codes.some(c => starts(v, c)));
    let voice = matches.find(v => /natural|online/i.test(v.name)) || matches[0];
    let say = text;
    if (!voice) {
        voice = voices.find(v => starts(v, 'de'));
        if (voice) say = forGerman(text, lang);
        showVoiceNote(lang);
    }
    const u = new SpeechSynthesisUtterance(say);
    if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = LANGS[lang].speech[0];
    u.rate = 0.85;
    speechSynthesis.speak(u);
}

const notedLangs = new Set();
function showVoiceNote(lang) {
    if (notedLangs.has(lang)) return;
    notedLangs.add(lang);
    const n = $('voicenote');
    n.innerHTML = `No ${LANGS[lang].name} voice is installed on this computer, so the sound is only approximate. ` +
        `For real pronunciation open the app in <b>Microsoft Edge</b> (it has ${LANGS[lang].name} voices), or add ${LANGS[lang].name} in ` +
        `Windows <b>Settings → Time &amp; language → Language &amp; region</b> and install its speech pack. <u>Close</u>`;
    n.hidden = false;
    n.onclick = () => { n.hidden = true; };
}
if (window.speechSynthesis) speechSynthesis.getVoices();

/* ---------- sound effects (made with the Web Audio API, no files) ---------- */
let audioCtx = null;
function sound(kind, step = 0) {
    if (S.mute) return;
    try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const notes = {
            right: { wave: 'sine', gain: 0.18, seq: [[659, 0], [880, 0.1], [1175, 0.2]], len: 0.16 },
            wrong: { wave: 'sawtooth', gain: 0.10, seq: [[220, 0], [165, 0.14]], len: 0.22 },
            tap: { wave: 'sine', gain: 0.12, seq: [[740, 0]], len: 0.08 },
            done: { wave: 'triangle', gain: 0.2, seq: [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36]], len: 0.28 }
        }[kind];
        const t0 = audioCtx.currentTime;
        notes.seq.forEach(([freq, at]) => {
            const o = audioCtx.createOscillator(), g = audioCtx.createGain();
            o.type = notes.wave; o.frequency.value = freq * (kind === 'right' ? 1 + Math.min(step, 10) * 0.05 : 1);   // goes up with a combo
            g.gain.setValueAtTime(0.0001, t0 + at);
            g.gain.exponentialRampToValueAtTime(notes.gain, t0 + at + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + notes.len);
            o.connect(g); g.connect(audioCtx.destination);
            o.start(t0 + at); o.stop(t0 + at + notes.len + 0.02);
        });
    } catch (e) { /* no audio available: ignore */ }
}

/* ---------- mascot: Älgis the moose ---------- */
function mascot(mood = 'happy') {
    const sad = mood === 'sad';
    let eyes;
    if (mood === 'cheer') {
        eyes = '<path d="M43 57 Q49 50 55 57 M65 57 Q71 50 77 57" fill="none" stroke="#2b1a08" stroke-width="3" stroke-linecap="round"/>';
    } else {
        const y = sad ? 59 : 57;
        eyes = '<circle cx="49" cy="57" r="6" fill="#fff"/><circle cx="71" cy="57" r="6" fill="#fff"/>' +
            '<circle cx="' + (sad ? 49 : 50) + '" cy="' + y + '" r="' + (sad ? 3.8 : 3) + '" fill="#2b1a08"/>' +
            '<circle cx="' + (sad ? 71 : 72) + '" cy="' + y + '" r="' + (sad ? 3.8 : 3) + '" fill="#2b1a08"/>' +
            (sad ? '<circle cx="51" cy="57" r="1.6" fill="#fff"/><circle cx="73" cy="57" r="1.6" fill="#fff"/>' +
                '<path d="M42 51 L55 46 M78 51 L65 46" stroke="#5a3a14" stroke-width="3" stroke-linecap="round"/>' : '');
    }
    let mouth;
    if (mood === 'cheer') mouth = '<path d="M50 90 Q60 106 70 90 Z" fill="#7a2a2a" stroke="#5a3a14" stroke-width="2.5" stroke-linejoin="round"/>';
    else if (sad) mouth = '<path d="M52 95 Q60 88 68 95" fill="none" stroke="#5a3a14" stroke-width="3" stroke-linecap="round"/><path d="M76 66 Q80 73 76 76 Q72 73 76 66Z" fill="#6bb6ff"/>';
    else mouth = '<path d="M52 91 Q60 98 68 91" fill="none" stroke="#5a3a14" stroke-width="3" stroke-linecap="round"/>';
    return '<svg class="mascot ' + mood + '" viewBox="0 0 120 128" role="img" aria-label="Älgis the moose">' +
        '<g stroke="#8a5a24" stroke-width="6" stroke-linecap="round" fill="none">' +
        '<path d="M42 36 L28 20 M28 20 L15 14 M28 20 L26 6 M35 29 L18 28"/>' +
        '<path d="M78 36 L92 20 M92 20 L105 14 M92 20 L94 6 M85 29 L102 28"/></g>' +
        '<ellipse cx="29" cy="50" rx="11" ry="7" transform="rotate(-25 29 50)" fill="#a9692b"/>' +
        '<ellipse cx="91" cy="50" rx="11" ry="7" transform="rotate(25 91 50)" fill="#a9692b"/>' +
        '<ellipse cx="60" cy="62" rx="29" ry="32" fill="#b9792f"/>' +
        '<ellipse cx="60" cy="83" rx="21" ry="16" fill="#e0b078"/>' +
        '<ellipse cx="53" cy="80" rx="3" ry="4" fill="#5a3a14"/><ellipse cx="67" cy="80" rx="3" ry="4" fill="#5a3a14"/>' +
        eyes + mouth +
        '<path d="M34 104 Q60 116 86 104 L89 116 Q60 128 31 116 Z" fill="' + scarfColor() + '"/>' +
        '<path d="M34 104 Q60 116 86 104" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 5"/>' + outfitSvg() + '</svg>';
}
const HELLO = { sv: 'Hej!', no: 'Hei!', da: 'Hej!', fi: 'Hei!' };

/* ---------- home ---------- */
function streakNow() {
    const y = new Date(); y.setDate(y.getDate() - 1);
    return (S.last === todayStr() || S.last === todayStr(y)) ? S.streak : 0;
}

function renderTop() {
    $('langs').innerHTML = Object.keys(LANGS).map(k =>
        `<button class="lang-btn ${k === S.lang ? 'active' : ''}" data-lang="${k}" title="${LANGS[k].native}">${LANGS[k].name}</button>`).join('');
    $('streak').textContent = streakNow();
    $('xp').textContent = S.xp;
    $('gems').textContent = S.gems;
    $('mute').textContent = S.mute ? '🔇' : '🔊';
}

function streakCard() {
    const n = streakNow();
    const days = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(d); }
    const done = new Set(S.days || []);
    if (S.last) done.add(S.last);
    const title = n > 0 ? `${n} day streak` : 'Start your streak today!';
    const sub = S.last === todayStr() ? 'You practised today. Come back tomorrow!'
        : n > 0 ? 'Finish a lesson today to keep it going!' : 'Finish one lesson to light the flame.';
    return `<div class="streak-card ${n > 0 ? 'lit' : ''}"><div class="flame">🔥</div>
        <div class="streak-text"><b>${title}</b><span>${sub}</span></div>
        <div class="week">${days.map((d, i) => `<span class="day ${done.has(todayStr(d)) ? 'on' : ''} ${i === 6 ? 'today' : ''}">
            <small>${d.toLocaleDateString('en', { weekday: 'short' }).slice(0, 2)}</small><i>${done.has(todayStr(d)) ? '🔥' : ''}</i></span>`).join('')}</div></div>`;
}

function renderPath() {
    const L = LANGS[S.lang];
    let html = `<div class="hero">${mascot('happy')}<div><span class="bubble-talk">${HELLO[S.lang]}</span><h2>${L.name} <small>· ${L.native}</small></h2><p>Tap the pulsing bubble to start your next lesson. Finish 2 lessons to open the next unit.</p></div></div>${streakCard()}${goalCard()}<div class="path">`;
    const COLORS = [['#3aa65a', '#2a7d42'], ['#2f6fdb', '#214fa3'], ['#8a5cd6', '#6540a8'], ['#e07b39', '#b35a1e'], ['#d6458f', '#a32f69'], ['#17a2b8', '#117a8b']];
    const OFFSETS = [0, 46, 72, 46, 0, -46, -72, -46];
    UNITS.forEach((u, i) => {
        const open = i === 0 || level(S.lang, UNITS[i - 1].id) >= 2;   // 2 lessons of the unit before open the next one
        const lv = level(S.lang, u.id);
        const [c, cd] = COLORS[i % COLORS.length];
        html += `<div class="unit-banner" style="--c:${c};--cd:${cd}"><div><small>Unit ${i + 1}</small><b>${u.name}</b></div><span>${u.icon}</span></div>`;
        for (let k = 0; k < LESSONS; k++) {
            const state = !open || k > lv ? 'locked' : k < lv ? 'done' : 'current';
            const face = state === 'locked' ? '🔒' : state === 'done' ? '★' : u.icon;
            html += `<div class="lesson-slot" style="--x:${OFFSETS[k]}px"><button class="lnode ${state}" style="--c:${c};--cd:${cd}" data-unit="${u.id}" data-idx="${k}" ${state === 'locked' ? 'disabled' : ''} title="${u.name}, lesson ${k + 1}">${state === 'current' ? '<span class="start">START</span>' : ''}${face}</button></div>`;
            if (k === 3 || k === 7) html += chestHtml(u, k, OFFSETS[(k + 1) % 8]);   // a treasure chest after lessons 4 and 8
        }
    });
    const finished = UNITS.filter(u => level(S.lang, u.id) >= EXAM_NEEDS).length;
    const examOpen = finished === UNITS.length;
    const best = (S.exam && S.exam[S.lang]) || 0;
    html += `<button class="node exam ${best ? 'gold' : ''}" data-unit="__exam" ${examOpen ? '' : 'disabled'}>
        <span class="bubble">${examOpen ? '🏆' : '🔒'}</span><span class="label">Final exam</span>
        <span class="level">${best ? 'Best: ' + best + '%' : ''}</span>
        <span class="next">${examOpen ? UNITS.length * 3 + ' questions' : finished + ' of ' + UNITS.length + ' units have ' + EXAM_NEEDS + ' lessons done'}</span></button>`;
    $('path').innerHTML = html + '</div>';
}

let cmpUnit = UNITS[0].id;
function renderCompare() {
    const keys = Object.keys(LANGS);
    const unit = UNITS.find(u => u.id === cmpUnit);
    let html = `<div class="compare-controls">${UNITS.map(u =>
        `<button class="chip ${u.id === cmpUnit ? 'active' : ''}" data-cmp="${u.id}">${u.icon} ${u.name}</button>`).join('')}</div>`;
    html += `<table class="cmp"><tr><th>English</th>${keys.map(k => `<th>${LANGS[k].name}</th>`).join('')}</tr>`;
    unit.items.forEach(it => {
        html += `<tr><td class="en">${esc(it.en)}</td>${keys.map(k =>
            `<td class="speak" data-say="${esc(it[k])}" data-l="${k}">${esc(it[k])}</td>`).join('')}</tr>`;
    });
    const L = LANGS[S.lang];
    html += `</table><h3 class="sounds-title">Sounds of ${L.name}</h3><table class="cmp">${L.sounds.map(([a, b]) =>
        `<tr><td class="diff">${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}`;
    $('compare').innerHTML = html + `</table><p class="hint">Click a word to hear it. Swedish, Norwegian and Danish are close relatives; Finnish is a completely different language family.</p>`;
}

function renderAll() { renderTop(); renderPath(); renderCompare(); renderPlay(); renderMe(); }

$('mute').addEventListener('click', () => { S.mute = !S.mute; save(); renderTop(); sound('tap'); });

document.addEventListener('click', e => {
    const t = e.target.closest('[data-lang],[data-unit],[data-tab],[data-cmp],[data-say],[data-chest],[data-game],[data-goal],[data-shop]');
    if (!t) return;
    if (t.dataset.lang) { S.lang = t.dataset.lang; save(); renderAll(); }
    else if (t.dataset.unit === '__exam') startExam();
    else if (t.dataset.unit) startLesson(UNITS.find(u => u.id === t.dataset.unit), +t.dataset.idx);
    else if (t.dataset.tab) {
        document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b === t));
        ['path', 'play', 'me', 'compare'].forEach(id => { $(id).hidden = t.dataset.tab !== id; });
        renderPlay(); renderMe();
    } else if (t.dataset.chest) openChest(t.dataset.chest);
    else if (t.dataset.game) startGame(t.dataset.game);
    else if (t.dataset.goal) { S.goal = +t.dataset.goal; save(); renderMe(); }
    else if (t.dataset.shop) shopAction(t.dataset.shop);
    else if (t.dataset.cmp) { cmpUnit = t.dataset.cmp; renderCompare(); }
    else if (t.dataset.say) speak(t.dataset.say, t.dataset.l);
});

/* ---------- lesson building ---------- */
// 8 lessons per unit: 1-2 the two halves, 3-4 everything, 5-6 review of each half, 7 listening, 8 boss.
// A word is always seen and heard before it has to be written.
function buildLesson(unit, idx) {
    const all = unit.items, half = Math.ceil(all.length / 2);
    const part = (idx === 0 || idx === 4) ? all.slice(0, half) : (idx === 1 || idx === 5) ? all.slice(half) : all.slice();
    const ex = [];
    const canSpell = it => { const w = it[S.lang]; return !w.includes(' ') && w.length >= 3 && w.length <= 12; };
    // Every word gets a different question type each time it comes up in the lesson
    const used = new Map();
    const pass = (list, kinds) => shuffle(list.slice()).forEach((it, i) => {
        const seen = used.get(it.en) || new Set();
        const options = kinds.map((k, j) => kinds[(i + j) % kinds.length]).filter(k => k !== 'spell' || canSpell(it));
        const type = options.find(k => !seen.has(k)) || options[0];
        seen.add(type); used.set(it.en, seen);
        ex.push({ type, it });
    });
    // ...and the same word never comes twice in a row
    const spread = () => {
        for (let i = 1; i < ex.length; i++) {
            if (!ex[i].it || ex[i].it !== ex[i - 1].it) continue;
            const j = ex.findIndex((e, k) => k > i && e.it !== ex[i - 1].it && (!ex[i + 1] || e.it !== ex[i + 1].it) && (!ex[k + 1] || ex[k + 1].it !== ex[i].it));
            if (j > 0) [ex[i], ex[j]] = [ex[j], ex[i]];
        }
    };
    const addMatch = list => {
        const k = Math.ceil(list.length / 5);
        for (let g = 0; g < k; g++) {
            ex.push({ type: 'match', pairs: shuffle(list.slice(Math.round(g * list.length / k), Math.round((g + 1) * list.length / k))) });
        }
    };
    if (unit.kind === 'words') {
        if (idx < 2) {                       // 1-2: meet the words (see and hear them first)
            pass(part, ['toEn', 'listen']);
            addMatch(part);
            pass(part, ['toTarget', 'type', 'toEn', 'listen']);
            pass(part, ['listen', 'toTarget', 'type', 'toEn']);
        } else if (idx === 2) {              // 3: everything mixed
            pass(part, ['toTarget', 'listen', 'type', 'toEn']);
            addMatch(part);
            pass(part, ['dictate', 'toTarget', 'spell', 'type']);
        } else if (idx === 3) {              // 4: harder
            pass(part, ['dictate', 'spell', 'type', 'toTarget']);
            addMatch(part);
            pass(part, ['type', 'dictate', 'spell', 'listen']);
        } else if (idx < 6) {                // 5-6: review of each half, writing and spelling
            pass(part, ['dictate', 'type', 'spell', 'toTarget']);
            addMatch(part);
            pass(part, ['spell', 'dictate', 'type', 'listen']);
            pass(part, ['toEn', 'type', 'toTarget', 'dictate']);
        } else if (idx === 6) {              // 7: listening challenge
            pass(part, ['listen', 'dictate']);
            pass(part, ['dictate', 'listen']);
            addMatch(part);
            pass(part, ['toEn', 'toTarget']);
        } else {                             // 8: the boss lesson, everything, hardest
            pass(part, ['type', 'spell', 'dictate', 'toTarget']);
            addMatch(part);
            pass(part, ['dictate', 'type', 'spell', 'toEn']);
            pass(part, ['spell', 'type', 'dictate', 'listen']);
        }
        spread(); return ex;
    }
    if (idx < 2) {
        pass(part, ['bankFrom', 'listenBank']);
        pass(part, ['bankTo', 'fillBlank', 'listenBank']);
        pass(part, ['fillBlank', 'bankTo']);
    } else if (idx === 2) {
        pass(part, ['bankFrom', 'fillBlank']);
        pass(part, ['bankTo', 'listenBank']);
    } else if (idx === 3) {
        pass(part, ['fillBlank', 'type', 'listenBank']);
        pass(part, ['type', 'fillBlank', 'bankTo']);
    } else if (idx < 6) {
        pass(part, ['type', 'fillBlank', 'listenBank']);
        pass(part, ['bankTo', 'type', 'fillBlank']);
    } else if (idx === 6) {
        pass(part, ['listenBank', 'bankFrom']);
        pass(part, ['bankFrom', 'listenBank']);
    } else {
        pass(part, ['type', 'fillBlank', 'bankTo']);
        pass(part, ['fillBlank', 'type', 'listenBank']);
        pass(part, ['listenBank', 'bankTo', 'type']);
    }
    spread(); return ex;
}

/* ---------- lesson engine ---------- */
let Q = null;      // lesson state
let mode = 'check'; // check | continue | exit
let checker = null;

// The final exam: 3 questions from every unit, all mixed together
function buildExam() {
    const wordKinds = ['toEn', 'toTarget', 'listen', 'type', 'spell', 'dictate'];
    const phraseKinds = ['bankTo', 'fillBlank', 'listenBank', 'type', 'bankFrom'];
    const ex = [];
    UNITS.forEach(unit => {
        const kinds = shuffle((unit.kind === 'words' ? wordKinds : phraseKinds).slice());
        shuffle(unit.items.slice()).slice(0, 3).forEach((it, i) => {
            let type = kinds[i];
            const w = it[S.lang];
            if (type === 'spell' && (w.includes(' ') || w.length < 3 || w.length > 12)) type = 'type';
            ex.push({ type, it, unit });
        });
    });
    return shuffle(ex);
}

function startExam() {
    const queue = buildExam();
    Q = { unit: { id: '__exam', items: [] }, exam: true, idx: 0, practice: false, lang: S.lang, queue, total: queue.length,
          done: 0, hearts: 10, mistakes: 0, missed: [], review: false, combo: 0, bonus: 0, boss: false };
    setupLessonTop();
    $('home').hidden = true;
    $('lesson').hidden = false;
    nextExercise();
}

function startLesson(unit, idx = 0) {
    const lv = level(S.lang, unit.id);   // a lesson that is already done can be played again as practice
    const queue = buildLesson(unit, idx);
    Q = { unit, idx, practice: idx < lv, lang: S.lang, queue, total: queue.length, done: 0, hearts: 7, mistakes: 0, missed: [], review: false, combo: 0, bonus: 0, boss: idx === 7 };
    setupLessonTop();
    $('home').hidden = true;
    $('lesson').hidden = false;
    nextExercise();
}

function leaveLesson() {
    if (window.speechSynthesis) speechSynthesis.cancel();
    Q = null;
    $('lesson').hidden = true;
    $('home').hidden = false;
    renderAll();
}

function setFeedback(kind, html, label, newMode) {
    $('fbm').innerHTML = mascot(kind === 'good' ? 'cheer' : 'sad');
    $('feedback').className = 'feedback ' + kind;
    $('msg').innerHTML = html;
    $('action').textContent = label;
    $('action').disabled = false;
    mode = newMode;
}

function resetFeedback() {
    $('fbm').innerHTML = '';
    $('feedback').className = 'feedback';
    $('msg').innerHTML = '';
    $('action').textContent = 'Check';
    $('action').disabled = true;
    mode = 'check';
}

function updateBar() {
    const pct = Q.review ? Q.reviewDone / Q.reviewTotal : (Q.total - Q.queue.length) / Q.total;
    $('fill').style.width = (pct * 100) + '%';
    $('hearts').textContent = Q.review ? '🔁 Review' : '❤ ' + Q.hearts;
}

// After the lesson: show the missed words with their translations, then ask them again
function startReview() {
    Q.review = true;
    Q.queue = shuffle(Q.missed.slice());
    Q.reviewTotal = Q.queue.length;
    Q.reviewDone = 0;
    updateBar();
    resetFeedback();
    const L = LANGS[Q.lang];
    const rows = Q.missed.map(ex => `<tr><td><b>${esc(ex.it[Q.lang])}</b></td><td>${esc(ex.it.en)}</td><td class="de">${esc(ex.it.de || '')}</td></tr>`).join('');
    $('stage').innerHTML = `<div class="result">${mascot('happy')}<h2>Let's review your mistakes</h2>
        <p>Look at these ${L.name} words again, then try them one more time.</p>
        <table class="cmp review"><tr><th>${L.name}</th><th>English</th><th>Deutsch</th></tr>${rows}</table></div>`;
    $('action').textContent = 'Start review';
    $('action').disabled = false;
    mode = 'review';
    checker = null;
}

function nextExercise() {
    updateBar();
    if (!Q.queue.length) return (!Q.review && Q.missed.length) ? startReview() : finishLesson();
    resetFeedback();
    const ex = Q.queue[0];
    ({ toEn: mcExercise, toTarget: mcExercise, listen: mcExercise, type: typeExercise, dictate: typeExercise, spell: spellExercise, fillBlank: fillExercise, match: matchExercise,
       bankTo: bankExercise, bankFrom: bankExercise, listenBank: bankExercise })[ex.type](ex);
}

function setupLessonTop() {
    document.querySelector('.lesson-top').classList.toggle('boss', !!Q.boss);
    $('boss').innerHTML = Q.boss ? troll() : '';
    $('combo').textContent = '';
}
function showCombo() {
    const el = $('combo');
    el.textContent = Q.combo >= 3 ? '⚡ ' + Q.combo + ' in a row' : '';
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
}

const GOOD = ['Correct!', 'Great!', 'Nice one!', 'Perfect!', 'Well done!'];

// Called by an exercise with its result. res = { ok, answer, note }
function grade(res) {
    const ex = Q.queue.shift();
    const de = ex.it && ex.it.de ? `<small class="de">Auf Deutsch: <b>${esc(ex.it.de)}</b></small>` : '';
    if (res.ok) {
        Q.done++;
        if (Q.review) Q.reviewDone++;
        Q.combo++;
        S.stats.combo = Math.max(S.stats.combo, Q.combo);
        if (Q.combo % 5 === 0 && !Q.review) Q.bonus = Math.min(15, Q.bonus + 2);   // +2 XP every 5th answer in a row, 15 at most
        sound('right', Q.combo);
        showCombo();
        if (Q.boss) hitBoss(true);
        setFeedback('good', cheer() + (res.note ? `<small>${esc(res.note)}</small>` : '') + de, 'Continue', 'continue');
    } else {
        if (Q.review) {
            Q.queue.push(ex);            // in the review: keep asking until it is right, no hearts lost
        } else {
            Q.hearts--; Q.mistakes++;
            if (!Q.missed.includes(ex)) Q.missed.push(ex); // reviewed at the end
        }
        Q.combo = 0;
        showCombo();
        if (Q.boss) hitBoss(false);
        sound('wrong');
        setFeedback('wrong', `Correct answer:<small>${esc(res.answer)}</small>` + de, 'Continue', 'continue');
    }
    updateBar();
}

$('action').addEventListener('click', () => {
    if (mode === 'check' && checker) { grade(checker()); }
    else if (mode === 'continue') { Q.hearts <= 0 ? failLesson() : nextExercise(); }
    else if (mode === 'review') nextExercise();
    else if (mode === 'exit') leaveLesson();
});
$('quit').addEventListener('click', () => { if (confirm('Quit this lesson? Progress will be lost.')) leaveLesson(); });
document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !$('lesson').hidden && !$('action').disabled) $('action').click();
});

function failLesson() {
    $('fbm').innerHTML = '';
    $('feedback').className = 'feedback';
    $('stage').innerHTML = `<div class="result">${mascot('sad')}<h2>Out of hearts</h2><p>Try again, you will get it.</p></div>`;
    $('msg').innerHTML = '';
    $('action').textContent = 'Back';
    mode = 'exit';
}

function finishLesson() {
    $('fbm').innerHTML = '';
    sound('done');
    const xp = (Q.exam ? 50 : 10 + (Q.mistakes === 0 ? 5 : 0)) + Q.bonus;   // the XP itself is added in afterLesson()
    const y = new Date(); y.setDate(y.getDate() - 1);
    const grew = S.last !== todayStr();
    if (grew) { S.streak = S.last === todayStr(y) ? S.streak + 1 : 1; S.last = todayStr(); }
    S.days = S.days || [];
    if (!S.days.includes(todayStr())) S.days = [...S.days, todayStr()].slice(-90);
    S.levels[Q.lang] = S.levels[Q.lang] || {};
    let pct = 0;
    if (Q.exam) {
        pct = Math.round((Q.total - Q.missed.length) / Q.total * 100);   // answered right the first time
        S.exam = S.exam || {};
        S.exam[Q.lang] = Math.max(S.exam[Q.lang] || 0, pct);
    } else {
        const done = level(Q.lang, Q.unit.id);
        if (Q.idx === done) S.levels[Q.lang][Q.unit.id] = Math.min(LESSONS, done + 1);   // practice runs do not add progress
    }
    save();
    const extra = afterLesson({ xp, perfect: Q.mistakes === 0, boss: Q.boss, exam: Q.exam, practice: Q.practice });
    $('feedback').className = 'feedback good';
    $('stage').innerHTML = `<div class="result"><div class="${Q.idx === LESSONS - 1 || Q.exam ? 'dance' : ''}">${mascot('cheer')}</div><h2>${Q.exam ? 'Final exam passed! ' + pct + '%' : Q.practice ? 'Practice complete!' : (Q.boss ? 'Troll defeated! ' : '') + 'Lesson ' + (Q.idx + 1) + ' of ' + LESSONS + ' complete!'}</h2>${grew ? `<div class="streak-up">🔥 ${S.streak} day streak!</div>` : ''}
        <div class="tally"><div><span>XP</span>+${xp}</div><div><span>Mistakes</span>${Q.mistakes}</div><div><span>Streak</span>🔥 ${S.streak}</div></div>${extra}</div>`;
    $('msg').innerHTML = Q.mistakes === 0 ? 'Flawless!' : 'Keep practising!';
    $('action').textContent = 'Continue';
    $('action').disabled = false;
    mode = 'exit';
    checker = null;
}

/* ---------- exercise types ---------- */
// Only words you have already met may appear as wrong options: lesson 1 knows the first half of a unit, later lessons the whole unit.
function knownItems(unit, idx) {
    return idx === 0 ? unit.items.slice(0, Math.ceil(unit.items.length / 2)) : unit.items;
}

function distractors(ex, key, n) {
    const right = ex.it[key];
    return shuffle(knownItems(ex.unit || Q.unit, ex.unit ? 8 : Q.idx).map(i => i[key]).filter((v, i, a) => v !== right && a.indexOf(v) === i)).slice(0, n);
}

function mcExercise(ex) {
    const t = Q.lang, it = ex.it;
    let prompt, show = '', key, listen = false;
    if (ex.type === 'toEn') { prompt = 'What does this mean?'; show = it[t]; key = 'en'; }
    else if (ex.type === 'toTarget') { prompt = `Choose the ${LANGS[t].name} word for “${it.en}”`; key = t; }
    else { prompt = 'Tap what you hear'; key = t; listen = true; }
    const opts = shuffle([it[key], ...distractors(ex, key, 3)]);
    let picked = null;
    $('stage').innerHTML = `<div class="prompt">${esc(prompt)}</div>
        <div class="say">${show || listen ? `<button class="speaker" id="spk">🔊</button>` : ''}${show ? `<span class="big-word">${esc(show)}</span>` : ''}</div>
        <div class="options">${opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
    const spk = $('spk');
    if (spk) { spk.onclick = () => speak(it[t]); if (listen || show) speak(it[t]); }
    document.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        if (mode !== 'check') return;
        document.querySelectorAll('.opt').forEach(x => x.classList.remove('sel'));
        b.classList.add('sel');
        picked = opts[b.dataset.i];
        $('action').disabled = false;
    });
    checker = () => {
        const ok = picked === it[key];
        document.querySelectorAll('.opt').forEach(b => {
            if (opts[b.dataset.i] === it[key]) b.classList.add('ok');
            else if (b.classList.contains('sel')) b.classList.add('bad');
        });
        if (ok && key === t) speak(it[t]);
        return { ok, answer: it[key] };
    };
}

function typeExercise(ex) {
    const t = Q.lang, it = ex.it;
    const dict = ex.type === 'dictate';   // dictation: hear it, write it
    $('stage').innerHTML = `<div class="prompt">${dict ? 'Write what you hear' : 'Write this in ' + LANGS[t].name}</div>
        <div class="say">${dict ? '<button class="speaker" id="spk">🔊</button>' : `<span class="big-word">${esc(it.en)}</span>`}</div>
        <input class="text-in" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type your answer">
        <div class="charrow">${LANGS[t].chars.map(c => `<button class="tile" data-c="${c}">${c}</button>`).join('')}</div>`;
    if (dict) { $('spk').onclick = () => speak(it[t]); speak(it[t]); }
    const inp = $('ans');
    inp.focus();
    inp.oninput = () => { if (mode === 'check') $('action').disabled = !inp.value.trim(); };
    document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { inp.value += b.dataset.c; inp.oninput(); inp.focus(); });
    checker = () => {
        const v = inp.value;
        let res;
        if (norm(v) === norm(it[t])) res = { ok: true };
        else if (plain(v) === plain(it[t])) res = { ok: true, note: `Mind the spelling: ${it[t]}` };
        else res = { ok: false, answer: it[t] };
        inp.disabled = true;
        if (res.ok) speak(it[t]);
        return res;
    };
}

function matchExercise(ex) {
    const t = Q.lang;
    const left = shuffle(ex.pairs.map((p, i) => ({ i, text: p.en })));
    const right = shuffle(ex.pairs.map((p, i) => ({ i, text: p[t] })));
    let selL = null, remaining = ex.pairs.length;
    $('stage').innerHTML = `<div class="prompt">Tap the matching pairs</div><div class="match">
        <div class="col">${left.map(o => `<button class="opt" data-s="l" data-i="${o.i}">${esc(o.text)}</button>`).join('')}</div>
        <div class="col">${right.map(o => `<button class="opt" data-s="r" data-i="${o.i}">${esc(o.text)}</button>`).join('')}</div></div>`;
    checker = null;
    document.querySelectorAll('.match .opt').forEach(b => b.onclick = () => {
        if (mode !== 'check') return;
        if (b.dataset.s === 'l') {
            document.querySelectorAll('.match [data-s=l]').forEach(x => x.classList.remove('sel'));
            b.classList.add('sel'); selL = b; return;
        }
        if (!selL) return;
        if (selL.dataset.i === b.dataset.i) {
            sound('tap'); speak(ex.pairs[b.dataset.i][t]);
            selL.classList.add('done'); b.classList.add('done'); selL = null;
            if (--remaining === 0) {
                Q.queue.shift(); Q.done++; updateBar(); sound('right');
                setFeedback('good', 'All matched!', 'Continue', 'continue');
            }
        } else {
            [selL, b].forEach(x => { x.classList.add('shake', 'bad'); setTimeout(() => x.classList.remove('shake', 'bad'), 400); });
            selL.classList.remove('sel'); selL = null;
            Q.hearts--; Q.mistakes++; updateBar(); sound('wrong');
            if (Q.hearts <= 0) failLesson();
        }
    });
}

// Spell the word with letter tiles
function spellExercise(ex) {
    const t = Q.lang, it = ex.it, word = it[t].toLowerCase();
    const letters = [...word];
    const pool = [...new Set([...LANGS[t].chars, ...'aeiorstnlk'])].filter(c => !letters.includes(c));
    const tiles = shuffle([...letters, ...shuffle(pool).slice(0, 2)]);
    const chosen = [];
    $('stage').innerHTML = `<div class="prompt">Spell it in ${LANGS[t].name}</div>
        <div class="say"><button class="speaker" id="spk">🔊</button><span class="big-word">${esc(it.en)}</span></div>
        <div class="answer-line" id="line"></div><div class="tiles" id="bank"></div>`;
    $('spk').onclick = () => speak(it[t]);
    function draw() {
        $('line').innerHTML = chosen.map(i => `<button class="tile" data-r="${i}">${esc(tiles[i])}</button>`).join('');
        $('bank').innerHTML = tiles.map((w, i) => `<button class="tile ${chosen.includes(i) ? 'used' : ''}" data-a="${i}">${esc(w)}</button>`).join('');
        $('action').disabled = mode !== 'check' || chosen.length === 0;
    }
    $('stage').onclick = e => {
        if (mode !== 'check') return;
        const a = e.target.closest('[data-a]'), r = e.target.closest('[data-r]');
        if (a && !chosen.includes(+a.dataset.a)) chosen.push(+a.dataset.a);
        else if (r) chosen.splice(chosen.indexOf(+r.dataset.r), 1);
        else return;
        draw();
    };
    draw();
    checker = () => {
        const ok = chosen.map(i => tiles[i]).join('') === word;
        if (ok) speak(it[t]);
        return { ok, answer: it[t] };
    };
}

// Fill in the missing word of a sentence
function fillExercise(ex) {
    const t = Q.lang, it = ex.it;
    const words = it[t].split(' ');
    const clean = w => w.replace(/[?.!,]/g, '');
    let cands = words.map((w, i) => i).filter(i => clean(words[i]).length >= 3 && clean(words[i]) !== 'Anna');
    if (!cands.length) cands = words.map((w, i) => i);
    const bi = cands[Math.floor(Math.random() * cands.length)];
    const cap = bi === 0;
    const fmt = w => cap ? w[0].toUpperCase() + w.slice(1) : w;
    const answer = fmt(clean(words[bi]).toLowerCase());
    const have = new Set(tokens(it[t]).map(w => w.toLowerCase()));
    const pool = [...new Set(knownItems(ex.unit || Q.unit, ex.unit ? 8 : Q.idx).flatMap(i => tokens(i[t])).map(w => w.toLowerCase()))].filter(w => !have.has(w) && w !== 'anna');
    const opts = shuffle([answer, ...shuffle(pool).slice(0, 3).map(fmt)]);
    const shown = words.map((w, i) => i === bi ? '<span class="blank">______</span>' + (/[?.!,]$/.test(w) ? w.slice(-1) : '') : esc(w)).join(' ');
    let picked = null;
    $('stage').innerHTML = `<div class="prompt">Fill in the missing word</div>
        <div class="say"><button class="speaker" id="spk">🔊</button><span class="big-word">${shown}</span></div>
        <p class="hint">${esc(it.en)}</p>
        <div class="options">${opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
    $('spk').onclick = () => speak(it[t]);
    document.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        if (mode !== 'check') return;
        document.querySelectorAll('.opt').forEach(x => x.classList.remove('sel'));
        b.classList.add('sel');
        picked = opts[b.dataset.i];
        $('action').disabled = false;
    });
    checker = () => {
        const ok = picked === answer;
        document.querySelectorAll('.opt').forEach(b => {
            if (opts[b.dataset.i] === answer) b.classList.add('ok');
            else if (b.classList.contains('sel')) b.classList.add('bad');
        });
        if (ok) speak(it[t]);
        return { ok, answer: it[t] };
    };
}

function bankExercise(ex) {
    const t = Q.lang, it = ex.it;
    const targetSide = ex.type !== 'bankFrom';   // build the foreign sentence?
    const key = targetSide ? t : 'en';
    const answer = tokens(it[key]);
    const have = new Set(answer.map(w => w.toLowerCase()));
    const extra = shuffle(knownItems(ex.unit || Q.unit, ex.unit ? 8 : Q.idx).flatMap(i => tokens(i[key])).filter(w => !have.has(w.toLowerCase())));
    const uniq = [...new Map(extra.map(w => [w.toLowerCase(), w])).values()].slice(0, 3);
    const tiles = shuffle([...answer, ...uniq]);
    const chosen = [];
    const prompt = ex.type === 'bankTo' ? `Translate into ${LANGS[t].name}` : ex.type === 'bankFrom' ? 'Translate into English' : 'Tap what you hear';
    const shown = ex.type === 'bankTo' ? it.en : ex.type === 'bankFrom' ? it[t] : '';
    $('stage').innerHTML = `<div class="prompt">${esc(prompt)}</div>
        <div class="say">${ex.type !== 'bankTo' ? '<button class="speaker" id="spk">🔊</button>' : ''}${shown ? `<span class="big-word">${esc(shown)}</span>` : ''}</div>
        <div class="answer-line" id="line"></div><div class="tiles" id="bank"></div>`;
    const spk = $('spk');
    if (spk) { spk.onclick = () => speak(it[t]); speak(it[t]); }
    function draw() {
        $('line').innerHTML = chosen.map(i => `<button class="tile" data-r="${i}">${esc(tiles[i])}</button>`).join('');
        $('bank').innerHTML = tiles.map((w, i) => `<button class="tile ${chosen.includes(i) ? 'used' : ''}" data-a="${i}">${esc(w)}</button>`).join('');
        $('action').disabled = mode !== 'check' || chosen.length === 0;
    }
    $('stage').onclick = e => {
        if (mode !== 'check') return;
        const a = e.target.closest('[data-a]'), r = e.target.closest('[data-r]');
        if (a && !chosen.includes(+a.dataset.a)) chosen.push(+a.dataset.a);
        else if (r) chosen.splice(chosen.indexOf(+r.dataset.r), 1);
        else return;
        draw();
    };
    draw();
    checker = () => {
        const ok = chosen.map(i => tiles[i].toLowerCase()).join(' ') === answer.map(w => w.toLowerCase()).join(' ');
        if (ok && key === t) speak(it[t]);
        return { ok, answer: it[key] };
    };
}

renderAll();
