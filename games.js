/* Extras for Norden: gems, shop, quests, league, badges, mini games, stories, facts.
   Loaded before app.js. Everything here only runs after the page is ready. */

const choice = a => a[Math.floor(Math.random() * a.length)];

/* ---------- state ---------- */
function ensureState() {
    const defaults = {
        gems: 0, goal: 30, goalPaid: '', today: { d: '', xp: 0 }, week: { k: '', xp: 0, lessons: 0, perfect: 0, paid: {} },
        chests: {}, owned: ['scarf-red'], equipped: { scarf: 'scarf-red' }, badges: {}, best: {}, tier: 0,
        facts: {}, stats: { lessons: 0, perfect: 0, combo: 0, games: 0, bosses: 0 }, notice: ''
    };
    for (const k in defaults) if (S[k] === undefined) S[k] = defaults[k];
    for (const k in defaults.stats) if (S.stats[k] === undefined) S.stats[k] = 0;
    rollover();
}

function weekKey(date = new Date()) {
    const d = new Date(date);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));   // Monday
    return todayStr(d);
}

function rollover() {
    if (S.today.d !== todayStr()) S.today = { d: todayStr(), xp: 0 };
    if (S.week.k !== weekKey()) {
        if (S.week.k) settleLeague();
        S.week = { k: weekKey(), xp: 0, lessons: 0, perfect: 0, paid: {} };
    }
}

function toast(msg) {
    let box = document.getElementById('toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); }
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => t.remove(), 3600);
}

function addGems(n) { S.gems += n; save(); renderTop(); }

function addXp(n) {
    rollover();
    S.xp += n; S.today.xp += n; S.week.xp += n;
    if (S.today.xp >= S.goal && S.goalPaid !== todayStr()) {
        S.goalPaid = todayStr();
        S.gems += 5;
        toast('Daily goal reached! +5 💎');
    }
    checkQuests(); checkBadges(); save(); renderTop();
}

/* ---------- levels ---------- */
const TITLES = [[0, 'Rookie'], [100, 'Wanderer'], [300, 'Viking'], [700, 'Jarl'], [1500, 'Konung'], [3000, 'Legend']];
function levelInfo() {
    let i = 0;
    TITLES.forEach(([xp], k) => { if (S.xp >= xp) i = k; });
    const next = TITLES[i + 1];
    const pct = next ? (S.xp - TITLES[i][0]) / (next[0] - TITLES[i][0]) : 1;
    return { n: i + 1, title: TITLES[i][1], next, pct };
}

/* ---------- quests ---------- */
const QUESTS = [
    { id: 'xp200', text: 'Earn 200 XP', goal: 200, get: () => S.week.xp, gems: 20 },
    { id: 'lessons5', text: 'Finish 5 lessons', goal: 5, get: () => S.week.lessons, gems: 15 },
    { id: 'perfect3', text: 'Finish 3 lessons without a mistake', goal: 3, get: () => S.week.perfect, gems: 25 }
];
function checkQuests() {
    QUESTS.forEach(q => {
        if (!S.week.paid[q.id] && q.get() >= q.goal) {
            S.week.paid[q.id] = true; S.gems += q.gems;
            toast('Quest done: ' + q.text + '  +' + q.gems + ' 💎');
        }
    });
}

/* ---------- badges ---------- */
const BADGES = [
    { id: 'first', icon: '👣', name: 'First steps', text: 'Finish a lesson', test: () => S.stats.lessons >= 1 },
    { id: 'ten', icon: '📚', name: 'Bookworm', text: 'Finish 10 lessons', test: () => S.stats.lessons >= 10 },
    { id: 'perfect', icon: '💯', name: 'Flawless', text: 'A lesson without a mistake', test: () => S.stats.perfect >= 1 },
    { id: 'xp100', icon: '⭐', name: '100 XP', text: 'Earn 100 XP', test: () => S.xp >= 100 },
    { id: 'xp1000', icon: '🌟', name: '1000 XP', text: 'Earn 1000 XP', test: () => S.xp >= 1000 },
    { id: 'streak3', icon: '🔥', name: 'On fire', text: '3 day streak', test: () => S.streak >= 3 },
    { id: 'streak7', icon: '🪖', name: 'Week warrior', text: '7 day streak (free Viking helmet)', test: () => S.streak >= 7 },
    { id: 'streak30', icon: '👑', name: 'Month master', text: '30 day streak (free crown)', test: () => S.streak >= 30 },
    { id: 'combo10', icon: '⚡', name: 'Combo king', text: '10 right answers in a row', test: () => S.stats.combo >= 10 },
    { id: 'boss', icon: '👹', name: 'Troll slayer', text: 'Beat a boss lesson', test: () => S.stats.bosses >= 1 },
    { id: 'gamer', icon: '🎮', name: 'Gamer', text: 'Play 5 mini games', test: () => S.stats.games >= 5 },
    { id: 'timed20', icon: '⏱️', name: 'Speedster', text: 'Score 20 in the timed challenge', test: () => Object.values(S.best.timed || {}).some(v => v >= 20) },
    { id: 'exam', icon: '🏆', name: 'Graduate', text: 'Pass the final exam', test: () => Object.keys(S.exam || {}).length > 0 },
    { id: 'poly', icon: '🌍', name: 'Polyglot', text: 'Learn in 2 languages', test: () => Object.keys(S.levels).filter(l => Object.values(S.levels[l]).some(v => v > 0)).length >= 2 },
    { id: 'rich', icon: '💎', name: 'Rich', text: 'Own 100 gems', test: () => S.gems >= 100 }
];
function checkBadges() {
    BADGES.forEach(b => {
        if (!S.badges[b.id] && b.test()) {
            S.badges[b.id] = todayStr();
            toast('🏅 New badge: ' + b.name);
            if (b.id === 'streak7' && !S.owned.includes('viking')) S.owned.push('viking');
            if (b.id === 'streak30' && !S.owned.includes('crown')) S.owned.push('crown');
        }
    });
}

/* ---------- shop and outfits for Älgis ---------- */
const SHOP = [
    { id: 'scarf-red', name: 'Red scarf', price: 0, slot: 'scarf', color: '#d6453d', icon: '🧣' },
    { id: 'scarf-blue', name: 'Blue scarf', price: 10, slot: 'scarf', color: '#2f6fdb', icon: '🧣' },
    { id: 'scarf-green', name: 'Green scarf', price: 10, slot: 'scarf', color: '#3aa65a', icon: '🧣' },
    { id: 'scarf-gold', name: 'Gold scarf', price: 30, slot: 'scarf', color: '#f5b83d', icon: '🧣' },
    { id: 'santa', name: 'Santa hat', price: 15, slot: 'hat', icon: '🎅' },
    { id: 'tophat', name: 'Top hat', price: 25, slot: 'hat', icon: '🎩' },
    { id: 'shades', name: 'Sunglasses', price: 15, slot: 'face', icon: '🕶️' },
    { id: 'viking', name: 'Viking helmet', price: 0, slot: 'hat', icon: '🪖', gift: '7 day streak' },
    { id: 'crown', name: 'Crown', price: 0, slot: 'hat', icon: '👑', gift: '30 day streak' }
];
const OUTFIT_SVG = {
    viking: '<path d="M36 38 L24 22 Q30 20 34 28Z M84 38 L96 22 Q90 20 86 28Z" fill="#f4ead2" stroke="#b5a77f" stroke-width="2"/><path d="M36 38 Q60 6 84 38 Q60 30 36 38Z" fill="#9aa5b1" stroke="#6b7785" stroke-width="2.5"/><rect x="34" y="36" width="52" height="6" rx="3" fill="#6b7785"/>',
    crown: '<path d="M40 36 L44 18 L52 28 L60 14 L68 28 L76 18 L80 36Z" fill="#f5b83d" stroke="#c98a12" stroke-width="2.5" stroke-linejoin="round"/><circle cx="44" cy="18" r="2.5" fill="#d6453d"/><circle cx="60" cy="14" r="2.5" fill="#2f6fdb"/><circle cx="76" cy="18" r="2.5" fill="#d6453d"/>',
    santa: '<path d="M38 38 Q44 8 78 10 Q76 24 82 38Z" fill="#d6453d"/><rect x="34" y="34" width="52" height="9" rx="4.5" fill="#fff"/><circle cx="80" cy="10" r="6" fill="#fff"/>',
    tophat: '<rect x="44" y="6" width="32" height="30" rx="3" fill="#2b2b33"/><rect x="36" y="32" width="48" height="7" rx="3.5" fill="#2b2b33"/><rect x="44" y="26" width="32" height="5" fill="#d6453d"/>',
    shades: '<rect x="40" y="51" width="18" height="12" rx="4" fill="#15151b"/><rect x="62" y="51" width="18" height="12" rx="4" fill="#15151b"/><path d="M58 56 H62" stroke="#15151b" stroke-width="3"/>'
};
const scarfColor = () => (SHOP.find(i => i.id === (S.equipped && S.equipped.scarf)) || SHOP[0]).color;
const outfitSvg = () => ['hat', 'face'].map(slot => OUTFIT_SVG[S.equipped && S.equipped[slot]] || '').join('');

/* ---------- cheers in the language you learn ---------- */
const CHEERS = {
    sv: ['Bra jobbat!', 'Fantastiskt!', 'Snyggt!', 'Perfekt!', 'Grymt!'],
    no: ['Bra jobba!', 'Fantastisk!', 'Kjempebra!', 'Supert!', 'Perfekt!'],
    da: ['Godt klaret!', 'Fantastisk!', 'Flot!', 'Super!', 'Perfekt!'],
    fi: ['Hienoa!', 'Loistavaa!', 'Mahtavaa!', 'Erinomaista!', 'Täydellistä!']
};
const cheer = () => choice(CHEERS[S.lang] || ['Great!']);

/* ---------- facts ---------- */
const FACTS = {
    sv: ['Fika is a Swedish tradition: a coffee break with something sweet, often a cinnamon bun (kanelbulle).',
        '“Lagom” means “just the right amount”. It is a very Swedish idea.',
        'Thanks to “allemansrätten” you may walk and camp in nature almost anywhere in Sweden.',
        'On 13 December Swedes celebrate Lucia with candles, songs and saffron buns.',
        'In Swedish, å, ä and ö come after z in the alphabet.',
        'Swedish has different words for each grandparent: mormor and morfar (mother’s side), farmor and farfar (father’s side).',
        'At Midsommar Swedes dance around a flower-covered pole and eat herring and new potatoes.'],
    no: ['“Friluftsliv” means “open-air life”: spending time outdoors in every kind of weather.',
        'Norway has two written languages: Bokmål and Nynorsk.',
        '17 May is Norway’s national day, with children’s parades and traditional costumes called bunad.',
        '“Ha det” literally means “have it”. Norwegians use it to say goodbye.',
        'In the Norwegian alphabet æ, ø and å come at the very end.',
        'Many Norwegians eat brunost, a sweet brown cheese, on bread.',
        '“Koselig” is the Norwegian word for cosy, and Norwegians love a koselig evening.'],
    da: ['“Hygge” is the Danish idea of cosiness: candles, friends and warm drinks.',
        'Danish numbers are odd: 50 is “halvtreds”, short for “half the way to three times twenty”.',
        'Danish is famous for its soft d, which sounds a bit like the English “th” in “the”.',
        'The Danish flag, the Dannebrog, is one of the oldest national flags still in use.',
        'LEGO is Danish. The name comes from “leg godt”, which means “play well”.',
        'Smørrebrød is the Danish open sandwich, usually on dark rye bread.',
        'In the Danish alphabet æ, ø and å come at the end. Å replaced “aa” in 1948.'],
    fi: ['Finnish is not related to Swedish. It belongs to the Uralic family, together with Estonian and Hungarian.',
        'The word “sauna” is Finnish, and Finns take the sauna very seriously.',
        'Finnish has 15 grammatical cases.',
        'Finnish is pronounced the way it is written, and the stress is always on the first syllable.',
        '“Sisu” is a Finnish word for grit and determination.',
        'Finnish has no “he” or “she”: the single word “hän” covers both.',
        'The Kalevala is Finland’s national epic.']
};
function nextFact() {
    const list = FACTS[S.lang];
    const i = (S.facts[S.lang] || 0) % list.length;
    S.facts[S.lang] = i + 1;
    return list[i];
}

/* ---------- called when a lesson is finished ---------- */
// info = { xp, perfect, boss, exam, practice }. Returns html for the result screen.
function afterLesson(info) {
    rollover();
    S.stats.lessons++;
    S.week.lessons++;
    if (info.perfect) { S.stats.perfect++; S.week.perfect++; }
    if (info.boss && !info.practice) S.stats.bosses++;
    let gems = info.practice ? 1 : 2 + (info.perfect ? 3 : 0) + (info.boss ? 10 : 0) + (info.exam ? 30 : 0);
    S.gems += gems;
    addXp(info.xp);
    return `<div class="tally"><div><span>Gems</span>+${gems} 💎</div></div>
        <div class="fact"><b>Did you know?</b> ${esc(nextFact())}</div>`;
}

/* ---------- chests on the path ---------- */
function chestHtml(unit, k, x) {
    const key = S.lang + ':' + unit.id + ':' + k;
    const state = S.chests[key] ? 'open' : level(S.lang, unit.id) > k ? 'ready' : 'locked';
    return `<div class="lesson-slot" style="--x:${x}px"><button class="chest ${state}" data-chest="${key}" ${state === 'ready' ? '' : 'disabled'} title="Treasure chest">${state === 'open' ? '🎁' : '🧰'}</button></div>`;
}
function openChest(key) {
    if (S.chests[key]) return;
    S.chests[key] = true;
    const gems = 5 + Math.floor(Math.random() * 11);
    const xp = 5 + Math.floor(Math.random() * 11);
    S.gems += gems;
    addXp(xp);
    sound('done');
    toast('Chest opened!  +' + gems + ' 💎  +' + xp + ' XP');
    renderAll();
}

/* ---------- daily goal card ---------- */
function goalCard() {
    rollover();
    const pct = Math.min(100, Math.round(S.today.xp / S.goal * 100));
    return `<div class="goal-card"><div class="ring" style="--p:${pct}"><span>${pct}%</span></div>
        <div><b>Daily goal</b><span class="muted">${S.today.xp} of ${S.goal} XP today${pct >= 100 ? ' ✓' : ''}</span></div></div>`;
}

/* ---------- league (the other players are bots) ---------- */
const BOT_NAMES = ['Astrid', 'Bjørn', 'Freja', 'Lars', 'Ingrid', 'Sven', 'Maja', 'Erik', 'Sigrid', 'Olav', 'Linnea', 'Mikkel', 'Elsa', 'Anders'];
const TIERS = ['Bronze', 'Silver', 'Gold', 'Sapphire', 'Diamond'];
function hashStr(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
function seeded(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function leagueRows(wk, myXp, tier, frac) {
    const r = seeded(hashStr(wk + ':' + tier));
    const bots = BOT_NAMES.map(n => ({ n, k: r() })).sort((a, b) => a.k - b.k).slice(0, 9)
        .map(b => ({ n: b.n, xp: Math.round((60 + r() * 240) * (1 + tier * 0.35) * frac) }));
    return [...bots, { n: 'You', xp: myXp, me: true }].sort((a, b) => b.xp - a.xp);
}
function weekFraction() {
    const start = new Date(weekKey() + 'T00:00:00').getTime();
    return Math.min(1, (Date.now() - start) / (7 * 864e5) * 1.15);
}
function settleLeague() {
    const rows = leagueRows(S.week.k, S.week.xp, S.tier, 1);
    const rank = rows.findIndex(r => r.me) + 1;
    let msg = 'Last week you finished #' + rank + ' in the ' + TIERS[S.tier] + ' league.';
    if (S.week.xp > 0 && rank <= 3 && S.tier < TIERS.length - 1) { S.tier++; msg += ' Promoted to ' + TIERS[S.tier] + '!'; }
    else if (rank >= 8 && S.tier > 0) { S.tier--; msg += ' Moved down to ' + TIERS[S.tier] + '.'; }
    S.notice = msg;
}

/* ---------- tabs: Play and Me ---------- */
function renderPlay() {
    const best = k => (S.best[k] && S.best[k][S.lang]) ? ` · best ${S.best[k][S.lang]}` : '';
    const cards = [
        ['timed', '⏱️', 'Timed challenge', '60 seconds. Answer as many words as you can.' + best('timed')],
        ['hangman', '🔤', 'Hangman', 'Guess the hidden word letter by letter.'],
        ['search', '🔎', 'Word search', 'Find the hidden words in the grid.'],
        ['memory', '🃏', 'Memory', 'Match each word with its meaning.'],
        ['detective', '🕵️', 'Language detective', 'Is this word Swedish, Norwegian or Danish?' + best('detective')],
        ['story', '💬', 'Story: at the café', 'A mini film where you answer the waiter, and a conversation in ' + LANGS[S.lang].name + '.']
    ];
    $('play').innerHTML = `<div class="game-grid">${cards.map(c =>
        `<button class="game-card ${gameNeed(c[0]) ? 'locked' : ''}" data-game="${c[0]}"><span class="gi">${c[1]}</span><b>${c[2]}</b><small>${gameNeed(c[0]) ? '🔒 Learn ' + gameNeed(c[0]) + ' more words first' : c[3]}</small></button>`).join('')}</div>
        <p class="hint">The games only use words you have already learned in ${LANGS[S.lang].name}. Every game earns gems 💎.</p>`;
}

function renderMe() {
    rollover();
    const li = levelInfo();
    const frac = weekFraction();
    const rows = leagueRows(S.week.k, S.week.xp, S.tier, frac);
    const goalOpts = [10, 20, 30, 50].map(g => `<button class="chip ${S.goal === g ? 'active' : ''}" data-goal="${g}">${g} XP</button>`).join('');
    let html = '';
    if (S.notice) { html += `<div class="notice">${esc(S.notice)}</div>`; S.notice = ''; save(); }
    html += `<div class="profile">${mascot('happy')}<div><h2>Level ${li.n} · ${li.title}</h2>
        <div class="xpbar"><div style="width:${Math.round(li.pct * 100)}%"></div></div>
        <span class="muted">${S.xp} XP${li.next ? ' · ' + (li.next[0] - S.xp) + ' to ' + li.next[1] : ' · max level'}</span>
        <div class="gem-line">💎 <b>${S.gems}</b> gems</div></div></div>`;
    html += `<h3>Daily goal</h3>${goalCard()}<div class="compare-controls">${goalOpts}</div>`;
    html += `<h3>Weekly quests</h3>` + QUESTS.map(q => {
        const v = Math.min(q.goal, q.get());
        return `<div class="quest ${S.week.paid[q.id] ? 'done' : ''}"><div><b>${q.text}</b><span class="muted"> +${q.gems} 💎</span></div>
            <div class="xpbar"><div style="width:${v / q.goal * 100}%"></div></div><small>${v} / ${q.goal}</small></div>`;
    }).join('');
    html += `<h3>${TIERS[S.tier]} league</h3><table class="cmp league">${rows.map((r, i) =>
        `<tr class="${r.me ? 'me' : ''}"><td>${i + 1}</td><td>${r.me ? '⭐ ' : ''}${r.n}</td><td>${r.xp} XP</td></tr>`).join('')}</table>
        <p class="hint">Top 3 move up at the end of the week, the bottom 3 move down. The other players are bots.</p>`;
    html += `<h3>Badges</h3><div class="badges">${BADGES.map(b =>
        `<div class="badge ${S.badges[b.id] ? 'on' : ''}" title="${esc(b.text)}"><span>${b.icon}</span><small>${b.name}</small></div>`).join('')}</div>`;
    html += `<h3>Shop</h3><div class="shop">${SHOP.map(it => {
        const own = S.owned.includes(it.id), eq = S.equipped[it.slot] === it.id;
        const btn = eq ? (it.slot === 'scarf' ? '<span class="muted">Wearing</span>' : `<button data-shop="unequip:${it.id}">Take off</button>`)
            : own ? `<button data-shop="equip:${it.id}">Wear</button>`
            : it.gift ? `<span class="muted">Win: ${it.gift}</span>`
            : `<button data-shop="buy:${it.id}" ${S.gems < it.price ? 'disabled' : ''}>${it.price} 💎</button>`;
        return `<div class="shop-item ${eq ? 'eq' : ''}"><span class="si">${it.icon}</span><b>${it.name}</b>${btn}</div>`;
    }).join('')}</div>`;
    $('me').innerHTML = html;
}

function shopAction(act) {
    const [what, id] = act.split(':');
    const it = SHOP.find(i => i.id === id);
    if (what === 'buy' && S.gems >= it.price && !S.owned.includes(id)) { S.gems -= it.price; S.owned.push(id); S.equipped[it.slot] = id; sound('done'); }
    else if (what === 'equip') S.equipped[it.slot] = id;
    else if (what === 'unequip') delete S.equipped[it.slot];
    save(); renderAll();
}

/* ---------- boss ---------- */
function troll() {
    return '<svg viewBox="0 0 80 80" class="troll" role="img" aria-label="Troll"><path d="M18 26 L10 8 L28 20Z M62 26 L70 8 L52 20Z" fill="#6b4a2b"/>' +
        '<ellipse cx="40" cy="44" rx="30" ry="29" fill="#6fae52" stroke="#4a7d35" stroke-width="3"/>' +
        '<circle cx="29" cy="38" r="7" fill="#fff"/><circle cx="51" cy="38" r="7" fill="#fff"/><circle cx="30" cy="39" r="3.2" fill="#222"/><circle cx="50" cy="39" r="3.2" fill="#222"/>' +
        '<path d="M20 30 L34 34 M60 30 L46 34" stroke="#2f4f20" stroke-width="3.5" stroke-linecap="round"/>' +
        '<ellipse cx="40" cy="48" rx="6" ry="5" fill="#5c9a42"/>' +
        '<path d="M24 58 Q40 70 56 58" fill="#3b2a1a" stroke="#2f4f20" stroke-width="2"/><path d="M30 60 L33 66 L36 61 M44 61 L47 66 L50 60" fill="#fff" stroke="#fff" stroke-width="1"/></svg>';
}
function hitBoss(ok) {
    const el = document.getElementById('boss');
    if (!el) return;
    el.classList.remove('hit', 'laugh');
    void el.offsetWidth;
    el.classList.add(ok ? 'hit' : 'laugh');
}

/* ---------- arena (mini games) ---------- */
let arenaCleanup = null;
function openArena(title) {
    document.getElementById('home').hidden = true;
    document.getElementById('arena').hidden = false;
    $('arenaTitle').textContent = title;
    $('arenaScore').textContent = '';
    $('arenaBody').innerHTML = '';
    arenaCleanup = null;
}
function closeArena() {
    if (arenaCleanup) arenaCleanup();
    arenaCleanup = null;
    if (window.speechSynthesis) speechSynthesis.cancel();
    document.getElementById('arena').hidden = true;
    document.getElementById('home').hidden = false;
    renderAll();
}
function arenaResult(title, text, gems, again) {
    S.stats.games++;
    S.gems += gems;
    addXp(5);
    sound('done');
    $('arenaBody').innerHTML = `<div class="result">${mascot(gems > 0 ? 'cheer' : 'sad')}<h2>${title}</h2><p>${text}</p>
        <div class="tally"><div><span>Gems</span>+${gems} 💎</div><div><span>XP</span>+5</div></div>
        <button class="main-btn" id="again">Play again</button> <button class="main-btn alt" id="leave">Back</button></div>`;
    $('again').onclick = again;
    $('leave').onclick = closeArena;
}

// Only words you have already learned: a unit counts fully after 2 lessons, the first half after 1 lesson
function learnedItems(kind) {
    return UNITS.flatMap(u => {
        if (kind && u.kind !== kind) return [];
        const lv = level(S.lang, u.id);
        return lv >= 2 ? u.items : lv === 1 ? u.items.slice(0, Math.ceil(u.items.length / 2)) : [];
    });
}
function wordPool(minLen, maxLen) {
    let items = learnedItems('words');
    if (minLen) items = items.filter(i => { const w = i[S.lang]; return w.length >= minLen && w.length <= maxLen && /^\p{L}+$/u.test(w); });
    const seen = new Set();
    return items.filter(i => { const k = i[S.lang]; if (seen.has(k)) return false; seen.add(k); return true; });
}
const detectivePool = () => learnedItems().filter(i => new Set(['sv', 'no', 'da'].map(l => i[l])).size === 3);
// how many learned words each game needs
const GAME_NEEDS = {
    timed: { n: 6, have: () => wordPool().length }, hangman: { n: 3, have: () => wordPool(4, 9).length },
    search: { n: 5, have: () => wordPool(3, 8).length }, memory: { n: 4, have: () => wordPool().length },
    detective: { n: 6, have: () => detectivePool().length }
};
function gameNeed(name) {
    const g = GAME_NEEDS[name];
    return g && g.have() < g.n ? g.n - g.have() : 0;   // 0 = ready to play
}

function startGame(name) {
    const missing = gameNeed(name);
    if (missing) { toast('Learn ' + missing + ' more word' + (missing > 1 ? 's' : '') + ' first. Games only use words you know.'); return; }
    ({ timed: gameTimed, hangman: gameHangman, search: gameSearch, memory: gameMemory, detective: gameDetective, story: gameStory })[name]();
}

/* --- timed challenge --- */
function gameTimed() {
    openArena('Timed challenge');
    const pool = wordPool();
    let score = 0, combo = 0, left = 60, cur = null;
    const timer = setInterval(() => {
        left -= 0.1;
        $('arenaScore').textContent = '⏱ ' + Math.max(0, left).toFixed(0) + 's · ⭐ ' + score;
        if (left <= 0) end();
    }, 100);
    arenaCleanup = () => clearInterval(timer);
    function next() {
        const it = choice(pool), toEn = Math.random() < 0.5, key = toEn ? 'en' : S.lang;
        const others = pool.filter(p => p[key] !== it[key]);
        const opts = [it[key], ...[...others].sort(() => Math.random() - 0.5).slice(0, 3).map(p => p[key])].sort(() => Math.random() - 0.5);
        cur = { it, key };
        $('arenaBody').innerHTML = `<div class="prompt">${toEn ? 'What does this mean?' : 'Choose the ' + LANGS[S.lang].name + ' word'}</div>
            <div class="say"><span class="big-word">${esc(toEn ? it[S.lang] : it.en)}</span></div>
            <div class="options">${opts.map(o => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
        document.querySelectorAll('#arenaBody .opt').forEach(b => b.onclick = () => {
            if (b.dataset.o === it[key]) { score++; combo++; S.stats.combo = Math.max(S.stats.combo, combo); sound('right', combo); }
            else { combo = 0; left -= 2; sound('wrong'); }
            next();
        });
    }
    function end() {
        clearInterval(timer);
        S.best.timed = S.best.timed || {};
        const old = S.best.timed[S.lang] || 0;
        S.best.timed[S.lang] = Math.max(old, score);
        arenaResult('Time is up!', `You answered <b>${score}</b> words right.${score > old ? ' New record!' : ' Best: ' + old + '.'}`, Math.floor(score / 4), gameTimed);
    }
    next();
}

/* --- hangman --- */
function gameHangman() {
    openArena('Hangman');
    const pool = wordPool(4, 9);
    const it = choice(pool), word = it[S.lang].toLowerCase();
    const letters = [...new Set([...'abcdefghijklmnopqrstuvwxyz', ...LANGS[S.lang].chars])];
    const guessed = new Set();
    let lives = 7;
    const onKey = e => { const k = e.key.toLowerCase(); if (letters.includes(k)) guess(k); };
    document.addEventListener('keydown', onKey);
    arenaCleanup = () => document.removeEventListener('keydown', onKey);
    function draw() {
        const shown = [...word].map(c => guessed.has(c) ? c.toUpperCase() : '_').join(' ');
        const won = [...word].every(c => guessed.has(c)), lost = lives <= 0;
        $('arenaScore').textContent = '❤ ' + lives;
        $('arenaBody').innerHTML = `<div class="prompt">Guess the ${LANGS[S.lang].name} word</div>
            <div class="hang-mascot">${mascot(lives <= 2 ? 'sad' : 'happy')}</div>
            <p class="hint center">Hint: <b>${esc(it.en)}</b> · German: ${esc(it.de || '')}</p>
            <div class="hang-word">${shown}</div>
            <div class="tiles">${letters.map(c => `<button class="tile" data-l="${c}" ${guessed.has(c) || won || lost ? 'disabled' : ''}>${c.toUpperCase()}</button>`).join('')}</div>`;
        document.querySelectorAll('#arenaBody [data-l]').forEach(b => b.onclick = () => guess(b.dataset.l));
        if (won) { document.removeEventListener('keydown', onKey); speak(it[S.lang]); arenaResult('You got it!', `<b>${esc(it[S.lang])}</b> = ${esc(it.en)}`, 3, gameHangman); }
        else if (lost) { document.removeEventListener('keydown', onKey); speak(it[S.lang]); arenaResult('Out of lives', `The word was <b>${esc(it[S.lang])}</b> (${esc(it.en)}).`, 0, gameHangman); }
    }
    function guess(c) {
        if (guessed.has(c) || lives <= 0) return;
        guessed.add(c);
        if (word.includes(c)) sound('tap'); else { lives--; sound('wrong'); }
        draw();
    }
    draw();
}

/* --- word search --- */
function gameSearch() {
    openArena('Word search');
    const N = 9, pool = wordPool(3, 8);
    const words = [...pool].sort(() => Math.random() - 0.5).slice(0, 5);
    const grid = Array.from({ length: N }, () => Array(N).fill(''));
    const dirs = [[0, 1], [1, 0], [1, 1], [-1, 1]];
    const placed = [];
    words.forEach(it => {
        const w = it[S.lang].toUpperCase();
        for (let t = 0; t < 300; t++) {
            const [dr, dc] = choice(dirs), r = Math.floor(Math.random() * N), c = Math.floor(Math.random() * N);
            const er = r + dr * (w.length - 1), ec = c + dc * (w.length - 1);
            if (er < 0 || er >= N || ec < 0 || ec >= N) continue;
            if ([...w].some((ch, i) => grid[r + dr * i][c + dc * i] && grid[r + dr * i][c + dc * i] !== ch)) continue;
            [...w].forEach((ch, i) => { grid[r + dr * i][c + dc * i] = ch; });
            placed.push({ it, w, cells: [...w].map((_, i) => [r + dr * i, c + dc * i]) });
            return;
        }
    });
    const alphabet = [...new Set([...placed.map(p => p.w).join(''), ...'AEIORSTNL', ...LANGS[S.lang].chars.map(c => c.toUpperCase())])];
    grid.forEach(row => row.forEach((v, c) => { if (!v) row[c] = choice(alphabet); }));
    const found = new Set(), foundCells = new Set();
    let start = null;
    function draw() {
        $('arenaScore').textContent = found.size + ' / ' + placed.length;
        $('arenaBody').innerHTML = `<div class="ws">${grid.map((row, r) => row.map((ch, c) =>
            `<button class="ws-cell ${foundCells.has(r + ',' + c) ? 'found' : ''} ${start && start[0] === r && start[1] === c ? 'sel' : ''}" data-r="${r}" data-c="${c}">${ch}</button>`).join('')).join('')}</div>
            <div class="ws-words">${placed.map(p => `<span class="${found.has(p.w) ? 'got' : ''}">${esc(p.it.en)}</span>`).join('')}</div>
            <p class="hint center">Find the ${LANGS[S.lang].name} words. Tap the first and the last letter.</p>`;
        document.querySelectorAll('.ws-cell').forEach(b => b.onclick = () => tap(+b.dataset.r, +b.dataset.c));
        if (found.size === placed.length) arenaResult('All words found!', 'Nice eyes!', 4, gameSearch);
    }
    function tap(r, c) {
        if (!start) { start = [r, c]; draw(); return; }
        const dr = r - start[0], dc = c - start[1], len = Math.max(Math.abs(dr), Math.abs(dc));
        if (len > 0 && (dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) {
            const cells = Array.from({ length: len + 1 }, (_, i) => [start[0] + Math.sign(dr) * i, start[1] + Math.sign(dc) * i]);
            const str = cells.map(([a, b]) => grid[a][b]).join('');
            const hit = placed.find(p => !found.has(p.w) && (p.w === str || p.w === [...str].reverse().join('')));
            if (hit) { found.add(hit.w); cells.forEach(([a, b]) => foundCells.add(a + ',' + b)); sound('right'); speak(hit.it[S.lang]); }
            else sound('wrong');
        }
        start = null;
        draw();
    }
    draw();
}

/* --- memory --- */
function gameMemory() {
    openArena('Memory');
    const items = [...wordPool()].sort(() => Math.random() - 0.5).slice(0, 8);
    const cards = items.flatMap((it, i) => [{ id: i, text: it[S.lang], side: 't' }, { id: i, text: it.en, side: 'e' }]).sort(() => Math.random() - 0.5);
    const open = [], matched = new Set();
    let moves = 0, lock = false;
    function draw() {
        $('arenaScore').textContent = 'Moves: ' + moves;
        $('arenaBody').innerHTML = `<div class="mem">${cards.map((c, i) => {
            const face = matched.has(i) || open.includes(i);
            return `<button class="mem-card ${face ? 'up' : ''} ${matched.has(i) ? 'ok' : ''}" data-i="${i}">${face ? esc(c.text) : '?'}</button>`;
        }).join('')}</div>`;
        document.querySelectorAll('.mem-card').forEach(b => b.onclick = () => flip(+b.dataset.i));
        if (matched.size === cards.length) arenaResult('All pairs found!', `You needed ${moves} moves.`, moves <= 12 ? 5 : 3, gameMemory);
    }
    function flip(i) {
        if (lock || open.includes(i) || matched.has(i)) return;
        open.push(i);
        if (cards[i].side === 't') speak(cards[i].text);
        draw();
        if (open.length === 2) {
            moves++;
            const [a, b] = open;
            if (cards[a].id === cards[b].id) { matched.add(a); matched.add(b); open.length = 0; sound('right'); setTimeout(draw, 300); }
            else { lock = true; sound('wrong'); setTimeout(() => { open.length = 0; lock = false; draw(); }, 900); }
        }
    }
    draw();
}

/* --- language detective --- */
function gameDetective() {
    openArena('Language detective');
    const langs = ['sv', 'no', 'da'];
    const pool = detectivePool();
    let round = 0, score = 0;
    function next() {
        if (round === 10) {
            S.best.detective = S.best.detective || {};
            S.best.detective[S.lang] = Math.max(S.best.detective[S.lang] || 0, score);
            return arenaResult('Case closed!', `You solved <b>${score}</b> of 10.`, score >= 8 ? 5 : score >= 5 ? 3 : 1, gameDetective);
        }
        round++;
        const it = choice(pool), l = choice(langs);
        $('arenaScore').textContent = 'Case ' + round + ' / 10 · ⭐ ' + score;
        $('arenaBody').innerHTML = `<div class="prompt">Which language is this word?</div>
            <div class="say"><button class="speaker" id="spk">🔊</button><span class="big-word">${esc(it[l])}</span></div>
            <div class="options">${langs.map(x => `<button class="opt" data-x="${x}">${LANGS[x].name}</button>`).join('')}</div>`;
        $('spk').onclick = () => speak(it[l], l);
        speak(it[l], l);
        document.querySelectorAll('#arenaBody .opt').forEach(b => b.onclick = () => {
            const ok = b.dataset.x === l;
            if (ok) { score++; sound('right'); } else sound('wrong');
            $('arenaBody').innerHTML = `<div class="result">${mascot(ok ? 'cheer' : 'sad')}<h2>${ok ? 'Correct!' : 'It was ' + LANGS[l].name}</h2>
                <table class="cmp review"><tr><th>English</th>${langs.map(x => `<th>${LANGS[x].name}</th>`).join('')}</tr>
                <tr><td>${esc(it.en)}</td>${langs.map(x => `<td class="${x === l ? 'de' : ''}">${esc(it[x])}</td>`).join('')}</tr></table>
                <button class="main-btn" id="nx">Next</button></div>`;
            $('nx').onclick = next;
        });
    }
    next();
}

/* --- story --- */
const T = (sv, no, da, fi, en, de) => ({ sv, no, da, fi, en, de });
const STORY = {
    title: 'At the café',
    steps: [
        { npc: T('Hej! Vad vill du ha?', 'Hei! Hva vil du ha?', 'Hej! Hvad skulle det være?', 'Hei! Mitä saisi olla?', 'Hello! What would you like?', 'Hallo! Was möchten Sie?'),
          replies: [T('Jag skulle vilja ha en kaffe, tack.', 'Jeg vil gjerne ha en kaffe, takk.', 'Jeg vil gerne have en kaffe, tak.', 'Haluaisin kahvin, kiitos.', 'I would like a coffee, please.', 'Ich möchte einen Kaffee, bitte.'),
              T('Jag är läkare.', 'Jeg er lege.', 'Jeg er læge.', 'Olen lääkäri.', 'I am a doctor.', 'Ich bin Arzt.'),
              T('Tåget är försenat.', 'Toget er forsinket.', 'Toget er forsinket.', 'Juna on myöhässä.', 'The train is delayed.', 'Der Zug hat Verspätung.')] },
        { npc: T('Vill du ha mjölk?', 'Vil du ha melk?', 'Vil du have mælk?', 'Haluatko maitoa?', 'Would you like milk?', 'Möchten Sie Milch?'),
          replies: [T('Ja, tack.', 'Ja, takk.', 'Ja tak.', 'Kyllä, kiitos.', 'Yes, please.', 'Ja, bitte.'),
              T('Jag bor här.', 'Jeg bor her.', 'Jeg bor her.', 'Asun täällä.', 'I live here.', 'Ich wohne hier.'),
              T('God natt.', 'God natt.', 'Godnat.', 'Hyvää yötä.', 'Good night.', 'Gute Nacht.')] },
        { npc: T('Varsågod!', 'Vær så god!', 'Værsgo!', 'Olkaa hyvä!', 'Here you are!', 'Bitte sehr!'),
          replies: [T('Tack så mycket!', 'Tusen takk!', 'Mange tak!', 'Kiitos paljon!', 'Thank you very much!', 'Vielen Dank!'),
              T('God morgon.', 'God morgen.', 'Godmorgen.', 'Hyvää huomenta.', 'Good morning.', 'Guten Morgen.'),
              T('Jag älskar dig.', 'Jeg elsker deg.', 'Jeg elsker dig.', 'Rakastan sinua.', 'I love you.', 'Ich liebe dich.')] },
        { npc: T('Varifrån kommer du?', 'Hvor kommer du fra?', 'Hvor kommer du fra?', 'Mistä olet kotoisin?', 'Where are you from?', 'Woher kommen Sie?'),
          replies: [T('Jag kommer från Tyskland.', 'Jeg kommer fra Tyskland.', 'Jeg kommer fra Tyskland.', 'Tulen Saksasta.', 'I am from Germany.', 'Ich komme aus Deutschland.'),
              T('Katten är liten.', 'Katten er liten.', 'Katten er lille.', 'Kissa on pieni.', 'The cat is small.', 'Die Katze ist klein.'),
              T('Vattnet är kallt.', 'Vannet er kaldt.', 'Vandet er koldt.', 'Vesi on kylmää.', 'The water is cold.', 'Das Wasser ist kalt.')] },
        { npc: T('Ha en bra dag!', 'Ha en fin dag!', 'Hav en god dag!', 'Hyvää päivänjatkoa!', 'Have a nice day!', 'Einen schönen Tag noch!'),
          replies: [T('Tack, hejdå!', 'Takk, ha det!', 'Tak, farvel!', 'Kiitos, näkemiin!', 'Thank you, goodbye!', 'Danke, auf Wiedersehen!'),
              T('Jag är hungrig.', 'Jeg er sulten.', 'Jeg er sulten.', 'Minulla on nälkä.', 'I am hungry.', 'Ich habe Hunger.'),
              T('Kan du hjälpa mig?', 'Kan du hjelpe meg?', 'Kan du hjælpe mig?', 'Voitko auttaa minua?', 'Can you help me?', 'Kannst du mir helfen?')] }
    ]
};
/* --- the café scene: used by the story and by the mini film --- */
const MENU_WORD = { sv: 'MENY', no: 'MENY', da: 'MENU', fi: 'MENU' };
function sceneHtml(o = {}) {
    const cls = ['scene', o.walk || 'here', o.coffee ? 'coffee' : '', o.milk ? 'milk' : ''].join(' ');
    const elgis = mascot(o.mood || 'happy').replace('<svg ', '<svg x="30" y="66" width="86" height="92" ');
    return '<div class="' + cls + '" id="scene"><svg viewBox="0 0 400 200" role="img" aria-label="Café scene">' +
        '<rect width="400" height="200" fill="#f6e7cc"/><rect y="160" width="400" height="40" fill="#c9a06a"/>' +
        '<rect x="24" y="22" width="84" height="72" rx="4" fill="#cfe8f7" stroke="#8a5a24" stroke-width="4"/>' +
        '<path d="M66 22 V94 M24 58 H108" stroke="#8a5a24" stroke-width="3"/>' +
        '<rect x="296" y="18" width="86" height="58" rx="4" fill="#2b3a2f" stroke="#8a5a24" stroke-width="4"/>' +
        '<text x="339" y="38" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">' + MENU_WORD[S.lang] + '</text>' +
        '<path d="M308 48 H372 M308 58 H362 M308 68 H368" stroke="#e8e2cf" stroke-width="2" stroke-linecap="round"/>' +
        '<g class="waiter"><circle cx="268" cy="78" r="15" fill="#f0c8a0"/><path d="M253 74 Q268 52 283 74 Q268 66 253 74Z" fill="#5a3a14"/>' +
        '<circle cx="263" cy="79" r="2" fill="#222"/><circle cx="273" cy="79" r="2" fill="#222"/>' +
        '<path d="M263 86 Q268 90 273 86" fill="none" stroke="#7a3b2a" stroke-width="2"/>' +
        '<rect x="250" y="93" width="36" height="26" rx="6" fill="#fff"/><path d="M262 93 L268 100 L274 93" fill="#d6453d"/></g>' +
        '<rect x="318" y="86" width="44" height="24" rx="4" fill="#6b7785"/><rect x="326" y="78" width="28" height="10" rx="3" fill="#8794a3"/><circle cx="340" cy="98" r="3" fill="#f5b83d"/>' +
        '<rect x="150" y="112" width="240" height="56" fill="#8a5a24"/><rect x="144" y="104" width="252" height="10" rx="3" fill="#a9692b"/>' +
        '<path d="M160 126 H380 M160 142 H380" stroke="#74491b" stroke-width="2"/>' +
        '<g class="cup"><rect x="200" y="90" width="16" height="14" rx="3" fill="#fff" stroke="#8a5a24" stroke-width="2"/>' +
        '<path d="M216 94 q7 0 0 7" fill="none" stroke="#8a5a24" stroke-width="2"/>' +
        '<path class="steam" d="M204 86 q-3 -6 0 -10 M210 86 q-3 -6 0 -10" fill="none" stroke="#9aa5b1" stroke-width="2" stroke-linecap="round"/></g>' +
        '<g class="milkjug"><rect x="232" y="88" width="12" height="16" rx="3" fill="#fff" stroke="#8a5a24" stroke-width="2"/><path d="M232 90 l-5 -2" stroke="#8a5a24" stroke-width="2"/></g>' +
        '<g class="elgis">' + elgis + '</g></svg><div class="scene-bubble" id="bubble" hidden></div></div>';
}

function setScene(o) {
    const sc = document.getElementById('scene');
    if (!sc) return;
    sc.classList.toggle('coffee', !!o.coffee);
    sc.classList.toggle('milk', !!o.milk);
    sc.classList.toggle('wave', !!o.wave);
    ['in', 'out', 'here'].forEach(c => sc.classList.remove(c));
    void sc.offsetWidth;
    sc.classList.add(o.walk || 'here');
    const b = document.getElementById('bubble');
    if (o.text) { b.hidden = false; b.className = 'scene-bubble ' + o.who; b.textContent = o.text; } else b.hidden = true;
}

/* --- the mini film: the whole café visit plays by itself, with subtitles and voices --- */
function playFilm(done) {
    const t = S.lang;
    $('arenaScore').textContent = '🎬';
    $('arenaBody').innerHTML = '<div class="film">' + sceneHtml({ walk: 'in' }) +
        '<div class="subs" id="subs"></div><div id="filmq"></div><div class="film-ctl" id="filmctl"><button class="main-btn alt" id="skip">Skip</button></div></div>';
    const beats = [{ wait: 2200, walk: 'in' }];
    STORY.steps.forEach((s, i) => {
        beats.push({ who: 'npc', line: s.npc, step: i });
        beats.push({ who: 'me', line: s.replies[0], step: i, wave: i === STORY.steps.length - 1 });
    });
    beats.push({ wait: 2200, walk: 'out' });
    let i = 0, timer = null, props = -1, slips = 0;
    arenaCleanup = () => clearTimeout(timer);
    function finish() {
        clearTimeout(timer);
        $('filmq').innerHTML = '';
        $('subs').innerHTML = '<b>The end 🎬</b>' + (slips ? '<small>You made ' + slips + ' slip' + (slips > 1 ? 's' : '') + '. Watch again to try it better!</small>' : '<small>You answered everything right!</small>');
        $('filmctl').innerHTML = '<button class="main-btn alt" id="replay">Watch again</button> <button class="main-btn" id="cont">Continue</button>';
        $('replay').onclick = () => playFilm(done);
        $('cont').onclick = done;
    }
    $('skip').onclick = finish;
    // the film stops after each question of the waiter until you answer it
    function ask(b) {
        const replies = STORY.steps[b.step].replies.map((r, k) => Object.assign({}, r, { ok: k === 0 })).sort(() => Math.random() - 0.5);
        $('filmq').innerHTML = '<div class="prompt small">What do you answer?</div><div class="options">' +
            replies.map((r, k) => '<button class="opt" data-k="' + k + '">' + esc(r[t]) + '</button>').join('') + '</div><p class="hint center" id="filmhint"></p>';
        document.querySelectorAll('#filmq .opt').forEach(btn => btn.onclick = () => {
            const r = replies[+btn.dataset.k];
            if (r.ok) { sound('right'); $('filmq').innerHTML = ''; next(); }
            else { slips++; sound('wrong'); btn.classList.add('bad', 'shake'); $('filmhint').textContent = 'That means: “' + r.en + '”. Does it fit here?'; }
        });
    }
    function next() {
        if (i >= beats.length) return finish();
        const b = beats[i++];
        if (b.step !== undefined) props = b.step;
        setScene({ walk: b.walk || 'here', who: b.who, text: b.line && b.line[t], milk: props >= 1, coffee: props >= 2, wave: b.wave });
        const subs = $('subs');
        if (b.line) {
            subs.innerHTML = '<span class="who">' + (b.who === 'npc' ? 'Waiter' : 'Älgis') + '</span><b>' + esc(b.line[t]) + '</b><small>' + esc(b.line.en) + ' · ' + esc(b.line.de) + '</small>';
            speak(b.line[t]);
        } else subs.innerHTML = '';
        if (b.who === 'npc') timer = setTimeout(() => ask(b), 2400);   // wait for your answer
        else timer = setTimeout(next, b.wait || 3800);
    }
    next();
}

/* --- story: a conversation at the café --- */
function gameStory() {
    openArena(STORY.title);
    const t = S.lang;
    let step = 0, mistakes = 0, replies = [];
    const log = [];
    const props = () => ({ milk: step >= 2, coffee: step >= 3 });

    function intro() {
        arenaCleanup = null;
        $('arenaScore').textContent = '';
        $('arenaBody').innerHTML = sceneHtml(Object.assign({ walk: 'here' }, props())) +
            '<div class="result"><h2>At the café</h2><p>Watch the mini film (you answer the waiter in it), or jump straight into the conversation.</p>' +
            '<button class="main-btn" id="filmbtn">🎬 Watch the mini film</button> <button class="main-btn alt" id="chatbtn">💬 Start the conversation</button></div>';
        $('filmbtn').onclick = () => playFilm(intro);
        $('chatbtn').onclick = () => { replies = shuffleReplies(); draw(); };
    }

    function draw() {
        $('arenaScore').textContent = (Math.min(step + 1, STORY.steps.length)) + ' / ' + STORY.steps.length;
        const done = step >= STORY.steps.length;
        let html = sceneHtml(Object.assign({ walk: 'here', mood: done ? 'cheer' : 'happy' }, props()));
        html += '<div class="chat">' + log.map(m => m.me
            ? '<div class="bub me" data-say="' + esc(m.text) + '">' + esc(m.text) + '<small>' + esc(m.en) + '</small></div>'
            : '<div class="bub npc" data-say="' + esc(m.text) + '"><span class="av">🧑‍🍳</span><div>' + esc(m.text) + '<small>' + esc(m.en) + ' · ' + esc(m.de) + '</small></div></div>').join('');
        if (!done) {
            const s = STORY.steps[step];
            html += '<div class="bub npc" data-say="' + esc(s.npc[t]) + '"><span class="av">🧑‍🍳</span><div>' + esc(s.npc[t]) + '<small>' + esc(s.npc.en) + ' · ' + esc(s.npc.de) + '</small></div></div></div>' +
                '<div class="prompt small">What do you say?</div><div class="options">' +
                replies.map((r, i) => '<button class="opt" data-i="' + i + '">' + esc(r[t]) + '</button>').join('') +
                '</div><p class="hint center" id="storyhint"></p>';
        } else html += '</div>';
        $('arenaBody').innerHTML = html;
        document.querySelectorAll('#arenaBody [data-say]').forEach(b => b.onclick = () => speak(b.dataset.say));
        document.querySelectorAll('#arenaBody .opt').forEach(b => b.onclick = () => {
            const r = replies[+b.dataset.i];
            if (r.ok) {
                sound('right');
                log.push({ me: false, text: STORY.steps[step].npc[t], en: STORY.steps[step].npc.en, de: STORY.steps[step].npc.de });
                log.push({ me: true, text: r[t], en: r.en });
                speak(r[t]);
                step++;
                replies = shuffleReplies();
                draw();
            } else {
                mistakes++; sound('wrong');
                b.classList.add('bad', 'shake');
                $('storyhint').textContent = 'That means: “' + r.en + '”. Does it fit here?';
            }
        });
        if (done) {
            arenaResult('Story complete!', mistakes === 0 ? 'A perfect conversation!' : 'You made ' + mistakes + ' slip' + (mistakes > 1 ? 's' : '') + '.', mistakes === 0 ? 8 : 5, gameStory);
            $('arenaBody').querySelector('.result').insertAdjacentHTML('beforeend', '<div style="margin-top:12px"><button class="main-btn alt" id="film2">🎬 Watch the mini film</button></div>');
            $('film2').onclick = () => playFilm(gameStory);
        }
    }
    function shuffleReplies() {
        if (step >= STORY.steps.length) return [];
        return STORY.steps[step].replies.map((r, i) => Object.assign({}, r, { ok: i === 0 })).sort(() => Math.random() - 0.5);
    }
    intro();
}

document.getElementById('arenaBack').onclick = closeArena;
