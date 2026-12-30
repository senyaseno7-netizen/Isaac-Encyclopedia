let heroMode = 'normal';
let selectedHero = { normal: 'Isaac', tainted: 'Tainted Isaac' };
let heroAnimTimer = null;
const characterRoster = {
    normal: Object.keys(heroesData).filter(name => !name.startsWith('Tainted ')),
    tainted: Object.keys(heroesData).filter(name => name.startsWith('Tainted '))
};

function getHeroAvatarSrc(charName) {
    const exceptions = { 'bluebaby': 'bluebaby', 'Tainted bluebaby': 'taintedbluebaby', 'Jacob & Esau': 'jacobandesau', 'Tainted Jacob': 'taintedjacob', 'Tainted Lazarus': 'taintedlazarus1' };
    if (charName === 'Tainted Eden') return 'icons/characters/taintededen.gif';
    const base = exceptions[charName] || charName.toLowerCase().replace(/\s+/g, '');
    return 'icons/characters/' + base + '.png';
}

function getHeroFullSpriteSrc(charName) {
    if (charName === 'Tainted Lost') return 'icons/heros/tthelost.png';
    const isTainted = charName.startsWith('Tainted ');
    let clean = isTainted ? charName.slice(8) : charName;
    const map = { 'bluebaby': 'bluebaby', 'Jacob & Esau': 'jacob', 'The Lost': 'thelost', 'Lazarus': 'lazarus1', 'The Forgotten': 'forgotten' };
    const base = map[clean] || clean.toLowerCase().replace(/\s+/g, '');
    return 'icons/heros/' + (isTainted ? 't' : '') + base + '.png';
}

function startHeroPageAnim(charName) {
    if (heroAnimTimer) { clearInterval(heroAnimTimer); heroAnimTimer = null; }
    if (charName !== 'Tainted Lazarus') return;
    let frame = 0;
    heroAnimTimer = setInterval(() => {
        frame = frame === 0 ? 1 : 0;
        const mini = document.getElementById('heroAvatar');
        const big = document.querySelector('.hero-big-avatar');
        if (mini) mini.src = frame === 0 ? 'icons/characters/taintedlazarus1.png' : 'icons/characters/taintedlazarus3.png';
        if (big) big.src = frame === 0 ? 'icons/heros/tlazarus.png' : 'icons/heros/tlazarus2.png';
    }, 800);
}

function formatHeroHP(hp) {
    if (!hp) return '—';
    if (hp.random) {
        const presets = [
            { red: 3 },
            { red: 2, soul: 1 },
            { red: 1, soul: 2 },
            { soul: 3 },
            { red: 2 },
            { red: 1, black: 1 }
        ];
        const pick = presets[Math.floor(Math.random() * presets.length)];
        return formatHeroHP(pick) + '<span style="margin-left:6px;color:var(--muted);font-size:12px;">(рандом ↻)</span>';
    }
    const map = [
        ['red', 'heart_red.png'], ['soul', 'heart_soul.png'], ['black', 'heart_black.png'],
        ['bone', 'heart_bone.png'], ['coin', 'heart_coin.png'], ['broken', 'heart_broken.png']
    ];
    let out = '';
    for (const [key, file] of map) {
        if (hp[key]) {
            for (let i = 0; i < hp[key]; i++) {
                out += '<img src="icons/stats/heart/' + file + '" style="width:18px;height:18px;image-rendering:pixelated;" alt="' + key + '">';
            }
        }
    }
    if (hp.text) out += (out ? '<span style="margin-left:6px;">' : '<span>') + hp.text + '</span>';
    return out || '—';
}

function formatPickups(pickups) {
    if (!pickups || !pickups.length) return 'Нет';
    return pickups.map(p => {
        if (typeof p === 'string') return p;
        const src = p.icon.includes('/') ? p.icon : 'icons/stats/pickups/' + p.icon;
        return '<span style="display:inline-flex;align-items:center;gap:6px;"><img src="' + src + '" style="width:20px;height:20px;object-fit:contain;image-rendering:pixelated;" alt="">' + p.text + '</span>';
    }).join(', ');
}

function buildStatsTable(hp, s) {
    const statIcon = (f) => '<img src="icons/stats/stats/' + f + '" style="width:18px;height:18px;image-rendering:pixelated;" alt="">';
    const rows = [
        ['<img src="icons/stats/heart/heart_red.png" style="width:18px;height:18px;image-rendering:pixelated;" alt=""> Здоровье', formatHeroHP(hp)],
        [statIcon('damage.png') + ' Урон', s.damage],
        [statIcon('tears.png') + ' Скорострельность', s.tears],
        [statIcon('speed.png') + ' Скорость', s.speed],
        [statIcon('range.png') + ' Дальность', s.range],
        [statIcon('shotspeed.png') + ' Скор. слёз', s.shotSpeed],
        [statIcon('luck.png') + ' Удача', s.luck]
    ];
    return '<div class="h-stat-table">' + rows.map(r => '<div class="h-stat-row"><span class="h-stat-label">' + r[0] + '</span><span class="h-stat-value">' + r[1] + '</span></div>').join('') + '</div>';
}
function renderHeroInfo() {
    const charName = selectedHero[heroMode];
    const enDisplay = charName.replace('bluebaby', '???');
    const avatarSrc = getHeroAvatarSrc(charName);
    document.getElementById('heroLabel').textContent = enDisplay;
    document.getElementById('heroAvatar').src = avatarSrc;
    document.querySelectorAll('.h-modebtn').forEach(b => b.classList.toggle('active', b.dataset.mode === heroMode));

    const container = document.getElementById('heroInfoCard');
    const data = heroesData[charName];
    if (!data) {
        startHeroPageAnim(charName);
        container.innerHTML = '<div class="hero-card"><p style="color:var(--muted);padding:16px;margin:0;">Информация для <b>' + enDisplay + '</b> скоро будет добавлена.</p></div>';
        return;
    }

    let subFormHTML = '';
            if (data.subForm) {
                const subIcon = data.subForm.icon ? '<img class="hero-big-avatar" src="' + data.subForm.icon + '" alt="" onerror="this.style.display=\'none\'">' : '';
                subFormHTML =
                    '<div class="h-sec-header">' + data.subForm.title + '</div>' +
                    (subIcon ? '<div style="padding:12px 14px;text-align:center;background:var(--panel);border-bottom:1px solid var(--line);">' + subIcon + '</div>' : '') +
                    buildStatsTable(data.subForm.hp, data.subForm.stats) +
                    (data.subForm.extra ? '<div style="padding:8px 14px;font-size:13px;color:var(--muted);background:#18171f;">' + data.subForm.extra + '</div>' : '');
            }

    let itemsHTML = '';
    if (data.items && data.items.length) {
        itemsHTML += data.items.map(it =>
            '<div class="h-item-row' + (it.id ? ' clickable' : '') + '"' + (it.id ? ' data-item-id="' + it.id + '"' : '') + '>' +
                '<img class="h-item-icon" src="' + it.icon + '" alt="" onerror="this.style.display=\'none\'">' +
                '<span><b>' + it.name + '</b></span>' +
                (it.note ? '<span class="h-item-note">' + it.note + '</span>' : '') +
            '</div>'
        ).join('');
    }
    itemsHTML += '<div class="h-item-row"><span class="h-stat-label">Подбираемое:</span><span class="h-stat-value">' + formatPickups(data.pickups) + '</span></div>';

    const notesHTML = data.notes.map(n => '<li>' + n + '</li>').join('');
    const formattedUnlock = data.unlock
        .replace(/\[\[img:([^|\]]+)\|([^\]]+)\]\]/g, '<span class="inline-img-link" data-img-src="$1">$2 🖼</span>')
        .replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, '<span class="inline-item-link" data-item-id="$1">$2</span>');

    container.innerHTML =
        '<div class="hero-card">' +
            '<div class="hero-top">' +
                '<h2 class="hero-ru-name">' + data.ruName + '</h2>' +
                '<div class="hero-en-sub">' + enDisplay + '</div>' +
                '<img class="hero-big-avatar" src="' + getHeroFullSpriteSrc(charName) + '" onerror="this.onerror=null;this.src=\'' + avatarSrc + '\';" alt="">' +
            '</div>' +
            '<div class="h-sec-header">Характеристики</div>' + buildStatsTable(data.hp, data.stats) +
            subFormHTML +
            '<div class="h-sec-header">Стартовые предметы</div>' +
            '<div class="h-stat-table">' + itemsHTML + '</div>' +
            '<div class="h-sec-header" style="display:flex;align-items:center;justify-content:center;gap:8px;"><img src="icons/items/collectibles_619_birthright.png" style="width:24px;height:24px;image-rendering:pixelated;" alt="" onerror="this.style.display=\'none\'"><span>Право первородства (Birthright)</span></div>' +
            '<div class="hero-birthright">' + data.birthright + '</div>' +
            '<div class="h-sec-header">Особенности и механика</div>' +
            '<ul class="hero-notes">' + notesHTML + '</ul>' +
            '<div class="hero-unlock">🔓 ' + formattedUnlock + '</div>' +
        '</div>';

    container.querySelectorAll('.h-item-row[data-item-id], .inline-item-link[data-item-id]').forEach(el => {
        el.onclick = () => {
            const itemObj = typeof demoItems !== 'undefined' && demoItems.find(x => x.id === el.dataset.itemId);
            if (itemObj && typeof openItemModal === 'function') {
                openItemModal(itemObj);
            }
        };
    });

    container.querySelectorAll('.inline-img-link[data-img-src]').forEach(el => {
        el.onclick = () => {
            const modal = document.getElementById('imagePreviewModal');
            if (!modal) return;
            document.getElementById('ipTitle').textContent = el.textContent.replace('🖼', '').trim();
            document.getElementById('ipImg').src = el.dataset.imgSrc;
            modal.classList.add('open');
        };
    });

    startHeroPageAnim(charName);
    const firstRow = container.querySelector('.h-stat-row');
    if (firstRow && data.hp && data.hp.random) {
        firstRow.style.cursor = 'pointer';
        firstRow.onclick = () => renderHeroInfo();
    }
}

document.querySelectorAll('.h-modebtn').forEach(b => b.onclick = () => {
    const newMode = b.dataset.mode;
    if (newMode === heroMode) return;

    const currentIndex = characterRoster[heroMode].indexOf(selectedHero[heroMode]);
    if (currentIndex !== -1 && characterRoster[newMode][currentIndex]) {
        selectedHero[newMode] = characterRoster[newMode][currentIndex];
    }

    heroMode = newMode;
    renderHeroInfo();
});

document.getElementById('heroPicker').onclick = () => {
    const choices = document.getElementById('heroChoices');
    choices.innerHTML = characterRoster[heroMode].map(name => {
        const act = name === selectedHero[heroMode] ? 'active' : '';
        return '<button class="character-option ' + act + '" data-character="' + name + '"><img class="choice-mini-avatar" src="' + getHeroAvatarSrc(name) + '" alt=""><span>' + name.replace('bluebaby', '???') + '</span></button>';
    }).join('');
    choices.querySelectorAll('.character-option').forEach(btn => btn.onclick = () => {
        selectedHero[heroMode] = btn.dataset.character;
        document.getElementById('heroSelectModal').classList.remove('open');
        renderHeroInfo();
    });
    document.getElementById('heroSelectModal').classList.add('open');
};

document.getElementById('closeHeroSelectModal').onclick = () => document.getElementById('heroSelectModal').classList.remove('open');
document.getElementById('heroSelectModal').onclick = e => { if (e.target.id === 'heroSelectModal') e.currentTarget.classList.remove('open'); };

document.getElementById('ipClose').onclick = () => document.getElementById('imagePreviewModal').classList.remove('open');
document.getElementById('imagePreviewModal').onclick = e => { if (e.target.id === 'imagePreviewModal') e.currentTarget.classList.remove('open'); };

const scrollTopBtn = document.getElementById('scrollTopBtn');
window.addEventListener('scroll', () => { scrollTopBtn.classList.toggle('show', window.scrollY > 280); });
scrollTopBtn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });

renderHeroInfo();
