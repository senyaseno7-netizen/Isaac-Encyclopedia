    // --- СОСТОЯНИЕ ---
    let state = JSON.parse(localStorage.getItem('isaacDemoState') || '{}');
    state.marks ||= {}; state.items ||= {}; state.unlocked ||= {}; state.achievements ||= {};

    // --- ФИЛЬТРЫ ДЛЯ UNLOCKS ---
    let currentFilterType = 'item';
    let searchQuery = '';
    let filterDlc = [];      // 'all' | 'Rebirth' | 'Afterbirth' | 'Afterbirth+' | 'Repentance'
    let filterQuality = [];  // 'all' | '0' | '1' | '2' | '3' | '4'
    let filterPool = [];    // 'all' | название пула
    const categoryTitles = {
        Item: ['Collectibles', 'Пассивные и активные артефакты.'],
        Trinket: ['Trinkets', 'Пассивные брелоки, дающие особые эффекты при ношении.'],
        Card: ['Cards', 'Карты Таро, игральные и особые карты.'],
        Rune: ['Runes', 'Руны и осколки рун.'],
        Soul: ['Soul Stones', 'Камни душ порченых персонажей.'],
        Pill: ['Pills', 'Пилюли с положительными, нейтральными и негативными эффектами.']
    };

    function applyUnlocksCategory(type) {
        currentFilterType = type;

        const [title, desc] = categoryTitles[type] || ['Unlocks', ''];
        document.querySelector('#unlocks .hero h1').textContent = title;
        document.querySelector('#unlocks .hero p').textContent = desc;

        const qWrap = document.getElementById('fmQualityGroupWrap');
        if (qWrap) {
            const hasQuality = (type === 'Item' || type === 'all');
            qWrap.style.display = hasQuality ? '' : 'none';
            if (!hasQuality && filterQuality.length > 0) {
                filterQuality = [];
                document.querySelectorAll('#fmQualityGroup .fm-btn').forEach(b => b.classList.toggle('active', b.dataset.quality === 'all'));
            }
        }
        const pWrap = document.getElementById('fmPoolGroupWrap');
        if (pWrap) {
            const hasPools = (type === 'Item' || type === 'Trinket' || type === 'all');
            pWrap.style.display = hasPools ? '' : 'none';
            if (!hasPools && filterPool.length > 0) {
                filterPool = [];
                document.querySelectorAll('#fmPoolGroup .fm-btn').forEach(b => b.classList.toggle('active', b.dataset.pool === 'all'));
            }
        }
        const dlcWrap = document.getElementById('fmDlcGroupWrap');
        if (dlcWrap) {
            const hasDlc = (type !== 'Soul');
            dlcWrap.style.display = hasDlc ? '' : 'none';
            if (!hasDlc && filterDlc.length > 0) {
                filterDlc = [];
                document.querySelectorAll('#fmDlcGroup .fm-btn').forEach(b => b.classList.toggle('active', b.dataset.dlc === 'all'));
            }
        }
    }
    // --- НАВИГАЦИЯ (ГЛАВНОЕ МЕНЮ И ДОМИК) ---
    const homeBtn = document.getElementById('homeBtn');

    function openPage(pageId) {
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(pageId).classList.add('active');
        if (homeBtn) homeBtn.style.display = (pageId === 'home') ? 'none' : '';
        window.scrollTo({ top: 0 });
    }

    if (homeBtn) {
        homeBtn.onclick = () => openPage('home');
    }

    document.querySelectorAll('#home .home-tile').forEach(tile => {
        tile.onclick = () => {
            if (tile.dataset.filter) {
                applyUnlocksCategory(tile.dataset.filter);
                openPage('unlocks');
                renderUnlocks();
            } else if (tile.dataset.target) {
                openPage(tile.dataset.target);
            }
        };
    });
    // --- ЛОГИКА UNLOCKS ---
    document.getElementById('searchInput').addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        renderUnlocks();
    });

    function setupMultiFilter(groupSelector, dataKey, getArr, setArr) {
        const group = document.querySelector(groupSelector);
        if (!group) return;
        const btns = group.querySelectorAll('.fm-btn');

        btns.forEach(btn => {
            btn.onclick = () => {
                const val = btn.dataset[dataKey];
                let current = getArr();

                if (val === 'all') {
                    current = [];
                } else {
                    const idx = current.indexOf(val);
                    if (idx === -1) current.push(val);
                    else current.splice(idx, 1);
                }

                setArr(current);
                btns.forEach(b => {
                    const bVal = b.dataset[dataKey];
                    b.classList.toggle('active', bVal === 'all' ? current.length === 0 : current.includes(bVal));
                });
                renderUnlocks();
            };
        });
    }

    const filterModal = document.getElementById('filterModal');
    const openFilterBtn = document.getElementById('openFilterModalBtn');
    if (openFilterBtn && filterModal) {
        openFilterBtn.onclick = () => filterModal.classList.add('open');
        document.getElementById('fmCloseBtn').onclick = () => filterModal.classList.remove('open');
        filterModal.onclick = e => { if (e.target.id === 'filterModal') filterModal.classList.remove('open'); };

        // Мультивыбор для DLC, Качества и Пулов
        setupMultiFilter('#fmDlcGroup', 'dlc', () => filterDlc, v => { filterDlc = v; });
        setupMultiFilter('#fmQualityGroup', 'quality', () => filterQuality, v => { filterQuality = v; });
        setupMultiFilter('#fmPoolGroup', 'pool', () => filterPool, v => { filterPool = v; });

        document.getElementById('fmResetBtn').onclick = () => {
            filterDlc = [];
            filterQuality = [];
            filterPool = [];
            document.querySelectorAll('#fmDlcGroup .fm-btn').forEach(b => b.classList.toggle('active', b.dataset.dlc === 'all'));
            document.querySelectorAll('#fmQualityGroup .fm-btn').forEach(b => b.classList.toggle('active', b.dataset.quality === 'all'));
            document.querySelectorAll('#fmPoolGroup .fm-btn').forEach(b => b.classList.toggle('active', b.dataset.pool === 'all'));
            renderUnlocks();
        };
    }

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

    // --- ЛОГИКА АНЛОКОВ ---
function itemUnlocked(it) {
    return true;
}
    function getItemImage(it) {
        if (it.image) return it.image;
        let folder = (it.idType === 'Trinket') ? 'trinkets' : 'items';
        return `icons/${folder}/${it.idNum}.png`;
    }
        // --- СТАРТ ---
        applyUnlocksCategory('Item');
        openPage('home');