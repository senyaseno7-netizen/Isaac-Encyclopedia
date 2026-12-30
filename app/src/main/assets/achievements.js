const achievementsListData = [
    {
        id: 'unlock_magdalene',
        char: 'Magdalene',
        title: 'Магдалина',
        enTitle: 'Magdalene',
        category: 'Персонажи',
        icon: 'icons/characters/magdalene.png',
        desc: 'Собрать 7 или более контейнеров красных сердец за один забег.',
        rewardText: 'Открывает персонажа Magdalene'
    },
    {
        id: 'unlock_cain',
        char: 'Cain',
        title: 'Каин',
        enTitle: 'Cain',
        category: 'Персонажи',
        icon: 'icons/characters/cain.png',
        desc: 'Накопить 55 или более монет за один забег.',
        rewardText: 'Открывает персонажа Cain'
    },
    {
        id: 'unlock_judas',
        char: 'Judas',
        title: 'Иуда',
        enTitle: 'Judas',
        category: 'Персонажи',
        icon: 'icons/characters/judas.png',
        desc: 'Впервые победить Сатану (Satan) в Шеоле.',
        rewardText: 'Открывает персонажа Judas',
        autoCheck: () => Object.keys(state.marks || {}).some(k => k.endsWith('|S') && state.marks[k])
    },
    {
        id: 'unlock_bluebaby',
        char: 'bluebaby',
        title: '??? (Синий Малыш)',
        enTitle: '???',
        category: 'Персонажи',
        icon: 'icons/characters/bluebaby.png',
        desc: 'Победить Сердце Мамы (Mom\'s Heart) 10 раз.',
        rewardText: 'Открывает персонажа ???',
        autoCheck: () => getMomHeartKills() >= 10
    },
    {
        id: 'unlock_eve',
        char: 'Eve',
        title: 'Ева',
        enTitle: 'Eve',
        category: 'Персонажи',
        icon: 'icons/characters/eve.png',
        desc: 'Пройти 2 этажа подряд, не подбирая никаких сердец.',
        rewardText: 'Открывает персонажа Eve'
    },
    {
        id: 'unlock_samson',
        char: 'Samson',
        title: 'Самсон',
        enTitle: 'Samson',
        category: 'Персонажи',
        icon: 'icons/characters/samson.png',
        desc: 'Пройти 2 этажа подряд, не получив ни одного удара (урона).',
        rewardText: 'Открывает персонажа Samson'
    },
    {
        id: 'unlock_azazel',
        char: 'Azazel',
        title: 'Азазель',
        enTitle: 'Azazel',
        category: 'Персонажи',
        icon: 'icons/characters/azazel.png',
        desc: 'Заключить 3 сделки с Дьяволом за один забег.',
        rewardText: 'Открывает персонажа Azazel'
    },
    {
        id: 'unlock_lazarus',
        char: 'Lazarus',
        title: 'Лазарь',
        enTitle: 'Lazarus',
        category: 'Персонажи',
        icon: 'icons/characters/lazarus.png',
        desc: 'Иметь 4 или более сердец душ (или чёрных сердец) одновременно за один забег.',
        rewardText: 'Открывает персонажа Lazarus'
    },
{
        id: 'unlock_eden',
        char: 'Eden',
        title: 'Эдем',
        enTitle: 'Eden',
        category: 'Персонажи',
        icon: 'icons/characters/eden.png',
        desc: 'Впервые победить Сердце Мамы (Mom\'s Heart).',
        rewardText: 'Открывает персонажа Eden',
        autoCheck: () => getMomHeartKills() >= 1
    },
    {
        id: 'unlock_the_lost',
        char: 'The Lost',
        title: 'Потерянный',
        enTitle: 'The Lost',
        category: 'Персонажи',
        icon: 'icons/characters/thelost.png',
        desc: 'Умереть в Комнате жертвоприношений, держа в руках брелок Missing Poster.',
        rewardText: 'Открывает персонажа The Lost'
    },
    {
        id: 'unlock_lilith',
        char: 'Lilith',
        title: 'Лилит',
        enTitle: 'Lilith',
        category: 'Персонажи',
        icon: 'icons/characters/lilith.png',
        desc: 'Пройти режим Greed (или Greedier) за Азазеля (Azazel).',
        rewardText: 'Открывает персонажа Lilith',
        autoCheck: () => Boolean(state.marks['normal|Azazel|G'] || state.marks['normal|Azazel|G+'])
    },
    {
        id: 'unlock_keeper',
        char: 'Keeper',
        title: 'Хранитель',
        enTitle: 'Keeper',
        category: 'Персонажи',
        icon: 'icons/characters/keeper.png',
        desc: 'Пожертвовать 1000 монет в Автомат алчности (Greed Machine).',
        rewardText: 'Открывает персонажа Keeper'
    },
    {
        id: 'unlock_apollyon',
        char: 'Apollyon',
        title: 'Аполлион',
        enTitle: 'Apollyon',
        category: 'Персонажи',
        icon: 'icons/characters/apollyon.png',
        desc: 'Впервые победить Мега Сатану (Mega Satan).',
        rewardText: 'Открывает персонажа Apollyon',
        autoCheck: () => Object.keys(state.marks || {}).some(k => k.endsWith('|MS') && state.marks[k])
    },
    {
        id: 'unlock_the_forgotten',
        char: 'The Forgotten',
        title: 'Забытый',
        enTitle: 'The Forgotten',
        category: 'Персонажи',
        icon: 'icons/characters/theforgotten.png',
        desc: 'Выполнить секретный квест со сломанной лопатой и выкопать могилу в Тёмной комнате.',
        rewardText: 'Открывает персонажа The Forgotten'
    },
    {
        id: 'unlock_bethany',
        char: 'Bethany',
        title: 'Вифания',
        enTitle: 'Bethany',
        category: 'Персонажи',
        icon: 'icons/characters/bethany.png',
        desc: 'Победить Сердце Мамы / Оно Живое на сложности Hard за Лазаря, не потеряв ни одной жизни.',
        rewardText: 'Открывает персонажа Bethany'
    },
    {
        id: 'unlock_jacob_and_esau',
        char: 'Jacob & Esau',
        title: 'Иаков и Исав',
        enTitle: 'Jacob & Esau',
        category: 'Персонажи',
        icon: 'icons/characters/jacobandesau.png',
        desc: 'Впервые победить Матерь (Mother) в Трупе (Corpse).',
        rewardText: 'Открывает персонажа Jacob & Esau',
        autoCheck: () => Object.keys(state.marks || {}).some(k => k.endsWith('|M') && state.marks[k])
    },
    {
        id: 'unlock_tainted_isaac',
        char: 'Tainted Isaac',
        title: 'Порченый Исаак',
        enTitle: 'Tainted Isaac',
        category: 'Порченые персонажи',
        icon: 'icons/characters/taintedisaac.png',
        desc: 'Открыть тайную комнату в Доме с помощью Красного или Треснутого ключа, играя за Исаака.',
        rewardText: 'Открывает персонажа Tainted Isaac'
    },
         {
             id: "unlock_tainted_magdalene",
             char: "Tainted Magdalene",
             title: "Порченая Магдалина",
             enTitle: "Tainted Magdalene",
             category: "Порченые персонажи",
             icon: "icons/characters/taintedmagdalene.png",
             desc: "Открыть тайную комнату в Доме с помощью Красного или Треснутого ключа, играя за Магдалину.",
             rewardText: "Открывает персонажа Tainted Magdalene"
         },
         {
             id: "unlock_tainted_cain",
             char: "Tainted Cain",
             title: "Порченый Каин",
             enTitle: "Tainted Cain",
             category: "Порченые персонажи",
             icon: "icons/characters/taintedcain.png",
             desc: "Открыть тайную комнату в Доме с помощью Красного или Треснутого ключа, играя за Каина.",
             rewardText: "Открывает персонажа Tainted Cain"
         },
         {
             id: "unlock_tainted_judas",
             char: "Tainted Judas",
             title: "Порченый Иуда",
             enTitle: "Tainted Judas",
             category: "Порченые персонажи",
             icon: "icons/characters/taintedjudas.png",
             desc: "Открыть тайную комнату в Доме с помощью Красного или Треснутого ключа, играя за Иуду.",
             rewardText: "Открывает персонажа Tainted Judas"
         },
         {
             id: "unlock_tainted_bluebaby",
             char: "Tainted bluebaby",
             title: "Порченый ???",
             enTitle: "Tainted ???",
             category: "Порченые персонажи",
             icon: "icons/characters/taintedbluebaby.png",
             desc: "Открыть тайную комнату в Доме с помощью Красного или Треснутого ключа, играя за ???.",
             rewardText: "Открывает персонажа Tainted ???"
         },
         {
             id: "unlock_tainted_eve",
             char: "Tainted Eve",
             title: "Порченая Ева",
             enTitle: "Tainted Eve",
             category: "Порченые персонажи",
             icon: "icons/characters/taintedeve.png",
             desc: "Открыть тайную комнату в Доме с помощью Красного или Треснутого ключа, играя за Еву.",
             rewardText: "Открывает персонажа Tainted Eve"
         },
         {
             id: "unlock_tainted_samson",
             char: "Tainted Samson",
             title: "Порченый Самсон",
             enTitle: "Tainted Samson",
             category: "Порченые персонажи",
             icon: "icons/characters/taintedsamson.png",
             desc: "Открыть тайную комнату в Доме с помощью Красного или Треснутого ключа, играя за Самсона.",
             rewardText: "Открывает персонажа Tainted Samson"
         },
         {
             id: "unlock_tainted_azazel",
             char: "Tainted Azazel",
             title: "Порченый Азазель",
             enTitle: "Tainted Azazel",
             category: "Порченые персонажи",
             icon: "icons/characters/taintedazazel.png",
             desc: "Открыть тайную комнату в Доме с помощью Красного или Треснутого ключа, играя за Азазеля.",
             rewardText: "Открывает персонажа Tainted Azazel"
         },
         {
             id: "unlock_tainted_lazarus",
             char: "Tainted Lazarus",
             title: "Порченый Лазарь",
             enTitle: "Tainted Lazarus",
             category: "Порченые персонажи",
             icon: "icons/characters/taintedlazarus1.png",
             desc: "Открыть тайную комнату в Доме с помощью Красного или Треснутого ключа, играя за Лазаря.",
             rewardText: "Открывает персонажа Tainted Lazarus"
         },
         {
             id: "unlock_tainted_eden",
             char: "Tainted Eden",
             title: "Порченый Эдем",
             enTitle: "Tainted Eden",
             category: "Порченые персонажи",
             icon: "icons/characters/taintededen.gif",
             desc: "Открыть тайную комнату в Доме с помощью Красного или Треснутого ключа, играя за Эдема.",
             rewardText: "Открывает персонажа Tainted Eden"
         },
         {
             id: "unlock_tainted_lost",
             char: "Tainted Lost",
             title: "Порченый Потерянный",
             enTitle: "Tainted Lost",
             category: "Порченые персонажи",
             icon: "icons/characters/taintedlost.png",
             desc: "Открыть тайную комнату в Доме с помощью Красного или Треснутого ключа, играя за Потерянного.",
             rewardText: "Открывает персонажа Tainted Lost"
         },
         {
             id: "unlock_tainted_lilith",
             char: "Tainted Lilith",
             title: "Порченая Лилит",
             enTitle: "Tainted Lilith",
             category: "Порченые персонажи",
             icon: "icons/characters/taintedlilith.png",
             desc: "Открыть тайную комнату в Доме с помощью Красного или Треснутого ключа, играя за Лилит.",
             rewardText: "Открывает персонажа Tainted Lilith"
         },
         {
             id: "unlock_tainted_keeper",
             char: "Tainted Keeper",
             title: "Порченый Хранитель",
             enTitle: "Tainted Keeper",
             category: "Порченые персонажи",
             icon: "icons/characters/taintedkeeper.png",
             desc: "Открыть тайную комнату в Доме с помощью Красного или Треснутого ключа, играя за Хранителя.",
             rewardText: "Открывает персонажа Tainted Keeper"
         },
         {
             id: "unlock_tainted_apollyon",
             char: "Tainted Apollyon",
             title: "Порченый Аполлион",
             enTitle: "Tainted Apollyon",
             category: "Порченые персонажи",
             icon: "icons/characters/taintedapollyon.png",
             desc: "Открыть тайную комнату в Доме с помощью Красного или Треснутого ключа, играя за Аполлиона.",
             rewardText: "Открывает персонажа Tainted Apollyon"
         },
         {
             id: "unlock_tainted_forgotten",
             char: "Tainted Forgotten",
             title: "Порченый Забытый",
             enTitle: "Tainted Forgotten",
             category: "Порченые персонажи",
             icon: "icons/characters/taintedforgotten.png",
             desc: "Открыть тайную комнату в Доме с помощью Красного или Треснутого ключа, играя за Забытого.",
             rewardText: "Открывает персонажа Tainted Forgotten"
         },
         {
             id: "unlock_tainted_bethany",
             char: "Tainted Bethany",
             title: "Порченая Вифания",
             enTitle: "Tainted Bethany",
             category: "Порченые персонажи",
             icon: "icons/characters/taintedbethany.png",
             desc: "Открыть тайную комнату в Доме с помощью Красного или Треснутого ключа, играя за Вифанию.",
             rewardText: "Открывает персонажа Tainted Bethany"
         },
         {
             id: "unlock_tainted_jacob",
             char: "Tainted Jacob",
             title: "Порченый Иаков",
             enTitle: "Tainted Jacob",
             category: "Порченые персонажи",
             icon: "icons/characters/taintedjacob.png",
             desc: "Открыть тайную комнату в Доме с помощью Красного или Треснутого ключа, играя за Иакова и Исава.",
             rewardText: "Открывает персонажа Tainted Jacob"
         },
              {
                  id: "counter_mom_heart",
                  group: "counters",
                  title: "Убийства Сердца Мамы",
                  enTitle: "Mom's Heart Kills",
                  category: "Счётчик боссов",
                  icon: "icons/marks/MH.png",
                  desc: "1 победа открывает Эдема, 10 побед — ??? (Синего Малыша), 11 побед — босса Оно Живое (It Lives!).",
                  rewardText: "Прогресс: Eden (1), ??? (10), It Lives! (11)",
                  targetCount: 11,
                  step: 1,
                  getCount: () => getMomHeartKills(),
                  changeCount: (delta) => changeMomHeartKills(delta),
                  autoCheck: () => getMomHeartKills() >= 11
              }


];

function isAchievementDone(id) {
    const ach = achievementsListData.find(a => a.id === id);
    if (ach && typeof ach.autoCheck === 'function' && ach.autoCheck()) {
        return true;
    }
    state.achievements ||= {};
    return !!state.achievements[id];
}

function isCharacterUnlocked(charName) {
    if (charName === "Isaac") return true;

    const ach = achievementsListData.find(a => a.char === charName);
    if (!ach) return false;

    if (isAchievementDone(ach.id)) return true;

    // Защита старых сохранений: если за персонажа уже есть любая отметка босса
    const modePrefix = charName.startsWith("Tainted") ? "tainted" : "normal";
    const hasAnyMark = Object.keys(state.marks || {}).some(
        k => k.startsWith(`${modePrefix}|${charName}|`) && state.marks[k]
    );
    if (hasAnyMark) {
        if (typeof ach.autoCheck !== "function") {
            state.achievements ||= {};
            state.achievements[ach.id] = true;
            save();
        }
        return true;
    }

    return false;
}

function isTaintedModeUnlocked() {
    // 1. Открыт хотя бы один порченый персонаж
    const anyTaintedAch = Object.keys(state.achievements || {}).some(
        id => id.startsWith('unlock_tainted_') && state.achievements[id]
    );
    if (anyTaintedAch) return true;

    // 2. Победили Матерь (Mother) за любого персонажа
    const killedMother = Object.keys(state.marks || {}).some(
        k => k.endsWith('|M') && state.marks[k]
    );
    if (killedMother) return true;

    // 3. Есть хотя бы одна отметка за порченого персонажа в старом сохранении
    const hasTaintedMark = Object.keys(state.marks || {}).some(
        k => k.startsWith('tainted|') && state.marks[k]
    );
    if (hasTaintedMark) return true;

    return false;
}

function renderAchievements() {
    const container = document.getElementById("achievementsList");
    if (!container) return;

    const achMeta = {
        characters: ["Достижения: Персонажи", "Условия открытия обычных и порченых персонажей."],
        counters: ["Достижения: Счётчики", "Накопительный прогресс (убийства боссов, монеты в автоматах, взрывы камней)."],
        challenges: ["Достижения: Испытания", "Награды за прохождение 45 испытаний (Challenges)."],
        items: ["Достижения: Items", "Особые условия забегов, открывающие артефакты, карты, руны и брелоки."]
    };

    const filterKey = typeof currentAchFilter !== "undefined" ? currentAchFilter : "characters";
    const [title, desc] = achMeta[filterKey] || ["Достижения", ""];
    const heroTitle = document.querySelector("#achievements .hero h1");
    const heroDesc = document.querySelector("#achievements .hero p");
    if (heroTitle) heroTitle.textContent = title;
    if (heroDesc) heroDesc.textContent = desc;

    const filteredList = achievementsListData.filter(ach => {
        if (filterKey === "characters") return ach.group === "characters" || ach.category === "Персонажи" || ach.category === "Порченые персонажи";
        if (filterKey === "counters") return ach.group === "counters";
        if (filterKey === "challenges") return ach.group === "challenges";
        if (filterKey === "items") return ach.group === "items";
        return true;
    });

    if (filteredList.length === 0) {
        container.innerHTML = `<div class="hero" style="text-align:center; color:var(--muted);">В этом разделе пока нет карточек.</div>`;
        return;
    }

    container.innerHTML = filteredList.map(ach => {
        const isCounter = typeof ach.getCount === "function" && typeof ach.changeCount === "function";
        const isAuto = typeof ach.autoCheck === "function";
        const done = isAchievementDone(ach.id);

        let actionHTML = "";
        if (isCounter) {
            const cur = ach.getCount();
            const max = ach.targetCount || 10;
            const step = ach.step || 1;
            actionHTML = `
                <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                    <button type="button" class="ach-step-btn" data-step="${-step}" style="width:28px; height:28px; border-radius:6px; border:1px solid var(--border); background:var(--panel); color:var(--text); font-weight:700; cursor:pointer;">−</button>
                    <span style="min-width:54px; text-align:center; font-weight:700; font-size:13px; color:${done ? "var(--green)" : "var(--text)"};">${cur} / ${max}</span>
                    <button type="button" class="ach-step-btn" data-step="${step}" style="width:28px; height:28px; border-radius:6px; border:1px solid var(--border); background:var(--panel); color:var(--text); font-weight:700; cursor:pointer;">+</button>
                </div>
            `;
        } else if (isAuto) {
            actionHTML = `<button type="button" class="ach-toggle-btn ${done ? "done" : ""}" disabled style="opacity:${done ? "1" : "0.55"}; cursor:default;" title="Открывается автоматически при получении нужной метки босса">
                   ${done ? "✓ Открыто" : "Авто (метка)"}
               </button>`;
        } else {
            actionHTML = `<button type="button" class="ach-toggle-btn ${done ? "done" : ""}">
                   ${done ? "✓ Открыто" : "Отметить"}
               </button>`;
        }

        return `
            <article class="ach-card ${done ? "done" : ""}" data-ach-id="${ach.id}">
                <div class="ach-icon">
                    <img src="${(ach.id === "counter_mom_heart" && getMomHeartKills() >= 11) ? "icons/marks/IL.png" : ach.icon}" alt="${ach.enTitle}">
                </div>
                <div class="ach-body">
                    <div class="ach-head">
                        <span class="ach-cat">${ach.category}</span>
                        <h3>${ach.title} <span>(${ach.enTitle})</span></h3>
                    </div>
                    <p class="ach-desc">${ach.desc}</p>
                    <div class="ach-reward">${ach.rewardText}</div>
                </div>
                ${actionHTML}
            </article>
        `;
    }).join("");

    container.querySelectorAll(".ach-toggle-btn:not(:disabled)").forEach(btn => {
        btn.onclick = () => {
            const card = btn.closest(".ach-card");
            const id = card.dataset.achId;
            state.achievements ||= {};
            state.achievements[id] = !state.achievements[id];

            save();
            renderAchievements();
            if (typeof renderMarks === "function") renderMarks();
            if (typeof renderUnlocks === "function") renderUnlocks();
        };
    });

    container.querySelectorAll(".ach-step-btn").forEach(btn => {
        btn.onclick = () => {
            const card = btn.closest(".ach-card");
            const ach = achievementsListData.find(a => a.id === card.dataset.achId);
            if (ach && typeof ach.changeCount === "function") {
                ach.changeCount(Number(btn.dataset.step));
            }
        };
    });
}

// --- СЧЁТЧИКИ ПРОГРЕССА ---
function getUniqueMomHeartMarksCount() {
    if (typeof characterRoster === 'undefined' || !state.marks) return 0;
    const allChars = [...characterRoster.normal, ...characterRoster.tainted];
    return allChars.filter(c => {
        const m = c.startsWith('Tainted') ? 'tainted' : 'normal';
        return ['Normal', 'Hard'].includes(state.marks[`${m}|${c}|IL`]);
    }).length;
}

function getMomHeartKills() {
    state.counters ||= {};
    const manual = Number(state.counters.momHeart || 0);
    const minByMarks = getUniqueMomHeartMarksCount();
    return Math.max(manual, minByMarks);
}

function changeMomHeartKills(delta) {
    state.counters ||= {};
    const minByMarks = getUniqueMomHeartMarksCount();
    const current = getMomHeartKills();
    const next = Math.max(minByMarks, Math.min(30, current + delta));
    state.counters.momHeart = next;

    save();
    renderAchievements();
    if (typeof renderMarks === 'function') renderMarks();
    if (typeof renderUnlocks === 'function') renderUnlocks();
}