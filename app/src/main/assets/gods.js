// --- НАСТРОЙКА ЭТАПОВ ПРОГРЕССА (!GOD!) ---
const REBIRTH_CHARS_NO_LOST = ['Isaac', 'Magdalene', 'Cain', 'Judas', 'bluebaby', 'Eve', 'Samson', 'Azazel', 'Lazarus', 'Eden'];
const REBIRTH_ALL_CHARS = [...REBIRTH_CHARS_NO_LOST, 'The Lost'];
const REBIRTH_TARGETS = ['IL', 'i', 'S', 'bluebaby', 'L', 'BR'];
const LOST_ITEM_IDS = new Set([276, 277, 278, 279, 280, 281, 308]); // Предметы Потерянного в Rebirth

function calculateGodProgress() {
    const allTargets = ['IL', 'i', 'S', 'bluebaby', 'L', 'MS', 'BR', 'H', 'M', 'D', 'B', 'G', 'G+'];
    const allChars = [...characterRoster.normal, ...characterRoster.tainted];

    let totalMarksDone = 0;
    let hardMarksDone = 0;
    const totalMarksMax = allChars.length * allTargets.length; // 34 * 13 = 442

    for (const m of ['normal', 'tainted']) {
        for (const char of characterRoster[m]) {
            for (const tid of allTargets) {
                const val = state.marks[`${m}|${char}|${tid}`];
                if (val) {
                    totalMarksDone++;
                    if (val === 'Hard' || val === 'Greedier' || (tid === 'G' && state.marks[`${m}|${char}|G+`] === 'Greedier')) {
                        hardMarksDone++;
                    }
                }
            }
        }
    }

    const collectibles = demoItems.filter(it => it.idType === 'Item');
    const totalItemsMax = collectibles.length || 732;
    const pickedItemsCount = collectibles.filter(it => !!state.items[it.id]).length;

    // 1. Golden God! (Убить ??? и Агнца хотя бы раз)
    const killedBlueBaby = allChars.some(c => {
        const m = c.startsWith('Tainted') ? 'tainted' : 'normal';
        return !!state.marks[`${m}|${c}|bluebaby`];
    });
    const killedLamb = allChars.some(c => {
        const m = c.startsWith('Tainted') ? 'tainted' : 'normal';
        return !!state.marks[`${m}|${c}|L`];
    });
    const isGolden = killedBlueBaby && killedLamb;

    // 2. !Platinum God! (Метки Rebirth без The Lost + предметы Rebirth <= 346 без предметов Лоста)
    const rebirthMarksNoLost = REBIRTH_CHARS_NO_LOST.every(c =>
        REBIRTH_TARGETS.every(t => !!state.marks[`normal|${c}|${t}`])
    );
    const rebirthItemsNoLost = collectibles
        .filter(it => Number(it.idNum) <= 346 && !LOST_ITEM_IDS.has(Number(it.idNum)))
        .every(it => !!state.items[it.id]);
    const isPlatinum = isGolden && rebirthMarksNoLost && rebirthItemsNoLost;

    // 3. The Real Platinum God (То же + The Lost)
    const rebirthMarksAll = REBIRTH_ALL_CHARS.every(c =>
        REBIRTH_TARGETS.every(t => !!state.marks[`normal|${c}|${t}`])
    );
    const rebirthItemsAll = collectibles
        .filter(it => Number(it.idNum) <= 346)
        .every(it => !!state.items[it.id]);
    const isRealPlatinum = isPlatinum && rebirthMarksAll && rebirthItemsAll;

    // Общий процент (50% метки, 50% собранные артефакты)
    const marksRatio = totalMarksDone / totalMarksMax;
    const itemsRatio = pickedItemsCount / totalItemsMax;
    const overallPercent = Math.round(((marksRatio + itemsRatio) / 2) * 100);

    // 4. 1001% (~43% прогресса / эквивалент 276 достижений)
    const is1001 = isRealPlatinum && overallPercent >= 43;

    // 5. 1000000% (~63% прогресса / эквивалент 403 достижений)
    const is1000000 = is1001 && overallPercent >= 63;

    // 6. Dead God (Все 442 метки на Hard + все 732 предмета)
    const isDeadGod = hardMarksDone === totalMarksMax && pickedItemsCount === totalItemsMax;

    const tiers = [
        {
            id: 'golden',
            title: 'Золотой Бог!',
            enTitle: 'Golden God!',
            dlc: 'Rebirth',
            icon: 'icons/gods/golden.png',
            done: isGolden,
            desc: 'Победить ??? в Сундуке и Агнца в Тёмной комнате за любого персонажа.',
            checks: [
                { label: 'Победа над ??? (Blue Baby)', ok: killedBlueBaby },
                { label: 'Победа над Агнцем (The Lamb)', ok: killedLamb }
            ]
        },
        {
            id: 'platinum',
            title: 'Платиновый Бог',
            enTitle: '!Platinum God!',
            dlc: 'Rebirth',
            icon: 'icons/gods/platinum.png',
            done: isPlatinum,
            desc: 'Закрыть базовые метки Rebirth (It Lives, Isaac, Satan, ???, The Lamb, Boss Rush) у всех персонажей Rebirth кроме The Lost и собрать предметы Rebirth (ID 1–346).',
            checks: [
                { label: 'Получен Золотой Бог!', ok: isGolden },
                { label: 'Метки Rebirth (10 персонажей без The Lost)', ok: rebirthMarksNoLost },
                { label: 'Артефакты Rebirth (без предметов The Lost)', ok: rebirthItemsNoLost }
            ]
        },
        {
            id: 'real_platinum',
            title: 'Реальный платиновый Бог',
            enTitle: 'The Real Platinum God',
            dlc: 'Rebirth',
            icon: 'icons/gods/real_platinum.png',
            done: isRealPlatinum,
            desc: 'Закрыть все базовые метки Rebirth включая The Lost и собрать все артефакты Rebirth.',
            checks: [
                { label: 'Получен Платиновый Бог', ok: isPlatinum },
                { label: 'Все метки Rebirth за The Lost', ok: rebirthMarksAll },
                { label: 'Все артефакты Rebirth (ID 1–346)', ok: rebirthItemsAll }
            ]
        },
        {
            id: '1001',
            title: '1001%',
            enTitle: '1001%',
            dlc: 'Afterbirth',
            icon: 'icons/gods/1001.png',
            done: is1001,
            desc: 'Достичь 43% общего прогресса трекера (эквивалент 276 достижений из Afterbirth).',
            checks: [
                { label: 'Получен Реальный платиновый Бог', ok: isRealPlatinum },
                { label: `Общий прогресс ≥ 43% (сейчас ${overallPercent}%)`, ok: overallPercent >= 43 }
            ]
        },
        {
            id: '1000000',
            title: '1000000%',
            enTitle: '1000000%',
            dlc: 'Afterbirth+',
            icon: 'icons/gods/1000000.png',
            done: is1000000,
            desc: 'Достичь 63% общего прогресса трекера (эквивалент 403 достижений из Afterbirth+).',
            checks: [
                { label: 'Получен 1001%', ok: is1001 },
                { label: `Общий прогресс ≥ 63% (сейчас ${overallPercent}%)`, ok: overallPercent >= 63 }
            ]
        },
        {
            id: 'dead_god',
            title: 'Мёртвый Бог',
            enTitle: 'Dead God',
            dlc: 'Repentance',
            icon: 'icons/gods/dead_god.png',
            done: isDeadGod,
            desc: 'Закрыть все 442 отметки на сложности Hard / Greedier за всех 34 персонажей и собрать все 732 артефакта.',
            checks: [
                { label: `Все отметки на Hard (${hardMarksDone} / ${totalMarksMax})`, ok: hardMarksDone === totalMarksMax },
                { label: `Все артефакты собраны (${pickedItemsCount} / ${totalItemsMax})`, ok: pickedItemsCount === totalItemsMax }
            ]
        }
    ];

    const currentGod = [...tiers].reverse().find(t => t.done) || null;
    const nextGod = tiers.find(t => !t.done) || null;

    return {
        totalMarksDone,
        hardMarksDone,
        totalMarksMax,
        pickedItemsCount,
        totalItemsMax,
        overallPercent,
        tiers,
        currentGod,
        nextGod
    };
}

function renderGods() {
    const data = calculateGodProgress();

    // 1. Обновляем виджет шкалы прогрессии на главном экране
    const fillEl = document.getElementById('progBarFill');
    const pctEl = document.getElementById('progPercentText');
    const marksEl = document.getElementById('progMarksText');
    const rankEl = document.getElementById('progRankTitle');
    const godSlotEl = document.getElementById('progGodSlot');

    if (fillEl) fillEl.style.width = data.overallPercent + '%';
    if (pctEl) pctEl.textContent = data.overallPercent + '%';
    if (marksEl) {
        marksEl.textContent = `${data.totalMarksDone} / ${data.totalMarksMax} отметок · ${data.pickedItemsCount} / ${data.totalItemsMax} предм.`;
    }
    const targetGod = data.nextGod || data.currentGod;
    const allDone = !data.nextGod;

    if (rankEl) {
        rankEl.textContent = allDone
            ? `Все цели достигнуты: ${targetGod.enTitle}`
            : `Цель: ${targetGod.enTitle}`;
    }
    if (godSlotEl && targetGod) {
        godSlotEl.innerHTML = `<img src="${targetGod.icon}" alt="${targetGod.enTitle}" title="${targetGod.title}">`;
        godSlotEl.classList.toggle('has-god', allDone);
    }


    // 2. Рендерим страницу !God!
    const listEl = document.getElementById('godsList');
    if (!listEl) return;

    listEl.innerHTML = data.tiers.map(tier => {
        const checksHTML = tier.checks.map(c =>
            `<li class="${c.ok ? 'ok' : 'pending'}">${c.ok ? '✅' : '⬜'} ${c.label}</li>`
        ).join('');

        return `
            <article class="god-card ${tier.done ? 'unlocked' : ''}">
                <div class="god-card-icon">
                    <img src="${tier.icon}" alt="${tier.enTitle}">
                </div>
                <div class="god-card-body">
                    <div class="god-card-head">
                        <span class="god-dlc-badge">${tier.dlc}</span>
                        <h3>${tier.title} <span>(${tier.enTitle})</span></h3>
                        <span class="god-status-pill">${tier.done ? 'Получено' : 'В процессе'}</span>
                    </div>
                    <p class="god-card-desc">${tier.desc}</p>
                    <ul class="god-checks">${checksHTML}</ul>
                </div>
            </article>
        `;
    }).join('');
}
