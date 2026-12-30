(() => {
    const EXCLUDED_IDS = new Set([59, 656, 714, 715]);
    const DADS_NOTE_ID = 668;
    const ERROR_ICON = 'icons/error.png';

    let startItem = null;
    let targetItem = null;
    let activePickerTarget = null;

    const clearStartBtn = document.getElementById('sdClearStart');
    const clearTargetBtn = document.getElementById('sdClearTarget');
    const carBatteryCb = document.getElementById('sdCarBattery');
    const useUnlocksCb = document.getElementById('sdUseUnlocks');
    const tmTrainerCb = document.getElementById('sdTmTrainer');
    const resultEl = document.getElementById('sdResult');

    const modal = document.getElementById('sdPickerModal');
    const searchInput = document.getElementById('sdPickerSearch');
    const pickerGrid = document.getElementById('sdPickerGrid');
    const startSlot  = document.getElementById('sdStartSlot');
    const targetSlot = document.getElementById('sdTargetSlot');

    function getValidPool() {
        const respectUnlocks = false;
        return demoItems
            .filter(it => {
                if (it.idType !== 'Item') return false;
                const num = Number(it.idNum);
                if (!num || EXCLUDED_IDS.has(num)) return false;
                if (respectUnlocks && typeof itemUnlocked === 'function' && !itemUnlocked(it)) {
                    return false;
                }
                return true;
            })
            .sort((a, b) => Number(a.idNum) - Number(b.idNum));
    }
    function setSlotNormal(type, item) {
        const slot = type === 'start' ? startSlot : targetSlot;
        const img = document.getElementById(type === 'start' ? 'sdStartImg' : 'sdTargetImg');
        const name = document.getElementById(type === 'start' ? 'sdStartName' : 'sdTargetName');
        const idSpan = document.getElementById(type === 'start' ? 'sdStartId' : 'sdTargetId');
        const clearBtn = type === 'start' ? clearStartBtn : clearTargetBtn;

        slot.classList.remove('is-error');
        slot.dataset.locked = 'false';

        if (!item) {
            img.style.display = 'none';
            name.textContent = 'Выбрать...';
            idSpan.textContent = '';
            if (clearBtn) clearBtn.style.display = 'none';
            return;
        }
        img.src = getItemImage(item);
        img.style.display = 'block';
        name.textContent = item.ruName || item.name;
        idSpan.textContent = 'ID ' + item.idNum;
        if (clearBtn) clearBtn.style.display = 'block';
    }

    function setSlotError(type, title, subtitle) {
        const slot = type === 'start' ? startSlot : targetSlot;
        const img = document.getElementById(type === 'start' ? 'sdStartImg' : 'sdTargetImg');
        const name = document.getElementById(type === 'start' ? 'sdStartName' : 'sdTargetName');
        const idSpan = document.getElementById(type === 'start' ? 'sdStartId' : 'sdTargetId');
        const clearBtn = type === 'start' ? clearStartBtn : clearTargetBtn;

        slot.classList.add('is-error');
        slot.dataset.locked = 'true';
        img.src = ERROR_ICON;
        img.style.display = 'block';
        name.textContent = title;
        idSpan.textContent = subtitle;
        if (clearBtn) clearBtn.style.display = 'none';
    }

    function renderErrorBanner(htmlText, withSwap = false) {
        const swapBtn = withSwap
            ? '<button type="button" class="sd-swap-btn" id="sdErrorSwapBtn">Поменять местами ⇄</button>'
            : '';

        resultEl.innerHTML =
            '<div class="sd-summary error">' +
                '<div class="sd-error-box">' +
                    '<img src="' + ERROR_ICON + '" alt="I AM ERROR">' +
                    '<div>' + htmlText + '</div>' +
                    swapBtn +
                '</div>' +
            '</div>';

        if (withSwap) {
            const btn = document.getElementById('sdErrorSwapBtn');
            if (btn) {
                btn.onclick = () => {
                    const temp = startItem;
                    startItem = targetItem;
                    targetItem = temp;
                    updateSlotsAndCalculate();
                };
            }
        }
    }
        function renderForwardTargets(pool, startNum) {
            if (startNum === DADS_NOTE_ID) {
                renderErrorBanner(`<b>Dad's Note (ID 668)</b> имеет иммунитет к рероллам и ни во что не превращается.`);
                return;
            }

            const startIdx = pool.findIndex(x => Number(x.idNum) === startNum);
            if (startIdx === -1) {
                renderErrorBanner('Выбранный предмет закрыт в текущем сохранении.');
                return;
            }

            const step = carBatteryCb.checked ? 2 : 1;
            const targets = [];

            // Ищем до 6 ближайших предметов ниже по индексу (с шагом 1 или 2)
            for (let rolls = 1; rolls <= 6; rolls++) {
                const targetIdx = startIdx - rolls * step;
                if (targetIdx < 0) break;

                // Проверяем, не упирается ли цепочка в Dad's Note (ID 668) на предыдущих шагах
                let blockedByNote = false;
                for (let i = startIdx - 1; i >= targetIdx + step; i--) {
                    if (Number(pool[i].idNum) === DADS_NOTE_ID) {
                        blockedByNote = true;
                        break;
                    }
                }
                if (blockedByNote) break;

                targets.push({ item: pool[targetIdx], rolls });

                // Если дошли до Dad's Note, он отобразится как тупик, но дальше него роллить нельзя
                if (Number(pool[targetIdx].idNum) === DADS_NOTE_ID) break;
            }

            if (!targets.length) {
                resultEl.innerHTML = '';
                return;
            }

            const cardsHTML = targets.map(t => {
                const qualityText = (t.item.quality !== null && t.item.quality !== undefined)
                    ? `★ ${t.item.quality}`
                    : `ID ${t.item.idNum}`;
                const rollsWord = t.rolls === 1 ? 'ролл' : (t.rolls < 5 ? 'ролла' : 'роллов');
                return `
                    <button type="button" class="sd-donor-card" data-target-id="${t.item.id}">
                        <span class="sd-donor-rolls">${t.rolls} ${rollsWord}</span>
                        <img src="${getItemImage(t.item)}" alt="${t.item.name}">
                        <span class="sd-donor-name">${t.item.ruName || t.item.name}</span>
                        <span class="sd-donor-pools">${qualityText}</span>
                    </button>
                `;
            }).join('');

            resultEl.innerHTML = `
                <div class="sd-donors-title">Во что превратится (нажми для выбора):</div>
                <div class="sd-donors-grid">${cardsHTML}</div>
            `;

            resultEl.querySelectorAll('.sd-donor-card').forEach(btn => {
                btn.onclick = () => {
                    const chosen = demoItems.find(x => x.id === btn.dataset.targetId);
                    if (chosen) {
                        targetItem = chosen;
                        updateSlotsAndCalculate();
                    }
                };
            });
        }

    function renderReverseDonors(pool, targetNum) {
        const targetIdx = pool.findIndex(x => Number(x.idNum) === targetNum);
        if (targetIdx === -1) {
            renderErrorBanner('Целевой предмет закрыт в текущем сохранении и будет пропущен кубиком.');
            return;
        }

        const step = carBatteryCb.checked ? 2 : 1;
        const donors = [];

        // Ищем до 6 ближайших предметов выше по индексу (с шагом 1 или 2)
        for (let rolls = 1; rolls <= 6; rolls++) {
            const donorIdx = targetIdx + rolls * step;
            if (donorIdx >= pool.length) break;

            // Проверяем, нет ли на пути Dad's Note (ID 668)
            let blockedByNote = false;
            for (let i = donorIdx - 1; i > targetIdx; i--) {
                if (Number(pool[i].idNum) === DADS_NOTE_ID) {
                    blockedByNote = true;
                    break;
                }
            }
            if (blockedByNote) break;

            donors.push({ item: pool[donorIdx], rolls });
        }

        if (!donors.length) {
            resultEl.innerHTML = '';
            return;
        }

        const cardsHTML = donors.map(d => {
            const poolsText = Array.isArray(d.item.pools) && d.item.pools.length
                ? d.item.pools.slice(0, 2).join(', ')
                : '';
            const rollsWord = d.rolls === 1 ? 'ролл' : (d.rolls < 5 ? 'ролла' : 'роллов');
            return `
                <button type="button" class="sd-donor-card" data-donor-id="${d.item.id}">
                    <span class="sd-donor-rolls">${d.rolls} ${rollsWord}</span>
                    <img src="${getItemImage(d.item)}" alt="${d.item.name}">
                    <span class="sd-donor-name">${d.item.ruName || d.item.name}</span>
                    ${poolsText ? `<span class="sd-donor-pools">${poolsText}</span>` : ''}
                </button>
            `;
        }).join('');

        resultEl.innerHTML = `
            <div class="sd-donors-title">Из чего можно зароллить (нажми для выбора):</div>
            <div class="sd-donors-grid">${cardsHTML}</div>
        `;

        resultEl.querySelectorAll('.sd-donor-card').forEach(btn => {
            btn.onclick = () => {
                const chosen = demoItems.find(x => x.id === btn.dataset.donorId);
                if (chosen) {
                    startItem = chosen;
                    updateSlotsAndCalculate();
                }
            };
        });
    }

    function updateSlotsAndCalculate() {
        if (tmTrainerCb.checked) {
            setSlotError('start', 'Глючный предмет');
            setSlotError('target', 'Исчезнет при ролле');
            renderErrorBanner('При наличии <b>TMTRAINER</b> все предметы получают случайные глючные ID, а <b>Spindown Dice</b> просто удаляет их с пьедестала.');
            return;
        }

        const pool = getValidPool();
        const minId = pool.length ? Number(pool[0].idNum) : 1;
        const maxId = pool.length ? Number(pool[pool.length - 1].idNum) : 732;

        const startNum = startItem ? Number(startItem.idNum) : null;
        const targetNum = targetItem ? Number(targetItem.idNum) : null;

        if (startItem && startNum <= minId) {
            if (targetItem) targetItem = null;
            setSlotNormal('start', startItem);
            setSlotError('target', 'Пустой пьедестал');
            renderErrorBanner(`<b>${startItem.ruName || startItem.name} (ID ${startNum})</b> — первый предмет в пуле. При использовании Spindown Dice он просто исчезнет.`);
            return;
        }

        if (targetItem && targetNum >= maxId) {
            if (startItem) startItem = null;
            setSlotError('start', 'Не из чего роллить');
            setSlotNormal('target', targetItem);
            renderErrorBanner(`<b>${targetItem.ruName || targetItem.name} (ID ${targetNum})</b> — последний предмет в пуле. В игре нет предмета с более высоким ID для превращения в него.`);
            return;
        }

        setSlotNormal('start', startItem);
        setSlotNormal('target', targetItem);

        // ОБРАТНЫЙ ПОИСК: выбран только целевой предмет справа
        if (!startItem && targetItem) {
            renderReverseDonors(pool, targetNum);
            return;
        }

        // ПРЯМОЙ ПРЕДПРОСМОТР: выбран только текущий предмет слева
        if (startItem && !targetItem) {
            renderForwardTargets(pool, startNum);
            return;
        }


        if (!startItem || !targetItem) {
            resultEl.innerHTML = '';
            return;
        }
        if (startNum === targetNum) {
            resultEl.innerHTML = '<div class="sd-summary">Предметы совпадают — нужно <strong>0</strong> использований.</div>';
            return;
        }

                if (startNum < targetNum) {
                    renderErrorBanner(
                        'Невозможно: Spindown Dice только уменьшает ID (нужен предмет с ID выше <b>' + targetNum + '</b>).',
                        true
                    );
                    return;
                }

        if (startNum === DADS_NOTE_ID) {
            renderErrorBanner(`Невозможно: <b>Dad's Note (ID 668)</b> имеет иммунитет к рероллам и ни во что не превращается.`);
            return;
        }

        const startIdx = pool.findIndex(x => Number(x.idNum) === startNum);
        const targetIdx = pool.findIndex(x => Number(x.idNum) === targetNum);

        if (targetIdx === -1) {
            renderErrorBanner('Целевой предмет закрыт в текущем сохранении и будет пропущен кубиком.');
            return;
        }

        if (startIdx === -1) {
            renderErrorBanner('Стартовый предмет закрыт в текущем сохранении.');
            return;
        }

        const step = carBatteryCb.checked ? 2 : 1;
        const chain = [];
        let currentIdx = startIdx;
        let rolls = 0;

        chain.push(pool[currentIdx]);

        while (currentIdx > targetIdx) {
            const currentId = Number(pool[currentIdx].idNum);
            if (currentId === DADS_NOTE_ID) {
                renderErrorBanner(`Путь заблокирован: цепочка упирается в <b>Dad's Note (ID 668)</b>, которую нельзя перероллить.`);
                return;
            }

            rolls++;
            for (let s = 0; s < step; s++) {
                if (Number(pool[currentIdx].idNum) === DADS_NOTE_ID) break;
                currentIdx--;
                if (currentIdx < 0) break;
            }

            if (currentIdx < 0) {
                renderErrorBanner('Цепочка уходит в пустой пьедестал (ниже ID 1) до достижения цели.');
                return;
            }

            chain.push(pool[currentIdx]);

            if (currentIdx < targetIdx) {
                const skippedName = pool[currentIdx].ruName || pool[currentIdx].name;
                renderErrorBanner(`С <b>Car Battery</b> кубик перепрыгнет цель и выдаст <b>${skippedName} (ID ${pool[currentIdx].idNum})</b>.`);
                return;
            }
        }

        const rollsWord = rolls === 1 ? 'использование' : (rolls < 5 ? 'использования' : 'использований');
        const chainHTML = chain.map((it, idx) => {
            const isStart = idx === 0;
            const isTarget = idx === chain.length - 1;
            const cls = isStart ? 'is-start' : (isTarget ? 'is-target' : '');
            const card = `
                <div class="sd-chain-step ${cls}">
                    <span class="step-id">ID ${it.idNum}</span>
                    <img src="${getItemImage(it)}" alt="${it.name}">
                    <span class="step-name">${it.ruName || it.name}</span>
                </div>
            `;
            return idx < chain.length - 1 ? card + '<div class="sd-chain-arrow">➔</div>' : card;
        }).join('');

        resultEl.innerHTML = `
            <div class="sd-summary">Потребуется <strong>${rolls}</strong> ${rollsWord} Spindown Dice</div>
            <div class="sd-chain">${chainHTML}</div>
        `;
    }
    function renderPickerGrid(query = '') {
        const q = query.trim().toLowerCase();
        const items = demoItems
            .filter(it => it.idType === 'Item' && !EXCLUDED_IDS.has(Number(it.idNum)))
            .filter(it => {
                if (!q) return true;
                return String(it.idNum) === q ||
                       it.name.toLowerCase().includes(q) ||
                       (it.ruName && it.ruName.toLowerCase().includes(q));
            })
            .slice(0, 80);

        pickerGrid.innerHTML = items.map(it => `
            <button class="sd-pick-item" type="button" data-id="${it.id}">
                <small>ID ${it.idNum}</small>
                <img src="${getItemImage(it)}" alt="${it.name}" loading="lazy">
                <span>${it.ruName || it.name}</span>
            </button>
        `).join('');
    }

    function openPicker(type) {
        const slot = type === 'start' ? startSlot : targetSlot;
        if (slot.dataset.locked === 'true') return;

        activePickerTarget = type;
        document.getElementById('sdPickerTitle').textContent =
            type === 'start' ? 'Выберите текущий предмет' : 'Выберите желаемый предмет';
        searchInput.value = '';
        renderPickerGrid();
        modal.classList.add('open');
        setTimeout(() => searchInput.focus(), 50);
    }

if (startSlot)  startSlot.onclick  = () => openPicker('start');
if (targetSlot) targetSlot.onclick = () => openPicker('target');
        if (clearStartBtn) {
            clearStartBtn.onclick = e => {
                e.stopPropagation();
                startItem = null;
                updateSlotsAndCalculate();
            };
        }

        if (clearTargetBtn) {
            clearTargetBtn.onclick = e => {
                e.stopPropagation();
                targetItem = null;
                updateSlotsAndCalculate();
            };
        }


    searchInput.addEventListener('input', e => renderPickerGrid(e.target.value));

    pickerGrid.addEventListener('click', e => {
        const btn = e.target.closest('.sd-pick-item');
        if (!btn) return;
        const chosen = demoItems.find(x => x.id === btn.dataset.id);
        if (!chosen) return;

        if (activePickerTarget === 'start') {
            startItem = chosen;
        } else {
            targetItem = chosen;
        }
        modal.classList.remove('open');
        updateSlotsAndCalculate();
    });

    document.getElementById('sdPickerClose').onclick = () => modal.classList.remove('open');
    modal.onclick = e => { if (e.target === modal) modal.classList.remove('open'); };

    carBatteryCb.onchange = updateSlotsAndCalculate;
    tmTrainerCb.onchange = updateSlotsAndCalculate;
})();
