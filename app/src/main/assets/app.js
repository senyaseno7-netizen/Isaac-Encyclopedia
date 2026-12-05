  // --- БАЗА ДАННЫХ ---
    const targets = [
        {id:'IL',label:'IL',full:'It Lives'},{id:'i',label:'i',full:'Isaac'},{id:'S',label:'S',full:'Satan'},
        {id:'bluebaby',label:'???',full:'???'},{id:'L',label:'L',full:'The Lamb'},{id:'MS',label:'MS',full:'Mega Satan'},
        {id:'BR',label:'BR',full:'Boss Rush'},{id:'H',label:'H',full:'Hush'},{id:'M',label:'M',full:'Mother'},
        {id:'D',label:'D',full:'Delirium'},{id:'B',label:'B',full:'Beast'},{id:'G',label:'G',full:'Greed / Greedier'}
    ];

    const characterRoster = {
        normal: ['Isaac','Magdalene','Cain','Judas','bluebaby','Eve','Samson','Azazel','Lazarus','Eden','The Lost','Lilith','Keeper','Apollyon', 'The Forgotten', 'Bethany','Jacob & Esau'],
        tainted: ['Tainted Isaac','Tainted Magdalene','Tainted Cain','Tainted Judas','Tainted bluebaby','Tainted Eve','Tainted Samson','Tainted Azazel','Tainted Lazarus','Tainted Eden','Tainted Lost','Tainted Lilith','Tainted Keeper','Tainted Apollyon', 'Tainted Forgotten','Tainted Bethany','Tainted Jacob']
    };

    // --- СОСТОЯНИЕ ---
    let state = JSON.parse(localStorage.getItem('isaacDemoState') || '{}');
    state.marks ||= {}; state.items ||= {}; state.unlocked ||= {};
    let mode = 'normal', selectedTarget = null, selectedKey = null, selectedGreedTarget = 'G';
    let selectedCharacter = { normal: 'Isaac', tainted: 'Tainted Isaac' };

    // --- ФИЛЬТРЫ ДЛЯ UNLOCKS ---
    let currentFilterType = 'all';
    let searchQuery = '';
    let showPickedOnly = false;

    // --- МИГРАЦИЯ СТАРЫХ КЛЮЧЕЙ ---
    const oldIndexMap = {0:'IL',1:'i',2:'bluebaby',3:'S',4:'L',5:'MS',6:'H',7:'D',8:'M',9:'B',10:'G',11:'G+',12:'BR'};
    for(const m of ['normal','tainted']) for(const char of characterRoster[m]){
        for(const [oldIndex, targetId] of Object.entries(oldIndexMap)){
            const oldKey = m+'|'+char+'|'+oldIndex, newKey = m+'|'+char+'|'+targetId;
            if(state.marks[oldKey] && !state.marks[newKey]) state.marks[newKey] = state.marks[oldKey];
        }
    }
    for(const m of ['normal','tainted']) {
        const oldChar = (m === 'normal') ? '???' : 'Tainted ???';
        const newChar = (m === 'normal') ? 'bluebaby' : 'Tainted bluebaby';
        for(const t of targets) {
            const oldKey = m + '|' + oldChar + '|' + t.id;
            const newKey = m + '|' + newChar + '|' + t.id;
            if(state.marks[oldKey]) {
                state.marks[newKey] = state.marks[oldKey];
                delete state.marks[oldKey];
            }
        }
    }

    function markKey(targetId) { return mode + '|' + selectedCharacter[mode] + '|' + targetId; }
    function save() {
        localStorage.setItem('isaacDemoState', JSON.stringify(state));
        if (typeof renderGods === 'function') renderGods();
    }

    // --- НАВИГАЦИЯ (БОКОВОЕ МЕНЮ) ---
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');

    document.getElementById('burgerBtn').onclick = () => {
        sidebar.classList.add('open');
        overlay.classList.add('open');
    };
    overlay.onclick = () => {
        sidebar.classList.remove('open');
        overlay.classList.remove('open');
    };

    document.querySelectorAll('.side-nav button').forEach(btn => {
        btn.onclick = () => {
            const target = btn.dataset.target;

            document.querySelectorAll('.side-nav button').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
            document.getElementById(target).classList.add('active');
            if (target === 'unlocks') {
                            applyUnlocksCategory('all');
                            renderUnlocks();
                        }
    if (typeof renderGods === 'function') renderGods();

    const progWidget = document.getElementById('progressWidget');
    if (progWidget) {
        progWidget.onclick = () => {
            const godBtn = document.querySelector('.side-nav button[data-target="gods"]');
            if (godBtn) godBtn.classList.add('active');
            document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
            document.getElementById('gods').classList.add('active');
            if (typeof renderGods === 'function') renderGods();
        };
    }

            sidebar.classList.remove('open');
            overlay.classList.remove('open');
        };
    });

        const categoryTitles = {
            all: ['Items & Consumables', 'Все предметы, брелоки и расходники.'],
            Item: ['Collectibles', 'Пассивные и активные артефакты (732 предмета).'],
            Trinket: ['Trinkets', 'Пассивные брелоки, дающие особые эффекты при ношении.'],
            Card: ['Cards', 'Карты Таро, игральные и особые карты.'],
            Rune: ['Runes', 'Руны и осколки рун.'],
            Soul: ['Soul Stones', 'Камни душ порченых персонажей (17 штук).'],
            Pill: ['Pills', 'Пилюли с положительными, нейтральными и негативными эффектами.']
        };

            function applyUnlocksCategory(type) {
                currentFilterType = type;

                const [title, desc] = categoryTitles[type] || categoryTitles.all;
                document.querySelector('#unlocks .hero h1').textContent = title;
                document.querySelector('#unlocks .hero p').textContent = desc;

                document.querySelectorAll('.typebtn').forEach(b => {
                    if (b.id === 'pickedOnlyBtn') return;
                    b.style.display = (type === 'all') ? '' : 'none';
                    b.classList.toggle('active', b.dataset.type === type);
                });
            }

        document.querySelectorAll('.sub-menu li').forEach(li => {
            li.onclick = () => {
                const filterType = li.dataset.filter;
                applyUnlocksCategory(filterType);

                document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
                document.getElementById('unlocks').classList.add('active');
                document.querySelectorAll('.side-nav button').forEach(b => b.classList.remove('active'));
                document.querySelector('.side-nav button[data-target="unlocks"]').classList.add('active');

                renderUnlocks();
                sidebar.classList.remove('open');
                overlay.classList.remove('open');
            };
        });

    // --- ЛОГИКА UNLOCKS ---
    document.getElementById('searchInput').addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        renderUnlocks();
    });

    document.querySelectorAll('.typebtn').forEach(btn => {
        if (btn.id === 'pickedOnlyBtn') return;
        btn.onclick = () => {
            applyUnlocksCategory(btn.dataset.type);
            renderUnlocks();
        };
    });

    document.getElementById('pickedOnlyBtn').onclick = function() {
        showPickedOnly = !showPickedOnly;
        this.classList.toggle('active', showPickedOnly);
        renderUnlocks();
    };
    // --- ЛОГИКА АНИМАЦИИ ПЕРСОНАЖЕЙ ---
    let animationInterval = null;
    let currentFrame = 0;

    function startAvatarAnimation(charName) {
        if (animationInterval) {
            clearInterval(animationInterval);
            animationInterval = null;
        }

        const avatarImg = document.getElementById('characterAvatar');

        const animatedConfig = {
            'Tainted Lazarus': { frame1: 'icons/characters/taintedlazarus1.png', frame2: 'icons/characters/taintedlazarus3.png', speed: 500 }
        };

        if (animatedConfig[charName]) {
            const config = animatedConfig[charName];
            currentFrame = 0;

            animationInterval = setInterval(() => {
                currentFrame = currentFrame === 0 ? 1 : 0;
                avatarImg.src = currentFrame === 0 ? config.frame1 : config.frame2;
            }, config.speed);
        }
    }

function renderMarks() {
    document.getElementById('selectedCharacterLabel').textContent = selectedCharacter[mode].replace('bluebaby', '???');
    const avatarImg = document.getElementById('characterAvatar');
    let charName = selectedCharacter[mode];
    const exceptions = { 'bluebaby': 'bluebaby.png', 'Tainted bluebaby': 'taintedbluebaby.png', 'Jacob & Esau': 'jacobandesau.png', 'Tainted Jacob': 'taintedjacob.png' };
    let baseName = exceptions[charName] ? exceptions[charName].replace('.png', '') : charName.toLowerCase().replace(/\s+/g, '');
    avatarImg.src = 'icons/characters/' + baseName + '.png';
    startAvatarAnimation(charName);
    if (charName === 'Tainted Eden') {
        if (animationInterval) { clearInterval(animationInterval); animationInterval = null; }
        avatarImg.src = 'icons/characters/taintededen.gif';
    }

    const markFileMap = { 'IL': 'MH.png' };
    const isDeliriumHard = state.marks[markKey('D')] === 'Hard';
    const grid = document.getElementById('bossGrid');
    grid.classList.toggle('delirium-hard', isDeliriumHard);

    grid.innerHTML = targets.map(t => {
        if (t.id === 'G') {
            const greed = state.marks[markKey('G')], greedier = state.marks[markKey('G+')];
            const isHard = greedier === 'Greedier';
            const isDone = isHard || greed === 'Greed';
            const cls = isDone ? 'done ' + (isHard ? 'hard' : 'normal') : '';
            const iconFile = isHard ? 'G_hard.gif' : 'G.png';
            const fallback = isHard ? 'this.src=\'icons/marks/G.png\';this.onerror=function(){this.style.display=\'none\';this.nextElementSibling.style.display=\'block\';}' : 'this.style.display=\'none\';this.nextElementSibling.style.display=\'block\';';
            const iconHTML = '<img class="boss-icon" src="icons/marks/' + iconFile + '" alt="G" onerror="' + fallback + '"><span class="boss-abbr" style="display:none;">G</span>';
            return '<button class="boss-mark greed-mark ' + cls + '" data-target="G" title="Greed: ' + (greed || 'не закрыто') + '; Greedier: ' + (greedier || 'не закрыто') + '">' + iconHTML + '</button>';
        }

        const key = markKey(t.id), val = state.marks[key], done = val === 'Normal' || val === 'Hard';
        const cls = done ? 'done ' + (val === 'Hard' ? 'hard' : 'normal') : '';
        const fileName = markFileMap[t.id] || (t.id + '.png');
        const iconHTML = '<img class="boss-icon" src="icons/marks/' + fileName + '" alt="' + t.label + '" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\';"><span class="boss-abbr" style="display:none;">' + t.label + '</span>';
        return '<button class="boss-mark ' + cls + '" data-target="' + t.id + '" title="' + t.full + ': ' + (val || 'не закрыто') + '">' + iconHTML + '</button>';
    }).join('');

    grid.querySelectorAll('.boss-mark').forEach(btn => btn.onclick = () => {
        const tid = btn.dataset.target;
        if (tid === 'G' || tid === 'G+') { selectedGreedTarget = tid; document.getElementById('greedModal').classList.add('open'); return; }
        openMark(markKey(tid), targets.find(t => t.id === tid)?.full || tid);
    });
    document.querySelectorAll('.modebtn').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
}

    function renderCharacterChoices() {
        const choices = document.getElementById('characterChoices');
        choices.innerHTML = characterRoster[mode].map(name => {
            let displayName = name.replace('bluebaby', '???');
            return `<button class="character-option ${name === selectedCharacter[mode] ? 'active' : ''}" data-character="${name}">${displayName}</button>`;
        }).join('');

        choices.querySelectorAll('.character-option').forEach(btn => btn.onclick = () => {
            selectedCharacter[mode] = btn.dataset.character;
            document.getElementById('characterModal').classList.remove('open');
            renderMarks(); renderUnlocks();
        });

    }

    function openMark(key, target) {
        selectedKey = key; selectedTarget = target;
        document.getElementById('modalTitle').textContent = target;
        document.getElementById('markModal').classList.add('open');
    }
    function close() { document.getElementById('markModal').classList.remove('open'); }

    // --- ОБРАБОТЧИКИ КЛИКОВ ---
    document.getElementById('chooseNormal').onclick = () => { state.marks[selectedKey] = 'Normal'; save(); renderMarks(); renderUnlocks(); close(); };
    document.getElementById('chooseHard').onclick = () => { state.marks[selectedKey] = 'Hard'; save(); renderMarks(); renderUnlocks(); close(); };
    document.getElementById('clearMark').onclick = () => { delete state.marks[selectedKey]; save(); renderMarks(); renderUnlocks(); close(); };
    document.getElementById('closeModal').onclick = close;
    document.getElementById('markModal').onclick = e => { if(e.target.id === 'markModal') close(); };

    document.querySelectorAll('.modebtn').forEach(b => b.onclick = () => { mode = b.dataset.mode; renderMarks(); });
    document.getElementById('characterPicker').onclick = () => { renderCharacterChoices(); document.getElementById('characterModal').classList.add('open'); };
    document.getElementById('closeCharacterModal').onclick = () => document.getElementById('characterModal').classList.remove('open');
    document.getElementById('characterModal').onclick = e => { if(e.target.id === 'characterModal') e.currentTarget.classList.remove('open'); };

    document.getElementById('chooseGreed').onclick = () => { state.marks[markKey('G')] = 'Greed'; delete state.marks[markKey('G+')]; save(); document.getElementById('greedModal').classList.remove('open'); renderMarks(); renderUnlocks(); };
    document.getElementById('chooseGreedier').onclick = () => { state.marks[markKey('G')] = 'Greed'; state.marks[markKey('G+')] = 'Greedier'; save(); document.getElementById('greedModal').classList.remove('open'); renderMarks(); renderUnlocks(); };
    document.getElementById('closeGreedModal').onclick = () => document.getElementById('greedModal').classList.remove('open');
    document.getElementById('clearGreedMark').onclick = () => { delete state.marks[markKey('G')]; delete state.marks[markKey('G+')]; save(); document.getElementById('greedModal').classList.remove('open'); renderMarks(); renderUnlocks(); };
    document.getElementById('greedModal').onclick = e => { if(e.target.id === 'greedModal') e.currentTarget.classList.remove('open'); };

    // --- ЛОГИКА АНЛОКОВ ---
        function itemUnlocked(it) {
                if (!it.category || it.category === 'starting') return true;
                if (state.unlocked && state.unlocked[it.id]) return true;

                const momHeartKills = [...characterRoster.normal, ...characterRoster.tainted]
                    .filter(c => {
                        const m = c.startsWith('Tainted') ? 'tainted' : 'normal';
                        return ['Normal', 'Hard'].includes(state.marks[`${m}|${c}|IL`]);
                    }).length;

                const heartUnlocks = {
                    'transcendence': 3,
                    'wire-coat-hanger': 4,
                    'a-quarter': 8,
                    'dr-fetus': 9,
                    'it-lives': 11
                };
                if (heartUnlocks[it.id] && momHeartKills >= heartUnlocks[it.id]) return true;

            const has = (m, targetId, char = (m === 'normal' ? 'Isaac' : 'Tainted Isaac')) => ['Normal', 'Hard'].includes(state.marks[m + '|' + char + '|' + targetId]);

            const soulChars = {
                'soul-of-isaac': 'Tainted Isaac', 'soul-of-magdalene': 'Tainted Magdalene', 'soul-of-cain': 'Tainted Cain',
                'soul-of-judas': 'Tainted Judas', 'soul-of-bluebaby': 'Tainted bluebaby', 'soul-of-eve': 'Tainted Eve',
                'soul-of-samson': 'Tainted Samson', 'soul-of-azazel': 'Tainted Azazel', 'soul-of-lazarus': 'Tainted Lazarus',
                'soul-of-eden': 'Tainted Eden', 'soul-of-the-lost': 'Tainted Lost', 'soul-of-lilith': 'Tainted Lilith',
                'soul-of-the-keeper': 'Tainted Keeper', 'soul-of-apollyon': 'Tainted Apollyon',
                'soul-of-the-forgotten': 'Tainted Forgotten', 'soul-of-bethany': 'Tainted Bethany', 'soul-of-jacob-and-esau': 'Tainted Jacob'
            };
                    const cardMarks = {
                        'holy-card': ['normal', 'D', 'The Lost'],
                        'queen-of-hearts': ['tainted', 'MS', 'Tainted Magdalene'],
                        'wild-card': ['tainted', 'MS', 'Tainted Eden'],
                        '0-the-fool-rev': ['tainted', 'G+', 'Tainted Lost'],
                        'i-the-magician-rev': ['tainted', 'G+', 'Tainted Judas'],
                        'ii-the-high-priestess-rev': ['tainted', 'G+', 'Tainted Lilith'],
                        'iii-the-empress-rev': ['tainted', 'G+', 'Tainted Eve'],
                        'iv-the-emperor-rev': ['tainted', 'G+', 'Tainted bluebaby'],
                        'v-the-hierophant-rev': ['tainted', 'G+', 'Tainted Bethany'],
                        'vi-the-lovers-rev': ['tainted', 'G+', 'Tainted Magdalene'],
                        'x-wheel-of-fortune-rev': ['tainted', 'G+', 'Tainted Cain'],
                        'xi-strength-rev': ['tainted', 'G+', 'Tainted Samson'],
                        'xii-the-hanged-man-rev': ['tainted', 'G+', 'Tainted Keeper'],
                        'xiii-death-rev': ['tainted', 'G+', 'Tainted Forgotten'],
                        'xv-the-devil-rev': ['tainted', 'G+', 'Tainted Azazel'],
                        'xvi-the-tower-rev': ['tainted', 'G+', 'Tainted Apollyon'],
                        'xvii-the-stars-rev': ['tainted', 'G+', 'Tainted Isaac'],
                        'xviii-the-moon-rev': ['tainted', 'G+', 'Tainted Jacob'],
                        'xix-the-sun-rev': ['tainted', 'G+', 'Tainted Jacob'],
                        'xx-judgement-rev': ['tainted', 'G+', 'Tainted Lazarus'],
                        'xxi-the-world-rev': ['tainted', 'G+', 'Tainted Eden']
                    };
                    if (cardMarks[it.id]) return has(...cardMarks[it.id]);

            if (soulChars[it.id]) return has('tainted', 'BR', soulChars[it.id]) && has('tainted', 'H', soulChars[it.id]);

            const req = {'moms-knife':['normal','S'],'missing-poster':['normal','L'],'d-infinity':['normal','D'],'d20':['normal','bluebaby'],'isaacs-tears':['normal','i'],'isaacs-head':['normal','BR'],'farting-baby':['normal','H'],'lil-chest':['normal','G'],'d1':['normal','G+'],'meat-cleaver':['normal','M'],'options':['normal','B'],'glitched-crown':['tainted','B'],'dice-bag':['tainted','M'],'spindown-dice':['tainted','D']};
            if(req[it.id]) return has(...req[it.id]);
            if(it.id === 'moms-lock') return ['i','bluebaby','S','L'].every(t => has('tainted', t));

            const blueReq = {'d6':['normal','i'],'bluebaby-soul':['normal','L'],'dead-baby':['normal','IL'],'fate':['normal','bluebaby'],'forget-me-now':['normal','S'],'blue-baby':['normal','MS'],'bluebaby-only-friend':['normal','BR'],'fates-reward':['normal','H'],'cracked-dice':['normal','G'],'meconium':['normal','G+'],'king-baby':['normal','D'],'eternal-d6':['normal','M'],'montezumas-revenge':['normal','B']};

            if(blueReq[it.id]) return it.id === 'dead-baby' ? state.marks['normal|bluebaby|IL'] === 'Hard' : has(...blueReq[it.id], 'bluebaby');
            if(it.id === 'hive-baby') return targets.every(t => has('normal', t.id, 'bluebaby') && state.marks['normal|bluebaby|' + t.id] === 'Hard');
            const taintedBlueReq = {'charming-poop':['tainted','MS'],'emperor-tainted-blue':['tainted','G+'],'ibs':['tainted','D'],'ring-cap':['tainted','M'],'the-swarm':['tainted','B']};
            if(taintedBlueReq[it.id]) return has(...taintedBlueReq[it.id], 'Tainted bluebaby');
            if(it.id === 'dingle-berry') return ['i','bluebaby','S','L'].every(t => has('tainted', t, 'Tainted bluebaby'));
            return !!it.unlocked;
        }

    function getItemImage(it) {
        if (it.image) return it.image;
        let folder = (it.idType === 'Trinket') ? 'trinkets' : 'items';
        return `icons/${folder}/${it.idNum}.png`;
    }


    // --- ЭКСПОРТ И ИМПОРТ ---
    document.getElementById('exportBtn').onclick = () => {
        const dataStr = localStorage.getItem('isaacDemoState') || '{}';
        if (window.AndroidBridge) {
            window.AndroidBridge.copyToClipboard(dataStr);
        } else {
            navigator.clipboard.writeText(dataStr).then(() => alert('Сохранение скопировано в буфер обмена!'));
        }
    };

    document.getElementById('importBtn').onclick = () => {
        document.getElementById('fileInput').click();
    };

    document.getElementById('fileInput').onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const importedData = JSON.parse(event.target.result);
                localStorage.setItem('isaacDemoState', JSON.stringify(importedData));
                alert('Прогресс успешно загружен!');
                location.reload();
            } catch (err) {
                alert('Ошибка: файл поврежден или имеет неверный формат.');
            }
        };
        reader.readAsText(file);
    };

        // --- СТАРТ ---
        renderMarks();
        renderUnlocks();
        if (typeof renderGods === 'function') renderGods();

        const progWidget = document.getElementById('progressWidget');
        if (progWidget) {
            progWidget.onclick = () => {
                document.querySelectorAll('.side-nav button').forEach(b => b.classList.remove('active'));
                const godBtn = document.querySelector('.side-nav button[data-target="gods"]');
                if (godBtn) godBtn.classList.add('active');
                document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
                document.getElementById('gods').classList.add('active');
                if (typeof renderGods === 'function') renderGods();
            };
        }
