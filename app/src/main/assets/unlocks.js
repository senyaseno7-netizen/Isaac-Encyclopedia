function getItemDlc(it) {
    if (it.dlc) return it.dlc;
    if (it.idType === 'Soul') return 'Repentance';
    if (it.idType !== 'Item') return null;

    const num = Number(it.idNum);
    if (!num) return null;
    if (num <= 346) return 'Rebirth';
    if (num <= 441) return 'Afterbirth';
    if (num <= 552) return 'Afterbirth+';
    return 'Repentance';
}
const unlockGrid = document.getElementById('unlockGrid');
let filteredItemsCache = [], renderedCount = 0, scrollObserver = null, currentModalItemId = null;
const BATCH_SIZE = 60;

function updateCardUI(card, it) {
    const picked = !!state.items[it.id];
    const btn = card.querySelector('.status');
    if (!btn) return;
    btn.classList.toggle('picked', picked);
    btn.textContent = picked ? 'Поднят' : '—';
    card.querySelector('.condition').textContent = picked ? 'Отмечен как поднятый' : '';
}

function openItemModal(it) {
    currentModalItemId = it.id;
    const unlocked = itemUnlocked(it), picked = !!state.items[it.id];
    document.getElementById('imIcon').src = getItemImage(it);
    document.getElementById('imId').textContent = (it.idType || 'ID') + ' ' + (it.idNum || '?');

    const dlcBadge = document.getElementById('imDlc');
    const dlcName = getItemDlc(it);
    if (dlcBadge) {
        if (dlcName) {
            dlcBadge.textContent = dlcName;
            dlcBadge.style.display = '';
        } else {
            dlcBadge.style.display = 'none';
        }
    }

    document.getElementById('imQuality').textContent = '★ ' + (it.quality !== null && it.quality !== undefined ? it.quality : '?');
    document.getElementById('imType').textContent = it.itemType || (it.idType === 'Trinket' ? 'Брелок' : 'Предмет');
    document.getElementById('imName').textContent = it.name;
    document.getElementById('imRuName').textContent = it.ruName || '';
    document.getElementById('imQuote').textContent = it.quote ? '"' + it.quote + '"' : '';

    const poolsEl = document.getElementById('imPools');
    const pools = Array.isArray(it.pools) && it.pools.length ? it.pools : ['Не указано'];
    poolsEl.innerHTML = pools.map(p => '<span class="im-pool-tag">' + p + '</span>').join('');

    const descEl = document.getElementById('imDesc');
    const lines = Array.isArray(it.desc) && it.desc.length ? it.desc : ['Описание эффекта пока не добавлено.'];
    const statIcons = [
        [/Контейнер[а-я]* красного сердца/i, 'icons/stats/heart/heart_red.png'],
        [/Урон|Множитель урона/i, 'icons/stats/stats/damage.png'],
        [/Скорострельность|Слёзы/i, 'icons/stats/stats/tears.png'],
        [/Скорость слёз/i, 'icons/stats/stats/shotspeed.png'],
        [/Скорость/i, 'icons/stats/stats/speed.png'],
        [/Дальность/i, 'icons/stats/stats/range.png'],
        [/Удача/i, 'icons/stats/stats/luck.png']
    ];
    descEl.innerHTML = lines.map(line => {
        const isBuff = /^(\+|×[1-9]\d*(\.\d+)?)/i.test(line);
        const isDebuff = /^(-|×0\.\d+)/i.test(line);
        const isStatLine = isBuff || isDebuff;

        const found = isStatLine ? statIcons.find(([re]) => re.test(line)) : null;
        const iconHTML = found ? `<img src="${found[1]}" style="width:16px;height:16px;vertical-align:middle;margin-right:6px;image-rendering:pixelated;" alt="">` : '';

        let colorStyle = '';
        if (isBuff) colorStyle = 'color: var(--green); font-weight: 600;';
        else if (isDebuff) colorStyle = 'color: var(--red); font-weight: 600;';

        return `<li style="${colorStyle}">${iconHTML}${line}</li>`;
    }).join('');

    const moreWrap = document.getElementById('imMoreWrap');
    if (it.more) { moreWrap.style.display = 'block'; document.getElementById('imMore').textContent = it.more; }
    else { moreWrap.style.display = 'none'; }

    const condEl = document.getElementById('imCond');
    condEl.textContent = (unlocked ? '✓ Открыто: ' : '🔒 Закрыто: ') + (it.condition || (unlocked ? 'Открыто со старта' : 'Условие не указано'));
    condEl.className = 'im-cond ' + (unlocked ? 'unlocked' : 'locked');

    const toggleBtn = document.getElementById('imTogglePick');
        const unlockBtn = document.getElementById('imToggleUnlock');
        if (unlockBtn) {
            const isManual = !!(state.unlocked && state.unlocked[it.id]);
            if (!unlocked) {
                unlockBtn.style.display = 'block';
                unlockBtn.textContent = 'Разблокировать';
            } else if (isManual) {
                unlockBtn.style.display = 'block';
                unlockBtn.textContent = 'Заблокировать обратно';
            } else {
                unlockBtn.style.display = 'none';
            }
        }
    toggleBtn.style.display = unlocked ? 'block' : 'none';
    toggleBtn.textContent = picked ? 'Снять отметку' : 'Отметить как поднятый';
    document.getElementById('itemModal').classList.add('open');
}
document.getElementById('imToggleUnlock').onclick = () => {
    if (!currentModalItemId) return;
    const it = demoItems.find(x => x.id === currentModalItemId);
    if (!it) return;
    state.unlocked ||= {};
    if (state.unlocked[it.id]) {
        delete state.unlocked[it.id];
        delete state.items[it.id];
    } else {
        state.unlocked[it.id] = true;
    }
    save();
    renderUnlocks();
    openItemModal(it);
};

document.getElementById('imTogglePick').onclick = () => {
    if (!currentModalItemId) return;
    const it = demoItems.find(x => x.id === currentModalItemId);
    if (!it) return;
    state.items[it.id] = !state.items[it.id];
    save();
    const card = unlockGrid.querySelector('.itemcard[data-id="' + it.id + '"]');
    if (card) updateCardUI(card, it);
    openItemModal(it);

};
document.getElementById('imClose').onclick = () => document.getElementById('itemModal').classList.remove('open');
document.getElementById('itemModal').onclick = e => { if (e.target.id === 'itemModal') e.currentTarget.classList.remove('open'); };

unlockGrid.addEventListener('click', (e) => {
    const card = e.target.closest('.itemcard');
    if (!card) return;
    const it = demoItems.find(x => x.id === card.dataset.id);
    if (!it) return;

    if (e.target.closest('.status')) {
        if (!itemUnlocked(it)) openItemModal(it);
        else { state.items[it.id] = !state.items[it.id]; save(); updateCardUI(card, it); }
    } else if (e.target.closest('.itempic, .itemname')) {
        openItemModal(it);
    }
});

function createItemCardHTML(it) {
    const unlocked = itemUnlocked(it), picked = !!state.items[it.id], imgPath = getItemImage(it);
    const idBadge = it.idNum ? '<div class="itemid">' + (it.idType || 'ID') + ' ' + it.idNum + '</div>' : '';
    const picContent = it.idNum ? '<img src="' + imgPath + '" alt="' + it.name + '" loading="lazy" onerror="this.style.display=\'none\';this.parentElement.textContent=\'?\'">' : '?';
    return '<article class="itemcard" data-id="' + it.id + '">' + idBadge + '<div class="itempic ' + (!unlocked ? 'locked' : '') + '">' + picContent + '</div><div class="itemname">' + it.name + '</div><button class="status ' + (unlocked ? 'unlocked ' : '') + (picked ? 'picked' : '') + '">' + (!unlocked ? 'Не открыто' : (picked ? 'Поднят' : '—')) + '</button><div class="condition">' + (!unlocked ? 'Нажми, чтобы увидеть условие' : (picked ? 'Отмечен как поднятый' : '')) + '</div></article>';
}

function appendNextBatch() {
    if (renderedCount >= filteredItemsCache.length) return;
    const slice = filteredItemsCache.slice(renderedCount, renderedCount + BATCH_SIZE);
    const sentinel = document.getElementById('scrollSentinel');
    const html = slice.map(createItemCardHTML).join('');
    if (sentinel) sentinel.insertAdjacentHTML('beforebegin', html);
    else unlockGrid.insertAdjacentHTML('beforeend', html);
    renderedCount += slice.length;
    if (renderedCount >= filteredItemsCache.length && sentinel) sentinel.remove();
}

function renderUnlocks() {
    if (scrollObserver) { scrollObserver.disconnect(); scrollObserver = null; }
    filteredItemsCache = demoItems.filter(it => {
        const typeMatch = currentFilterType === 'all' || it.idType === currentFilterType;
        const haystack = (it.name + ' ' + (it.ruName || '') + ' ' + (it.tags || '')).toLowerCase();
        return typeMatch && haystack.includes(searchQuery) && (showPickedOnly ? state.items[it.id] === true : true);
    });
    renderedCount = 0;
    unlockGrid.innerHTML = '<div id="scrollSentinel" style="height: 1px; grid-column: 1 / -1;"></div>';
    appendNextBatch();
    const sentinel = document.getElementById('scrollSentinel');
    if (sentinel && renderedCount < filteredItemsCache.length) {
        scrollObserver = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) appendNextBatch(); }, { rootMargin: '300px' });
        scrollObserver.observe(sentinel);
    }
}
