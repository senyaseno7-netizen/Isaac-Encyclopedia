function getItemDlc(it) {
    if (it.dlc) return it.dlc;
    if (it.idType === "Soul") return null;

    const num = Number(it.idNum);
    if (!num) return null;

    if (it.idType === "Item") {
        if (num <= 346) return "Rebirth";
        if (num <= 441) return "Afterbirth";
        if (num <= 552) return "Afterbirth+";
        return "Repentance";
    }

    if (it.idType === "Card") {
        if (num <= 46) return "Rebirth";
        if (num <= 50) return "Afterbirth";
        if (num <= 54) return "Afterbirth+";
        return "Repentance";
    }
if (it.idType === "Rune") {
    if (num <= 39) return "Rebirth";
    if (num === 40) return "Afterbirth";
    if (num === 41) return "Afterbirth+";
    return "Repentance";
}
if (it.idType === "Trinket") {
  const n = Number(it.idNum) || 0;
  if (n <= 60) return "Rebirth";
  if (n <= 90) return "Afterbirth";
  if (n <= 128) return "Afterbirth+";
  return "Repentance";
}

    return null;
}
const unlockGrid = document.getElementById('unlockGrid');
let filteredItemsCache = [], renderedCount = 0, scrollObserver = null, currentModalItemId = null;
const BATCH_SIZE = 60;

function openItemModal(it) {
    currentModalItemId = it.id;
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
    const poolsWrap = poolsEl ? poolsEl.closest('.im-section') : null;
    if (it.idType === 'Trinket' || !Array.isArray(it.pools) || !it.pools.length) {
        if (poolsWrap) poolsWrap.style.display = 'none';
    } else {
        if (poolsWrap) poolsWrap.style.display = '';
        poolsEl.innerHTML = it.pools.map(p => '<span class="im-pool-tag">' + p + '</span>').join('');
    }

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
const qBadge = document.getElementById('imQuality');
if (qBadge) {
    if (it.quality !== null && it.quality !== undefined) {
        qBadge.textContent = '★ ' + it.quality;
        qBadge.style.display = '';
    } else {
        qBadge.style.display = 'none';
    }
}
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

const condEl = document.getElementById("imCond");
condEl.textContent = it.condition || "Открыто со старта";
condEl.className = "im-cond";

    document.getElementById('itemModal').classList.add('open');
    const idx = filteredItemsCache.findIndex(x => x.id === it.id);
    const prevBtn = document.getElementById('imPrevBtn');
    const nextBtn = document.getElementById('imNextBtn');
    if (prevBtn) prevBtn.disabled = idx <= 0;
    if (nextBtn) nextBtn.disabled = idx === -1 || idx >= filteredItemsCache.length - 1;
}

function navigateItemModal(step) {
    if (!currentModalItemId || !filteredItemsCache.length) return;
    const idx = filteredItemsCache.findIndex(x => x.id === currentModalItemId);
    if (idx === -1) return;
    const nextItem = filteredItemsCache[idx + step];
    if (nextItem) openItemModal(nextItem);
}

const imPrevBtn = document.getElementById('imPrevBtn');
const imNextBtn = document.getElementById('imNextBtn');
if (imPrevBtn) imPrevBtn.onclick = () => navigateItemModal(-1);
if (imNextBtn) imNextBtn.onclick = () => navigateItemModal(1);

// Свайпы влево/вправо по модальному окну
const itemDetailBox = document.querySelector('#itemModal .item-detail-modal');
if (itemDetailBox) {
    let touchStartX = 0, touchStartY = 0;
    itemDetailBox.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    }, { passive: true });

    itemDetailBox.addEventListener('touchend', (e) => {
        if (!touchStartX || e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        touchStartX = 0;
        touchStartY = 0;

        // Срабатывает только при чётком горизонтальном свайпе (и не мешает вертикальному скроллу)
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            if (dx < 0) navigateItemModal(1);  // свайп влево -> следующий
            else navigateItemModal(-1);        // свайп вправо -> предыдущий
        }
    }, { passive: true });
}

document.getElementById('imClose').onclick = () => document.getElementById('itemModal').classList.remove('open');
document.getElementById('itemModal').onclick = e => { if (e.target.id === 'itemModal') e.currentTarget.classList.remove('open'); };

unlockGrid.addEventListener('click', (e) => {
    const card = e.target.closest('.itemcard');
    if (!card) return;
    const it = demoItems.find(x => x.id === card.dataset.id);
    if (it) openItemModal(it);
});
function createItemCardHTML(it) {
    const imgPath = getItemImage(it);
    const idBadge = it.idNum ? '<div class="itemid">' + (it.idType || 'ID') + ' ' + it.idNum + '</div>' : '';
    const picContent = it.idNum ? '<img src="' + imgPath + '" alt="' + it.name + '" loading="lazy" onerror="this.style.display=\'none\';this.parentElement.textContent=\'?\'">' : '?';
    const cardClass = (it.idType === "Card" || it.idType === "Rune" || it.idType === "Soul") ? " is-card" : "";
    return '<article class="itemcard" data-id="' + it.id + '">' + idBadge + '<div class="itempic' + cardClass + '">' + picContent + '</div><div class="itemname">' + it.name + '</div></article>';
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

function updateFilterBarUI(totalCount) {
    const activeParts = [];
    let count = 0;

    if (filterDlc.length > 0) {
        activeParts.push(filterDlc.join(' + '));
        count += filterDlc.length;
    }
    if (filterQuality.length > 0) {
        activeParts.push(filterQuality.map(q => '★ ' + q).join(', '));
        count += filterQuality.length;
    }
    if (filterPool.length > 0) {
        activeParts.push(filterPool.join(' + '));
        count += filterPool.length;
    }

    const openBtn = document.getElementById('openFilterModalBtn');
    const badge = document.getElementById('activeFilterCount');
    const summary = document.getElementById('filterSummaryText');

    if (openBtn) openBtn.classList.toggle('has-filters', count > 0);
    if (badge) {
        badge.style.display = count > 0 ? '' : 'none';
        badge.textContent = count;
    }
    if (summary) {
        summary.textContent = activeParts.length
            ? `${activeParts.join(' • ')} (${totalCount})`
            : `Показаны все (${totalCount})`;
    }
}

function renderUnlocks() {
    if (scrollObserver) { scrollObserver.disconnect(); scrollObserver = null; }
    const q = searchQuery.trim().toLowerCase();
    const numQuery = q.replace(/^(id|#)\s*/i, '');

    filteredItemsCache = demoItems.filter(it => {
        const typeMatch = currentFilterType === 'all' || it.idType === currentFilterType;
        if (!typeMatch) return false;

        // 2. Версия (DLC — совпадение хотя бы с одним выбранным DLC)
        if (filterDlc.length > 0) {
            const itemDlc = getItemDlc(it);
            if (!filterDlc.includes(itemDlc)) return false;
        }

        // 3. Качество (совпадение хотя бы с одним выбранным качеством)
        if (filterQuality.length > 0) {
            if (it.quality === null || it.quality === undefined || !filterQuality.includes(String(it.quality))) return false;
        }

        // 4. Пул комнат (совпадение хотя бы с одним выбранным пулом)
        if (filterPool.length > 0) {
            const pools = Array.isArray(it.pools) ? it.pools : [];
            const poolMatched = filterPool.some(selPool => {
                if (selPool === 'Greed') return pools.some(p => p.toLowerCase().includes('greed'));
                return pools.some(p => p.toLowerCase().includes(selPool.toLowerCase()));
            });
            if (!poolMatched) return false;
        }

        // 5. Поиск по ID, названию, переводу и тегам
        if (!q) return true;
        if (/^\d+$/.test(numQuery) && String(it.idNum) === numQuery) return true;

        const haystack = (
            it.name + ' ' +
            (it.ruName || '') + ' ' +
            (it.tags || '') + ' ' +
            (it.idNum ? String(it.idNum) : '')
        ).toLowerCase();

        return haystack.includes(q);
    });

    if (/^\d+$/.test(numQuery)) {
        filteredItemsCache.sort((a, b) => {
            const aExact = String(a.idNum) === numQuery ? 0 : 1;
            const bExact = String(b.idNum) === numQuery ? 0 : 1;
            return aExact - bExact;
        });
    }

    updateFilterBarUI(filteredItemsCache.length);

    renderedCount = 0;
    unlockGrid.innerHTML = '<div id="scrollSentinel" style="height: 1px; grid-column: 1 / -1;"></div>';
    appendNextBatch();
    const sentinel = document.getElementById('scrollSentinel');
    if (sentinel && renderedCount < filteredItemsCache.length) {
        scrollObserver = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) appendNextBatch(); }, { rootMargin: '300px' });
        scrollObserver.observe(sentinel);
    }
}