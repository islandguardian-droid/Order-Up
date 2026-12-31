/* Order Up — Table X! Delivery Drop-Off, Closing Chores & Staff Brigade (v2.2.0)
 * Standalone zero-CDN offline-first module exposing window.OUB_CHORES.
 * Handles:
 *   1. Staff Brigade definitions, On/Off Duty roster UI, and daily payroll settlement.
 *   2. Tier 2+ "Table X!" portrait floorplan delivery drop-off with Hot-Plate Bar.
 *   3. Closing Time Checklist modal + 4 distinct tactile closing chore minigames
 *      (Sponge Scrub, Spray+Squeegee+Dumpster Toss, Bus Tub Sort, Plunger+Fresh Roll).
 *   4. Morning Catch-Up order penalty, Spotless Open bonus, Critic bathroom roasts & P&L block.
 */
(() => {
  'use strict';

  /* =====================================================================
     1. STAFF BRIGADE DEFINITIONS & STATE MIGRATION
     ===================================================================== */
  const STAFF_DEFS = [
    {
      id: 'waiter',
      name: 'Waiter / Server',
      roleShort: 'Waiter',
      icon: '🤵',
      tierReq: 2,
      hireCost: 250,
      wage: 18,
      coversChores: [],
      desc: 'Auto-runs plates to dining tables (skips Table X! drop-off).'
    },
    {
      id: 'busser',
      name: 'Busser',
      roleShort: 'Busser',
      icon: '🧺',
      tierReq: 2,
      hireCost: 200,
      wage: 14,
      coversChores: ['tables'],
      desc: 'Auto-clears Clean Tables at closing time.'
    },
    {
      id: 'dishwasher',
      name: 'Dishwasher',
      roleShort: 'Dishwasher',
      icon: '🫧',
      tierReq: 3,
      hireCost: 350,
      wage: 22,
      coversChores: ['dishes'],
      desc: 'Auto-clears Clean Dishes at closing time.'
    },
    {
      id: 'nightPorter',
      name: 'Night Porter',
      roleShort: 'Night Porter',
      icon: '🧼',
      tierReq: 4,
      hireCost: 500,
      wage: 30,
      coversChores: ['bathroom', 'kitchen'],
      desc: 'Auto-clears Clean Bathroom & Wipe Kitchen / Trash at closing.'
    }
  ];

  const STAFF_MAP = Object.fromEntries(STAFF_DEFS.map((s) => [s.id, s]));

  const CHORE_DEFS = [
    {
      id: 'dishes',
      name: 'Clean Dishes',
      icon: '🧽',
      tierReq: 1,
      subtitle: 'Rub off stubborn plate grime with a soapy sponge',
      coveredBy: 'dishwasher'
    },
    {
      id: 'kitchen',
      name: 'Wipe Kitchen & Toss Trash',
      icon: '🗑️',
      tierReq: 1,
      subtitle: 'Spray counter, squeegee clean & toss the trash bag',
      coveredBy: 'nightPorter'
    },
    {
      id: 'tables',
      name: 'Clean Tables',
      icon: '🍽️',
      tierReq: 2,
      subtitle: 'Sort dishes vs. trash & pocket forgotten cash tips!',
      coveredBy: 'busser'
    },
    {
      id: 'bathroom',
      name: 'Clean Bathroom',
      icon: '🚽',
      tierReq: 3,
      subtitle: '3 plunger suction pumps + snap in a fresh TP roll',
      coveredBy: 'nightPorter'
    }
  ];

  const CHORE_MAP = Object.fromEntries(CHORE_DEFS.map((c) => [c.id, c]));

  const WRONG_TABLE_ROASTS = [
    (t) => `Wrong table! Table ${t} just stole their dinner, chef!`,
    (t) => `Oops! Table ${t} is thrilled with their surprise free meal, chef!`,
    (t) => `Wrong drop! Table ${t} already took a giant bite, chef!`,
    (t) => `Table ${t} yelled "Don't mind if I do!" before you could grab it back!`
  ];

  const BATHROOM_CAPTIONS = [
    'Who left a whole taco on the soap dispenser?!',
    'Someone tried to flush three mozzarella sticks.',
    'A mystery guest built an origami swan out of half a roll.',
    'How did a breadstick end up behind the faucet?!',
    'Somebody definitely lost a battle with the extra-hot salsa.',
    'Please do not ask what is stuck in Stall #2, Chef.'
  ];

  const CRITIC_BATHROOM_ROASTS = [
    'P.S. The restroom looked like a raccoon hosted a rave in there — docking a sliver off my score & tip!',
    'P.S. Your kitchen sings, Chef, but the restroom nearly required a hazmat permit. Clean it tonight!',
    'P.S. Lovely plating, deeply tragic restroom situation. Consider hiring a Night Porter!'
  ];

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function createDefaultStaff() {
    const out = {};
    for (const def of STAFF_DEFS) {
      out[def.id] = { hired: false, onDuty: false };
    }
    return out;
  }

  function ensureSlotChores(slot) {
    if (!slot || typeof slot !== 'object') return;
    const rawStaff = (slot.staff && typeof slot.staff === 'object') ? slot.staff : {};
    const cleanStaff = createDefaultStaff();
    for (const def of STAFF_DEFS) {
      const entry = rawStaff[def.id];
      if (entry && typeof entry === 'object') {
        cleanStaff[def.id] = {
          hired: !!entry.hired,
          onDuty: !!entry.hired && !!entry.onDuty
        };
      }
    }
    slot.staff = cleanStaff;
    slot.pendingChorePenalty = Math.max(0, Math.min(4, Math.floor(Number(slot.pendingChorePenalty) || 0)));
    slot.spotlessOpen = !!slot.spotlessOpen;
    slot.dirtyBathroom = !!slot.dirtyBathroom;
  }

  function isStaffHired(slot, staffId) {
    return !!(slot && slot.staff && slot.staff[staffId] && slot.staff[staffId].hired);
  }

  function isStaffOnDuty(slot, staffId) {
    return !!(slot && slot.staff && slot.staff[staffId] && slot.staff[staffId].hired && slot.staff[staffId].onDuty);
  }

  function getHiredStaffCount(slot) {
    if (!slot || !slot.staff) return 0;
    return STAFF_DEFS.filter((d) => isStaffHired(slot, d.id)).length;
  }

  function canBuyAnyStaff(slot) {
    if (!slot) return false;
    return STAFF_DEFS.some((d) => !isStaffHired(slot, d.id) && slot.tier >= d.tierReq && slot.cash >= d.hireCost);
  }

  function getDailyPayroll(slot) {
    const onDutyList = [];
    let totalWage = 0;
    for (const def of STAFF_DEFS) {
      if (isStaffOnDuty(slot, def.id)) {
        onDutyList.push({ id: def.id, name: def.name, roleShort: def.roleShort, icon: def.icon, wage: def.wage });
        totalWage += def.wage;
      }
    }
    return { totalWage, onDutyList };
  }

  function settleShiftPayroll(slot) {
    const info = getDailyPayroll(slot);
    const available = Math.max(0, Math.round(Number(slot.cash) || 0));
    const paidFromCash = Math.min(available, info.totalWage);
    const tipJarCovered = Math.max(0, info.totalWage - paidFromCash);
    slot.cash = Math.max(0, available - paidFromCash);
    return {
      totalWage: info.totalWage,
      paidFromCash,
      tipJarCovered,
      onDutyList: info.onDutyList
    };
  }

  function getBathroomRoast() {
    return pickRandom(CRITIC_BATHROOM_ROASTS);
  }

  /* =====================================================================
     2. MORNING ORDER COUNT & SERVICE TAB BANNERS
     ===================================================================== */
  function computeEffectiveOrderCount(gridEval, slot) {
    const baseTotal = Math.max(3, Number(gridEval && gridEval.totalOrders) || 5);
    const penalty = Math.max(0, Number(slot && slot.pendingChorePenalty) || 0);
    const effectiveTotal = penalty > 0 ? Math.max(3, baseTotal - penalty) : baseTotal;
    const actualReduction = Math.max(0, baseTotal - effectiveTotal);
    return { baseTotal, penalty, effectiveTotal, actualReduction };
  }

  function renderServiceBanners(slot, gridEval) {
    if (!slot) return '';
    const parts = [];
    if (slot.pendingChorePenalty > 0) {
      const ord = computeEffectiveOrderCount(gridEval, slot);
      const shownDrop = ord.actualReduction > 0 ? ord.actualReduction : slot.pendingChorePenalty;
      parts.push(`
        <div class="chore-morning-banner penalty">
          <div class="chore-banner-icon">🧹</div>
          <div class="chore-banner-text">
            <strong>Morning Catch-Up: -${shownDrop} Order${shownDrop !== 1 ? 's' : ''}</strong>
            <span>Skipped closing chores slowed opening prep (min 3 orders guaranteed).</span>
          </div>
        </div>
      `);
    }
    if (slot.spotlessOpen) {
      parts.push(`
        <div class="chore-morning-banner spotless">
          <div class="chore-banner-icon">✨</div>
          <div class="chore-banner-text">
            <strong>Spotless Open (+20% 1st Ticket Tip)</strong>
            <span>Gleaming kitchen! Your opening guest starts extra generous today.</span>
          </div>
        </div>
      `);
    }
    if (slot.dirtyBathroom) {
      parts.push(`
        <div class="chore-morning-banner restroom">
          <div class="chore-banner-icon">🚽</div>
          <div class="chore-banner-text">
            <strong>Restroom Skipped Last Night</strong>
            <span>If a Food Critic visits today, they might roast the bathroom!</span>
          </div>
        </div>
      `);
    }
    return parts.join('');
  }

  /* =====================================================================
     3. KITCHEN TAB: STAFF BRIGADE ROSTER UI & CLICK HANDLER
     ===================================================================== */
  function renderStaffRoster(slot) {
    ensureSlotChores(slot);
    const payroll = getDailyPayroll(slot);
    const payrollPill = payroll.totalWage > 0
      ? `<span class="staff-payroll-pill">Shift Payroll: $${payroll.totalWage}/shift</span>`
      : `<span class="muted">Payroll: $0/shift</span>`;

    const rows = STAFF_DEFS.map((def) => {
      const st = slot.staff[def.id];
      const tierOk = slot.tier >= def.tierReq;
      let actionHtml = '';
      if (st.hired) {
        const on = !!st.onDuty;
        actionHtml = `
          <button type="button" class="staff-duty-btn ${on ? 'on' : 'off'}" data-toggle-staff="${def.id}">
            ${on ? `✅ On Duty · $${def.wage}` : '💤 Off Duty · $0'}
          </button>
        `;
      } else if (!tierOk) {
        actionHtml = `<span class="critic-pill locked">Tier ${def.tierReq}+</span>`;
      } else {
        const canAfford = slot.cash >= def.hireCost;
        actionHtml = `
          <button type="button" class="btn btn-gold btn-sm" data-hire-staff="${def.id}" ${canAfford ? '' : 'disabled'}>
            Hire $${def.hireCost}
          </button>
        `;
      }

      return `
        <div class="upgrade-row staff-row ${st.hired ? (st.onDuty ? 'on-duty' : 'off-duty') : ''}">
          <div class="upgrade-info">
            <div class="upgrade-name">
              ${def.icon} ${escHtml(def.name)}
              <span class="staff-wage-tag">$${def.wage}/shift</span>
            </div>
            <div class="upgrade-desc">${escHtml(def.desc)}</div>
          </div>
          <div>${actionHtml}</div>
        </div>
      `;
    }).join('');

    return `
      <div class="card staff-brigade-card">
        <div class="card-title-row">
          <div class="card-title">👥 Staff Brigade</div>
          ${payrollPill}
        </div>
        <div class="muted" style="margin-bottom:8px;font-size:0.74rem;">
          One-time hire fee + modest shift wage. Toggle staff <strong>Off Duty ($0)</strong> anytime to run duties yourself!
        </div>
        ${rows}
      </div>
    `;
  }

  function handleKitchenClick(e, slot, hooks) {
    const { saveState, rerender, showToast, SFX } = hooks;

    const hireBtn = e.target.closest('[data-hire-staff]');
    if (hireBtn) {
      const id = hireBtn.getAttribute('data-hire-staff');
      const def = STAFF_MAP[id];
      ensureSlotChores(slot);
      if (!def || slot.staff[id].hired || slot.tier < def.tierReq || slot.cash < def.hireCost) return true;
      SFX.unlock();
      SFX.upgrade();
      slot.cash -= def.hireCost;
      slot.staff[id] = { hired: true, onDuty: true };
      saveState();
      rerender();
      showToast(`${def.icon} Hired ${def.name}! Now On Duty ($${def.wage}/shift).`);
      return true;
    }

    const toggleBtn = e.target.closest('[data-toggle-staff]');
    if (toggleBtn) {
      const id = toggleBtn.getAttribute('data-toggle-staff');
      const def = STAFF_MAP[id];
      ensureSlotChores(slot);
      if (!def || !slot.staff[id].hired) return true;
      SFX.unlock();
      SFX.uiClick();
      slot.staff[id].onDuty = !slot.staff[id].onDuty;
      saveState();
      rerender();
      showToast(
        slot.staff[id].onDuty
          ? `${def.icon} ${def.roleShort} clocked ON DUTY ($${def.wage}/shift).`
          : `💤 ${def.roleShort} given the day off ($0 wage).`
      );
      return true;
    }

    return false;
  }

  /* =====================================================================
     4. TIER 2+ "TABLE X!" DELIVERY DROP-OFF CONTROLLER
     ===================================================================== */
  function getTableCountForTier(tier) {
    const t = Math.min(5, Math.max(1, Number(tier) || 1));
    if (t <= 2) return 6;
    if (t === 3) return 8;
    if (t === 4) return 10;
    return 12;
  }

  function shouldUseTableRun(slot, gridEval) {
    if (!slot || slot.tier < 2) return false;
    if (!gridEval || !gridEval.hasDiningDoor) return false;
    return !isStaffOnDuty(slot, 'waiter');
  }

  function getWaiterTableNumber(tier) {
    const count = getTableCountForTier(tier);
    return 1 + Math.floor(Math.random() * count);
  }

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function mountTableRun(opts) {
    const { zoneEl, tier, gridEval, isStepGuarded, isPaused, onComplete, SFX } = opts;
    const tableCount = getTableCountForTier(tier);
    const targetTable = 1 + Math.floor(Math.random() * tableCount);
    const layoutNums = shuffleArray(Array.from({ length: tableCount }, (_, i) => i + 1));

    // Base duration ~4.5s, extended by up to +1.5s when diningDoorDist is short
    const dist = (gridEval && typeof gridEval.diningDoorDist === 'number') ? gridEval.diningDoorDist : 6;
    const doorBonusSec = Math.max(0, Math.min(1.5, ((9 - dist) / 6) * 1.5));
    const maxSec = 4.5 + doorBonusSec;
    let remaining = maxSec;
    let cooled = false;
    let finished = false;
    let rafId = null;
    let lastTs = performance.now();

    const cols = tableCount === 6 ? 3 : tableCount === 10 ? 5 : 4;
    const doorBonusNote = doorBonusSec >= 0.9 ? ' · ⚡ Short Dining Run!' : '';

    zoneEl.innerHTML = `
      <div class="table-run-wrap">
        <div class="table-run-head">
          <div class="table-run-callout">🏃 RUN TO TABLE ${targetTable}!</div>
          <div class="table-run-status" id="table-run-status">🔥 PIPING HOT${doorBonusNote}</div>
        </div>
        <div class="hotplate-track">
          <div class="hotplate-fill" id="table-hotplate-fill" style="width:100%"></div>
        </div>
        <div class="table-floorplan-grid" style="grid-template-columns:repeat(${cols}, 1fr);" id="table-floorplan-grid">
          ${layoutNums.map((num) => `
            <button type="button" class="table-seat-btn" data-table-num="${num}" aria-label="Deliver to Table ${num}">
              <span class="table-seat-icon">🪑</span>
              <span class="table-seat-num">T${num}</span>
            </button>
          `).join('')}
        </div>
        <div class="table-run-flash" id="table-run-flash" aria-live="polite"></div>
      </div>
    `;

    const fillEl = zoneEl.querySelector('#table-hotplate-fill');
    const statusEl = zoneEl.querySelector('#table-run-status');
    const gridEl = zoneEl.querySelector('#table-floorplan-grid');
    const flashEl = zoneEl.querySelector('#table-run-flash');

    function tick(now) {
      if (finished) return;
      const dt = Math.min(0.08, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      if (!isPaused()) {
        if (!cooled) {
          remaining = Math.max(0, remaining - dt);
          const pct = Math.max(0, Math.min(100, (remaining / maxSec) * 100));
          if (fillEl) {
            fillEl.style.width = `${pct.toFixed(1)}%`;
            fillEl.classList.toggle('warn', pct < 40 && pct > 0);
            fillEl.classList.toggle('cold', pct <= 0);
          }
          if (remaining <= 0) {
            cooled = true;
            if (statusEl) {
              statusEl.textContent = `❄️ CHILLY (-1 tier) — Tap Table ${targetTable}!`;
              statusEl.classList.add('chilly');
            }
            if (SFX && SFX.meltDrip) SFX.meltDrip();
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);

    function handlePick(e) {
      const btn = e.target.closest('[data-table-num]');
      if (!btn || finished) return;
      e.preventDefault();
      if (isStepGuarded() || isPaused()) return;

      const picked = Number(btn.getAttribute('data-table-num'));
      finished = true;
      if (rafId) cancelAnimationFrame(rafId);

      if (picked === targetTable) {
        btn.classList.add('hit-good');
        if (!cooled) {
          if (SFX && SFX.tableDeliver) SFX.tableDeliver(); else if (SFX) SFX.bell();
          if (flashEl) {
            flashEl.textContent = '🔥 Served Piping Hot!';
            flashEl.className = 'table-run-flash show good';
          }
          setTimeout(() => {
            onComplete({
              outcome: 'hot',
              tableNum: targetTable,
              message: '🔥 Served Piping Hot!'
            });
          }, 190);
        } else {
          if (SFX && SFX.sweetGood) SFX.sweetGood();
          if (flashEl) {
            flashEl.textContent = '❄️ Arrived a little chilly';
            flashEl.className = 'table-run-flash show chilly';
          }
          setTimeout(() => {
            onComplete({
              outcome: 'chilly',
              tableNum: targetTable,
              message: '❄️ Arrived a little chilly'
            });
          }, 220);
        }
      } else {
        btn.classList.add('hit-wrong');
        const targetBtn = gridEl.querySelector(`[data-table-num="${targetTable}"]`);
        if (targetBtn) targetBtn.classList.add('hint-target');
        const roast = pickRandom(WRONG_TABLE_ROASTS)(picked);
        if (SFX && SFX.wrongTable) SFX.wrongTable(); else if (SFX) SFX.sloppy();
        if (flashEl) {
          flashEl.textContent = roast;
          flashEl.className = 'table-run-flash show wrong';
        }
        setTimeout(() => {
          onComplete({
            outcome: 'wrong_table',
            tableNum: picked,
            targetTable,
            roast
          });
        }, 320);
      }
    }

    // Prevent trailing pointerdown taps during the 320ms stepGuard window
    gridEl.addEventListener('pointerdown', (e) => {
      if (isStepGuarded()) e.preventDefault();
    });
    gridEl.addEventListener('click', handlePick);

    return {
      destroy() {
        finished = true;
        if (rafId) cancelAnimationFrame(rafId);
      }
    };
  }

  /* =====================================================================
     5. CLOSING TIME CHECKLIST MODAL & 4 DISTINCT MINIGAMES
     ===================================================================== */
  function getUnlockedChoreIds(tier) {
    const t = Math.min(5, Math.max(1, Number(tier) || 1));
    return CHORE_DEFS.filter((c) => t >= c.tierReq).map((c) => c.id);
  }

  function openClosingModal(opts) {
    const { slot, cuisine, gridEval, SFX, onFinish } = opts;
    ensureSlotChores(slot);

    const modalEl = document.getElementById('modal-chores');
    const contentEl = document.getElementById('chores-content');
    if (!modalEl || !contentEl) {
      // Safe fallback if DOM shell not present
      onFinish({ completedIds: [], skippedIds: [], tableTipsEarned: 0, spotlessOpen: false, dirtyBathroom: false });
      return;
    }

    const unlockedIds = getUnlockedChoreIds(slot.tier);
    const statusMap = {}; // id -> { done: bool, staffLabel: string|null, tips: number }
    for (const id of unlockedIds) {
      const def = CHORE_MAP[id];
      const staffDef = def && def.coveredBy ? STAFF_MAP[def.coveredBy] : null;
      const autoDone = !!(staffDef && isStaffOnDuty(slot, staffDef.id));
      statusMap[id] = {
        done: autoDone,
        staffLabel: autoDone ? staffDef.roleShort : null,
        tips: 0
      };
    }

    let tableTipsEarned = 0;
    let activeCleanup = null;

    function clearActiveMinigame() {
      if (typeof activeCleanup === 'function') {
        try { activeCleanup(); } catch (_) {}
      }
      activeCleanup = null;
    }

    function clockOut() {
      clearActiveMinigame();
      const completedIds = unlockedIds.filter((id) => statusMap[id].done);
      const skippedIds = unlockedIds.filter((id) => !statusMap[id].done);
      slot.pendingChorePenalty = skippedIds.length;
      slot.spotlessOpen = skippedIds.length === 0;
      slot.dirtyBathroom = unlockedIds.includes('bathroom') && skippedIds.includes('bathroom');
      if (slot.spotlessOpen) {
        if (SFX && SFX.spotlessSparkle) SFX.spotlessSparkle(); else if (SFX) SFX.upgrade();
      } else if (SFX) {
        SFX.uiClick();
      }
      modalEl.classList.remove('active');
      onFinish({
        completedIds,
        skippedIds,
        tableTipsEarned,
        spotlessOpen: slot.spotlessOpen,
        dirtyBathroom: slot.dirtyBathroom
      });
    }

    function renderChecklist() {
      clearActiveMinigame();
      const doneCount = unlockedIds.filter((id) => statusMap[id].done).length;
      const remainingCount = unlockedIds.length - doneCount;
      const allDone = remainingCount === 0;

      const rowsHtml = unlockedIds.map((id) => {
        const def = CHORE_MAP[id];
        const st = statusMap[id];
        if (st.done) {
          const badge = st.staffLabel
            ? `✅ Done by ${escHtml(st.staffLabel)}`
            : `✅ Clean!${st.tips > 0 ? ` (+$${st.tips} tip)` : ''}`;
          return `
            <div class="chore-row done">
              <div class="chore-row-left">
                <div class="chore-row-icon">${def.icon}</div>
                <div>
                  <div class="chore-row-name">${escHtml(def.name)}</div>
                  <div class="chore-row-sub">${st.staffLabel ? 'Handled automatically by staff' : 'Sparkling clean for tomorrow!'}</div>
                </div>
              </div>
              <span class="chore-status-pill done">${badge}</span>
            </div>
          `;
        }
        return `
          <button type="button" class="chore-row todo" data-play-chore="${id}">
            <div class="chore-row-left">
              <div class="chore-row-icon">${def.icon}</div>
              <div>
                <div class="chore-row-name">${escHtml(def.name)}</div>
                <div class="chore-row-sub">${escHtml(def.subtitle)}</div>
              </div>
            </div>
            <span class="chore-play-pill">▶ Do (~5s)</span>
          </button>
        `;
      }).join('');

      const noteHtml = allDone
        ? `<div class="chore-outcome-banner spotless">✨ <strong>Spotless Close!</strong> Tomorrow's 1st ticket earns <strong>+20% Tip</strong>!</div>`
        : `<div class="chore-outcome-banner warn">🧹 Skip anytime — each skipped chore reduces tomorrow's orders by <strong>-1</strong>${unlockedIds.includes('bathroom') && !statusMap.bathroom.done ? ' (and critics notice dirty restrooms!)' : ''}.</div>`;

      const ctaHtml = allDone
        ? `<button type="button" class="btn btn-green btn-block" id="chores-clockout-btn">✨ Clock Out &amp; View Receipt →</button>`
        : `<button type="button" class="btn btn-outline btn-block" id="chores-clockout-btn">Skip Remaining (${remainingCount}) &amp; Clock Out →</button>`;

      contentEl.innerHTML = `
        <div class="chores-head">
          <div>
            <div class="chores-title">🌙 Closing Time Checklist</div>
            <div class="muted">${escHtml(cuisine.venues[slot.tier - 1])} · Day ${slot.day} · ${doneCount}/${unlockedIds.length} Complete</div>
          </div>
          ${tableTipsEarned > 0 ? `<span class="chore-tips-pill">💵 +$${tableTipsEarned}</span>` : ''}
        </div>
        <div class="chore-list">${rowsHtml}</div>
        ${noteHtml}
        <div style="margin-top:12px;">${ctaHtml}</div>
      `;

      contentEl.querySelectorAll('[data-play-chore]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const choreId = btn.getAttribute('data-play-chore');
          if (SFX) SFX.uiClick();
          launchChoreMinigame(choreId);
        });
      });

      const outBtn = contentEl.querySelector('#chores-clockout-btn');
      if (outBtn) outBtn.addEventListener('click', clockOut);
    }

    function launchChoreMinigame(choreId) {
      clearActiveMinigame();
      const onDone = (extra = {}) => {
        statusMap[choreId].done = true;
        if (extra.tipsEarned) {
          statusMap[choreId].tips += extra.tipsEarned;
          tableTipsEarned += extra.tipsEarned;
        }
        if (SFX && SFX.spotlessSparkle) SFX.spotlessSparkle(); else if (SFX) SFX.sweetPerfect(2);
        setTimeout(renderChecklist, 480);
      };

      if (choreId === 'dishes') {
        activeCleanup = mountDishesScrub(contentEl, gridEval, SFX, renderChecklist, onDone);
      } else if (choreId === 'kitchen') {
        activeCleanup = mountKitchenFinish(contentEl, SFX, renderChecklist, onDone);
      } else if (choreId === 'tables') {
        activeCleanup = mountTablesBus(contentEl, SFX, renderChecklist, onDone);
      } else if (choreId === 'bathroom') {
        activeCleanup = mountBathroomPlunge(contentEl, SFX, renderChecklist, onDone);
      }
    }

    modalEl.classList.add('active');
    renderChecklist();
  }

  /* ---- CHORE 1: DISHES — CIRCULAR SPONGE SCRUB ---- */
  function mountDishesScrub(container, gridEval, SFX, onBack, onComplete) {
    const fastScrub = !!(gridEval && gridEval.hasDishPitSynergy);
    const blobCount = fastScrub ? 4 : 6;
    const presetPos = [
      { x: 34, y: 36, r: 22, color: '#B45309' },
      { x: 64, y: 34, r: 20, color: '#991B1B' },
      { x: 50, y: 55, r: 24, color: '#92400E' },
      { x: 32, y: 65, r: 19, color: '#A16207' },
      { x: 68, y: 64, r: 21, color: '#7C2D12' },
      { x: 50, y: 28, r: 18, color: '#B91C1C' }
    ];
    const blobs = presetPos.slice(0, blobCount).map((p, idx) => ({
      id: idx,
      xPct: p.x + (Math.random() * 6 - 3),
      yPct: p.y + (Math.random() * 6 - 3),
      r: p.r,
      color: p.color,
      hp: 1.0,
      cleared: false
    }));

    container.innerHTML = `
      <div class="chore-mini-head">
        <button type="button" class="btn btn-outline btn-xs" id="chore-back-btn">← Back</button>
        <div class="chore-mini-title">🧽 Clean Dishes</div>
        <span class="chore-mini-count" id="dish-remain-pill">0/${blobCount}</span>
      </div>
      <div class="chore-mini-sub">
        Rub your thumb in circles over the grease spots!
        ${fastScrub ? '<span class="chore-synergy-tag">⚡ Dish Pit Synergy!</span>' : ''}
      </div>
      <div class="dish-scrub-stage" id="dish-scrub-stage">
        <div class="dish-plate-rim">
          <div class="dish-plate-inner" id="dish-plate-inner">
            ${blobs.map((b) => `
              <div class="dish-grime-blob" data-blob-id="${b.id}" style="left:${b.xPct.toFixed(1)}%;top:${b.yPct.toFixed(1)}%;width:${b.r * 2}px;height:${b.r * 2}px;background:radial-gradient(circle at 38% 35%, ${b.color}, rgba(68,32,12,0.88));"></div>
            `).join('')}
            <div class="dish-sparkle-overlay" id="dish-sparkle-overlay">✨ SPARKLING! ✨</div>
          </div>
        </div>
        <div class="dish-sponge-cursor" id="dish-sponge-cursor">🧽</div>
      </div>
    `;

    const backBtn = container.querySelector('#chore-back-btn');
    const stage = container.querySelector('#dish-scrub-stage');
    const inner = container.querySelector('#dish-plate-inner');
    const sponge = container.querySelector('#dish-sponge-cursor');
    const pill = container.querySelector('#dish-remain-pill');
    const sparkle = container.querySelector('#dish-sparkle-overlay');

    backBtn.addEventListener('click', () => {
      if (SFX) SFX.uiClick();
      onBack();
    });

    let rubbing = false;
    let lastX = null;
    let lastY = null;
    let lastSfxAt = 0;
    let lastBubbleAt = 0;
    let done = false;

    function spawnBubble(px, py) {
      const b = document.createElement('span');
      b.className = 'dish-bubble';
      b.style.left = `${px + (Math.random() * 18 - 9)}px`;
      b.style.top = `${py + (Math.random() * 18 - 9)}px`;
      const sz = 10 + Math.random() * 10;
      b.style.width = `${sz}px`;
      b.style.height = `${sz}px`;
      stage.appendChild(b);
      setTimeout(() => b.remove(), 520);
    }

    function scrubAt(clientX, clientY) {
      if (done) return;
      const sRect = stage.getBoundingClientRect();
      const iRect = inner.getBoundingClientRect();
      const sx = Math.max(18, Math.min(sRect.width - 18, clientX - sRect.left));
      const sy = Math.max(18, Math.min(sRect.height - 18, clientY - sRect.top));
      sponge.style.left = `${sx}px`;
      sponge.style.top = `${sy}px`;
      sponge.classList.add('active');

      const distMoved = lastX === null ? 10 : Math.hypot(clientX - lastX, clientY - lastY);
      lastX = clientX;
      lastY = clientY;
      if (distMoved < 2) return;

      const relX = clientX - iRect.left;
      const relY = clientY - iRect.top;
      let hitAny = false;
      let clearedCount = 0;

      for (const b of blobs) {
        if (b.cleared) {
          clearedCount++;
          continue;
        }
        const bx = (b.xPct / 100) * iRect.width;
        const by = (b.yPct / 100) * iRect.height;
        const d = Math.hypot(relX - bx, relY - by);
        if (d <= b.r + 28) {
          hitAny = true;
          b.hp = Math.max(0, b.hp - Math.min(0.28, distMoved * 0.0085));
          const el = inner.querySelector(`[data-blob-id="${b.id}"]`);
          if (el) {
            el.style.opacity = b.hp.toFixed(2);
            el.style.transform = `translate(-50%, -50%) scale(${(0.45 + b.hp * 0.55).toFixed(2)})`;
          }
          if (b.hp <= 0.06) {
            b.cleared = true;
            clearedCount++;
            if (el) el.classList.add('cleared');
            if (SFX) SFX.pop(clearedCount);
            spawnBubble(sx, sy);
          }
        }
      }

      const now = performance.now();
      if (hitAny && now - lastBubbleAt > 85) {
        lastBubbleAt = now;
        spawnBubble(sx, sy);
      }
      if (hitAny && now - lastSfxAt > 150) {
        lastSfxAt = now;
        if (SFX && SFX.spongeScrub) SFX.spongeScrub();
      }

      pill.textContent = `${clearedCount}/${blobCount}`;
      if (clearedCount >= blobCount && !done) {
        done = true;
        sparkle.classList.add('show');
        sponge.classList.remove('active');
        onComplete({});
      }
    }

    stage.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      rubbing = true;
      lastX = e.clientX;
      lastY = e.clientY;
      try { stage.setPointerCapture(e.pointerId); } catch (_) {}
      scrubAt(e.clientX, e.clientY);
    });
    stage.addEventListener('pointermove', (e) => {
      if (!rubbing) return;
      e.preventDefault();
      scrubAt(e.clientX, e.clientY);
    });
    const endRub = () => {
      rubbing = false;
      lastX = null;
      lastY = null;
      sponge.classList.remove('active');
    };
    stage.addEventListener('pointerup', endRub);
    stage.addEventListener('pointercancel', endRub);

    return () => { done = true; };
  }

  /* ---- CHORE 2: KITCHEN — SPRAY, SQUEEGEE & DUMPSTER TOSS (3-BEAT FINISHER) ---- */
  function mountKitchenFinish(container, SFX, onBack, onComplete) {
    let beat = 1; // 1 = spray, 2 = squeegee, 3 = dumpster toss
    const sprayed = [false, false, false];
    let done = false;

    function renderBeat() {
      container.innerHTML = `
        <div class="chore-mini-head">
          <button type="button" class="btn btn-outline btn-xs" id="chore-back-btn">← Back</button>
          <div class="chore-mini-title">🧽 Wipe Kitchen &amp; Trash</div>
          <span class="chore-mini-count">Beat ${beat}/3</span>
        </div>
        <div class="kitchen-beats-bar">
          <span class="kbeat-pill ${beat === 1 ? 'active' : 'done'}">1. Spray</span>
          <span class="kbeat-pill ${beat === 2 ? 'active' : (beat > 2 ? 'done' : '')}">2. Squeegee</span>
          <span class="kbeat-pill ${beat === 3 ? 'active' : ''}">3. Toss Bag</span>
        </div>
        <div class="kitchen-chore-stage" id="kitchen-chore-stage"></div>
      `;

      container.querySelector('#chore-back-btn').addEventListener('click', () => {
        if (SFX) SFX.uiClick();
        onBack();
      });

      const stage = container.querySelector('#kitchen-chore-stage');

      if (beat === 1) {
        stage.innerHTML = `
          <div class="chore-mini-sub">Tap all 3 messy crumb &amp; char zones to blast with cleaner foam!</div>
          <div class="steel-counter spray-mode">
            ${[0, 1, 2].map((i) => `
              <button type="button" class="crumb-zone ${sprayed[i] ? 'foamed' : ''}" data-crumb="${i}">
                <span class="crumb-icon">${sprayed[i] ? '🫧' : (i === 1 ? '🔥' : '🍞')}</span>
                <span class="crumb-lbl">${sprayed[i] ? 'FOAMED!' : 'TAP SPRAY'}</span>
              </button>
            `).join('')}
          </div>
        `;
        stage.querySelectorAll('[data-crumb]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (done) return;
            const idx = Number(btn.getAttribute('data-crumb'));
            if (sprayed[idx]) return;
            sprayed[idx] = true;
            btn.classList.add('foamed');
            btn.innerHTML = '<span class="crumb-icon">🫧</span><span class="crumb-lbl">FOAMED!</span>';
            if (SFX && SFX.spraySpritz) SFX.spraySpritz(); else if (SFX) SFX.pop(idx + 2);
            if (sprayed.every(Boolean)) {
              setTimeout(() => {
                if (!done) {
                  beat = 2;
                  renderBeat();
                }
              }, 260);
            }
          });
        });
      } else if (beat === 2) {
        stage.innerHTML = `
          <div class="chore-mini-sub">Drag the rubber squeegee across the counter in one clean sweep →</div>
          <div class="steel-counter squeegee-mode" id="squeegee-track">
            <div class="counter-shine-reveal" id="squeegee-shine" style="width:8%"></div>
            <div class="counter-foam-layer" id="squeegee-foam" style="left:8%">
              <span>🫧 🫧 🫧 🫧 🫧</span>
            </div>
            <div class="squeegee-handle" id="squeegee-handle" style="left:8%">
              <div class="squeegee-blade"></div>
              <div class="squeegee-grip">↔</div>
            </div>
          </div>
        `;
        const track = stage.querySelector('#squeegee-track');
        const shine = stage.querySelector('#squeegee-shine');
        const foam = stage.querySelector('#squeegee-foam');
        const handle = stage.querySelector('#squeegee-handle');
        let dragging = false;
        let maxPct = 8;
        let squeaked = false;

        const updatePct = (clientX) => {
          if (done) return;
          const rect = track.getBoundingClientRect();
          const rawPct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
          const clamped = Math.max(8, Math.min(95, rawPct));
          if (clamped > maxPct) {
            maxPct = clamped;
            if (!squeaked && maxPct > 35) {
              squeaked = true;
              if (SFX && SFX.squeegeeSwipe) SFX.squeegeeSwipe();
            }
          }
          handle.style.left = `${clamped.toFixed(1)}%`;
          shine.style.width = `${maxPct.toFixed(1)}%`;
          foam.style.left = `${maxPct.toFixed(1)}%`;
          if (maxPct >= 88 && !done) {
            dragging = false;
            shine.style.width = '100%';
            foam.style.opacity = '0';
            if (SFX && SFX.sweetGood) SFX.sweetGood();
            setTimeout(() => {
              if (!done) {
                beat = 3;
                renderBeat();
              }
            }, 280);
          }
        };

        track.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          dragging = true;
          try { track.setPointerCapture(e.pointerId); } catch (_) {}
          updatePct(e.clientX);
        });
        track.addEventListener('pointermove', (e) => {
          if (!dragging) return;
          e.preventDefault();
          updatePct(e.clientX);
        });
        const stopDrag = () => { dragging = false; };
        track.addEventListener('pointerup', stopDrag);
        track.addEventListener('pointercancel', stopDrag);
      } else {
        stage.innerHTML = `
          <div class="chore-mini-sub">Flick the trash bag UP into the back-alley dumpster! ▲</div>
          <div class="dumpster-stage" id="dumpster-stage">
            <div class="dumpster-bin" id="dumpster-bin">
              <div class="dumpster-lid"></div>
              <div class="dumpster-body">🚪 BACK DOOR DUMPSTER</div>
            </div>
            <div class="dumpster-arrow">▲ FLICK UP ▲</div>
            <div class="trash-bag-wrap" id="trash-bag-wrap">
              <svg class="trash-bag-svg" viewBox="0 0 80 86" width="76" height="82" aria-hidden="true">
                <path d="M29 14 L22 6 L34 11 L40 4 L46 11 L58 6 L51 14 Z" fill="#1E293B"/>
                <rect x="27" y="13" width="26" height="7" rx="3.5" fill="#DC2626"/>
                <path d="M25 20 C12 28 8 52 14 70 C18 81 62 81 66 70 C72 52 68 28 55 20 Z" fill="#1E293B" stroke="#0F172A" stroke-width="2.5"/>
                <path d="M24 36 C21 48 22 60 27 68" stroke="rgba(255,255,255,0.22)" stroke-width="3.5" stroke-linecap="round" fill="none"/>
              </svg>
              <span class="trash-bag-lbl">SWIPE UP!</span>
            </div>
          </div>
        `;
        const dStage = stage.querySelector('#dumpster-stage');
        const bag = stage.querySelector('#trash-bag-wrap');
        const bin = stage.querySelector('#dumpster-bin');
        let startY = null;
        let tossed = false;

        const fireToss = () => {
          if (tossed || done) return;
          tossed = true;
          done = true;
          bag.classList.add('tossed');
          bin.classList.add('caught');
          setTimeout(() => {
            if (SFX && SFX.dumpsterThump) SFX.dumpsterThump(); else if (SFX) SFX.gridPlace();
          }, 180);
          setTimeout(() => onComplete({}), 380);
        };

        dStage.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          startY = e.clientY;
          try { dStage.setPointerCapture(e.pointerId); } catch (_) {}
        });
        dStage.addEventListener('pointermove', (e) => {
          if (startY === null || tossed) return;
          const dy = startY - e.clientY;
          if (dy > 6) {
            bag.style.transform = `translateY(${-Math.min(54, dy * 0.6)}px) scale(${Math.max(0.84, 1 - dy * 0.002)})`;
          }
          if (dy >= 42) {
            fireToss();
          }
        });
        dStage.addEventListener('pointerup', () => {
          if (!tossed) {
            bag.style.transform = '';
            startY = null;
          }
        });
        dStage.addEventListener('pointercancel', () => {
          if (!tossed) {
            bag.style.transform = '';
            startY = null;
          }
        });
      }
    }

    renderBeat();
    return () => { done = true; };
  }

  /* ---- CHORE 3: TABLES — QUICK-SORT BUS TUB + FORGOTTEN CASH TIP ---- */
  function mountTablesBus(container, SFX, onBack, onComplete) {
    const tipAmt = 4 + Math.floor(Math.random() * 5); // $4-$8
    const items = shuffleArray([
      { id: 'd1', icon: '🍽️', label: 'Plate', kind: 'dish' },
      { id: 'd2', icon: '🥤', label: 'Cup', kind: 'dish' },
      { id: 'd3', icon: '🥣', label: 'Bowl', kind: 'dish' },
      { id: 't1', icon: '🧻', label: 'Napkin', kind: 'trash' },
      { id: 't2', icon: '🥡', label: 'Wrapper', kind: 'trash' },
      { id: 'tip', icon: '💵', label: `+$${tipAmt} Tip!`, kind: 'tip', amount: tipAmt }
    ]);

    let tipsEarned = 0;
    let remaining = items.length;
    let selectedId = null;
    let done = false;

    container.innerHTML = `
      <div class="chore-mini-head">
        <button type="button" class="btn btn-outline btn-xs" id="chore-back-btn">← Back</button>
        <div class="chore-mini-title">🍽️ Clean Tables</div>
        <span class="chore-mini-count" id="bus-remain-pill">${remaining} left</span>
      </div>
      <div class="chore-mini-sub">Flick UP to Bus Tub, DOWN to Trash Bin, or tap 💵 to pocket tip!</div>
      <div class="bus-sort-stage" id="bus-sort-stage">
        <button type="button" class="bus-bin-zone top" id="bus-zone-dishes">
          📥 <strong>BUS TUB</strong> <span>(Dishes &amp; Cups ↑)</span>
        </button>
        <div class="bus-tabletop" id="bus-tabletop">
          ${items.map((it) => `
            <button type="button" class="bus-item-chip kind-${it.kind}" data-bus-id="${it.id}">
              <span class="bus-item-icon">${it.icon}</span>
              <span class="bus-item-lbl">${escHtml(it.label)}</span>
            </button>
          `).join('')}
        </div>
        <button type="button" class="bus-bin-zone bottom" id="bus-zone-trash">
          🗑️ <strong>TRASH BIN</strong> <span>(Napkins &amp; Wrappers ↓)</span>
        </button>
      </div>
      <div class="bus-feedback-line" id="bus-feedback-line">Tip: Swipe any item ↑/↓ or tap an item then tap a bin!</div>
    `;

    const backBtn = container.querySelector('#chore-back-btn');
    const remainPill = container.querySelector('#bus-remain-pill');
    const tabletop = container.querySelector('#bus-tabletop');
    const dishesBin = container.querySelector('#bus-zone-dishes');
    const trashBin = container.querySelector('#bus-zone-trash');
    const fb = container.querySelector('#bus-feedback-line');

    backBtn.addEventListener('click', () => {
      if (SFX) SFX.uiClick();
      onBack();
    });

    function clearItem(it, el) {
      el.classList.add('sorted');
      el.disabled = true;
      if (selectedId === it.id) selectedId = null;
      remaining--;
      remainPill.textContent = `${remaining} left`;
      if (remaining <= 0 && !done) {
        done = true;
        fb.textContent = tipsEarned > 0
          ? `✨ Tables spotless! Pocketed +$${tipsEarned} cash tip!`
          : '✨ Tables spotless!';
        onComplete({ tipsEarned });
      }
    }

    function attemptSort(itemId, targetBin) {
      if (done) return;
      const it = items.find((x) => x.id === itemId);
      const el = tabletop.querySelector(`[data-bus-id="${itemId}"]`);
      if (!it || !el || el.classList.contains('sorted')) return;

      if (it.kind === 'tip') {
        tipsEarned += it.amount;
        if (SFX) SFX.cash(2);
        fb.textContent = `💵 Found +$${it.amount} under a napkin! Pocketed!`;
        clearItem(it, el);
        return;
      }

      const correct = (it.kind === 'dish' && targetBin === 'dish') || (it.kind === 'trash' && targetBin === 'trash');
      if (correct) {
        const binEl = targetBin === 'dish' ? dishesBin : trashBin;
        binEl.classList.remove('pulse-hit');
        void binEl.offsetWidth;
        binEl.classList.add('pulse-hit');
        if (targetBin === 'dish') {
          if (SFX && SFX.busClatter) SFX.busClatter(); else if (SFX) SFX.pop(2);
        } else {
          if (SFX) SFX.pop(1);
        }
        fb.textContent = targetBin === 'dish' ? `📥 ${it.label} → Bus Tub!` : `🗑️ ${it.label} → Trash Bin!`;
        clearItem(it, el);
      } else {
        el.classList.remove('wobble-back');
        void el.offsetWidth;
        el.classList.add('wobble-back');
        if (SFX) SFX.gridConflict();
        fb.textContent = it.kind === 'dish'
          ? `Oops! ${it.label} goes UP into the Bus Tub!`
          : `Oops! ${it.label} goes DOWN into the Trash Bin!`;
      }
    }

    // Bind pointer flick (up/down) AND tap-to-select on each item
    tabletop.querySelectorAll('[data-bus-id]').forEach((el) => {
      const id = el.getAttribute('data-bus-id');
      const it = items.find((x) => x.id === id);
      let startY = null;
      let swiped = false;

      el.addEventListener('pointerdown', (e) => {
        if (done || el.classList.contains('sorted')) return;
        e.preventDefault();
        if (it.kind === 'tip') {
          attemptSort(id, 'tip');
          return;
        }
        startY = e.clientY;
        swiped = false;
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      });

      el.addEventListener('pointermove', (e) => {
        if (startY === null || swiped || done) return;
        const dy = startY - e.clientY;
        el.style.transform = `translateY(${Math.max(-34, Math.min(34, -dy * 0.65))}px)`;
        if (dy >= 28) {
          swiped = true;
          el.style.transform = '';
          attemptSort(id, 'dish');
        } else if (dy <= -28) {
          swiped = true;
          el.style.transform = '';
          attemptSort(id, 'trash');
        }
      });

      const endPtr = () => {
        el.style.transform = '';
        if (!swiped && startY !== null && it.kind !== 'tip' && !el.classList.contains('sorted')) {
          selectedId = (selectedId === id) ? null : id;
          tabletop.querySelectorAll('.bus-item-chip').forEach((c) => {
            c.classList.toggle('selected', c.getAttribute('data-bus-id') === selectedId);
          });
          if (selectedId && SFX) SFX.uiClick();
        }
        startY = null;
      };
      el.addEventListener('pointerup', endPtr);
      el.addEventListener('pointercancel', endPtr);
    });

    dishesBin.addEventListener('click', () => {
      if (selectedId) attemptSort(selectedId, 'dish');
    });
    trashBin.addEventListener('click', () => {
      if (selectedId) attemptSort(selectedId, 'trash');
    });

    return () => { done = true; };
  }

  /* ---- CHORE 4: BATHROOM — PLUNGER PUMP + FRESH ROLL ---- */
  function mountBathroomPlunge(container, SFX, onBack, onComplete) {
    const caption = pickRandom(BATHROOM_CAPTIONS);
    let phase = 1; // 1 = plunger (3 down-up strokes), 2 = snap fresh TP roll
    let pumps = 0;
    const neededPumps = 3;
    let sealedDown = false;
    let done = false;

    function renderPhase() {
      if (phase === 1) {
        const pct = Math.round((pumps / neededPumps) * 100);
        container.innerHTML = `
          <div class="chore-mini-head">
            <button type="button" class="btn btn-outline btn-xs" id="chore-back-btn">← Back</button>
            <div class="chore-mini-title">🚽 Clean Bathroom</div>
            <span class="chore-mini-count" id="plunge-pill">${pumps}/${neededPumps} Pumps</span>
          </div>
          <div class="bath-caption-box">“${escHtml(caption)}”</div>
          <div class="plunge-meter-track">
            <div class="plunge-meter-fill" id="plunge-meter-fill" style="width:${pct}%"></div>
          </div>
          <div class="plunge-stage" id="plunge-stage">
            <div class="plunge-cue" id="plunge-cue">⬇️ Drag Plunger DOWN to seal!</div>
            <div class="plunger-rig" id="plunger-rig">
              <div class="plunger-handle"></div>
              <div class="plunger-cup"></div>
            </div>
            <div class="toilet-bowl-rim">
              <div class="toilet-water" id="toilet-water"></div>
            </div>
          </div>
        `;

        container.querySelector('#chore-back-btn').addEventListener('click', () => {
          if (SFX) SFX.uiClick();
          onBack();
        });

        const stage = container.querySelector('#plunge-stage');
        const rig = container.querySelector('#plunger-rig');
        const cue = container.querySelector('#plunge-cue');
        const meter = container.querySelector('#plunge-meter-fill');
        const pill = container.querySelector('#plunge-pill');
        const water = container.querySelector('#toilet-water');

        let active = false;
        let anchorY = 0;
        let offsetY = 0;

        stage.addEventListener('pointerdown', (e) => {
          if (done) return;
          e.preventDefault();
          active = true;
          anchorY = e.clientY - offsetY;
          try { stage.setPointerCapture(e.pointerId); } catch (_) {}
        });

        stage.addEventListener('pointermove', (e) => {
          if (!active || done) return;
          e.preventDefault();
          offsetY = Math.max(-24, Math.min(48, e.clientY - anchorY));
          const squish = offsetY > 28 ? 0.78 : 1;
          rig.style.transform = `translateY(${offsetY}px) scaleY(${squish})`;

          if (!sealedDown && offsetY >= 32) {
            sealedDown = true;
            cue.textContent = '⬆️ NOW YANK UP SHARPLY!';
            cue.classList.add('yank');
            if (SFX && SFX.stirSwirl) SFX.stirSwirl();
          } else if (sealedDown && offsetY <= -4) {
            sealedDown = false;
            pumps++;
            if (SFX && SFX.plungerPop) SFX.plungerPop(); else if (SFX) SFX.pop(pumps + 2);
            pill.textContent = `${pumps}/${neededPumps} Pumps`;
            meter.style.width = `${Math.round((pumps / neededPumps) * 100)}%`;
            water.classList.remove('splash');
            void water.offsetWidth;
            water.classList.add('splash');

            if (pumps >= neededPumps) {
              active = false;
              cue.textContent = '💦 WHOOSH! Unclogged!';
              cue.classList.remove('yank');
              setTimeout(() => {
                if (!done) {
                  phase = 2;
                  renderPhase();
                }
              }, 340);
            } else {
              cue.textContent = '⬇️ Push DOWN again to seal!';
              cue.classList.remove('yank');
            }
          }
        });

        const release = () => {
          active = false;
          offsetY = 0;
          rig.style.transform = '';
        };
        stage.addEventListener('pointerup', release);
        stage.addEventListener('pointercancel', release);
      } else {
        container.innerHTML = `
          <div class="chore-mini-head">
            <button type="button" class="btn btn-outline btn-xs" id="chore-back-btn">← Back</button>
            <div class="chore-mini-title">🧻 Fresh Roll Finisher</div>
            <span class="chore-mini-count">Final Step</span>
          </div>
          <div class="chore-mini-sub">Tap the empty holder to snap in a fresh toilet paper roll!</div>
          <button type="button" class="tp-holder-stage" id="tp-snap-btn">
            <div class="tp-bar">
              <div class="tp-tube empty" id="tp-tube">EMPTY TUBE</div>
            </div>
            <div class="tp-fresh-prompt" id="tp-fresh-prompt">🧻 TAP TO SNAP IN FRESH ROLL!</div>
          </button>
        `;
        container.querySelector('#chore-back-btn').addEventListener('click', () => {
          if (SFX) SFX.uiClick();
          onBack();
        });
        const snapBtn = container.querySelector('#tp-snap-btn');
        const tube = container.querySelector('#tp-tube');
        const prompt = container.querySelector('#tp-fresh-prompt');
        snapBtn.addEventListener('click', () => {
          if (done) return;
          done = true;
          tube.classList.remove('empty');
          tube.classList.add('fresh');
          tube.textContent = '🧻 FRESH ROLL ✨';
          prompt.textContent = '✨ Sparkling Restroom Ready!';
          if (SFX && SFX.flushChime) SFX.flushChime(); else if (SFX) SFX.bell();
          onComplete({});
        });
      }
    }

    renderPhase();
    return () => { done = true; };
  }

  /* =====================================================================
     6. ENHANCED SHIFT RECEIPT P&L (SALES, SUPPLIES, PAYROLL, TABLE TIPS)
     ===================================================================== */
  function renderReceiptPnL(opts) {
    const { grossRevenue, supplySpend, payrollInfo, tableTips, spoilage, cuisineId, marketApi, closingSummary } = opts;
    const paidWage = payrollInfo ? payrollInfo.paidFromCash : 0;
    const totalWage = payrollInfo ? payrollInfo.totalWage : 0;
    const tipJarCovered = payrollInfo ? payrollInfo.tipJarCovered : 0;
    const extraTips = Math.max(0, Math.round(Number(tableTips) || 0));
    const netProfit = Math.round(grossRevenue + extraTips - supplySpend - paidWage);
    const netCls = netProfit >= 0 ? 'profit-pos' : 'profit-neg';
    const netSign = netProfit >= 0 ? `+$${netProfit}` : `-$${Math.abs(netProfit)}`;

    // Reuse market.js spoilage box cleanly without duplicating crate metadata
    let spoilHtml = '';
    if (marketApi && typeof marketApi.renderReceiptPnL === 'function') {
      const raw = marketApi.renderReceiptPnL(grossRevenue, supplySpend, spoilage, cuisineId);
      const idx = raw.indexOf('<div class="receipt-pantry-box');
      if (idx >= 0) spoilHtml = raw.slice(idx);
    }

    const payrollLine = totalWage > 0
      ? `
        <div class="receipt-line supply">
          <span>− Staff Payroll (${payrollInfo.onDutyList.length} on duty)</span>
          <strong>-$${paidWage}${tipJarCovered > 0 ? ' <small style="font-weight:700;color:#9A3412;">(+$' + tipJarCovered + ' tip jar)</small>' : ''}</strong>
        </div>
      `
      : '';

    const tipJarBanner = tipJarCovered > 0
      ? `<div class="receipt-tipjar-note">🫙 Cash ran short by $${tipJarCovered} for payroll — covered from tip jar (zero debt!).</div>`
      : '';

    const tableTipLine = extraTips > 0
      ? `<div class="receipt-line" style="color:#15803D;"><span>+ Table Tip Finds (Clean Tables)</span><strong>+$${extraTips}</strong></div>`
      : '';

    let closingBox = '';
    if (closingSummary) {
      if (closingSummary.spotlessOpen) {
        closingBox = `<div class="receipt-pantry-box clean">✨ <strong>Spotless Close:</strong> +20% tip on tomorrow's 1st ticket!</div>`;
      } else if (closingSummary.skippedIds && closingSummary.skippedIds.length > 0) {
        const n = closingSummary.skippedIds.length;
        closingBox = `<div class="receipt-pantry-box spoiled">🧹 <strong>Closing Catch-Up:</strong> Skipped ${n} chore${n > 1 ? 's' : ''} (−${n} order${n > 1 ? 's' : ''} tomorrow${closingSummary.dirtyBathroom ? ' · dirty restroom!' : ''}).</div>`;
      }
    }

    return `
      <div class="receipt-pnl-block">
        <div class="receipt-line"><span>Gross Food Sales + Tips</span><strong>+$${grossRevenue}</strong></div>
        <div class="receipt-line supply"><span>− Morning Supply Costs</span><strong>-$${supplySpend}</strong></div>
        ${payrollLine}
        ${tableTipLine}
        <div class="receipt-line total ${netCls}"><span>= NET PROFIT</span><span>${netSign}</span></div>
      </div>
      ${tipJarBanner}
      ${closingBox}
      ${spoilHtml}
    `;
  }

  window.OUB_CHORES = {
    STAFF_DEFS,
    STAFF_MAP,
    CHORE_DEFS,
    CHORE_MAP,
    createDefaultStaff,
    ensureSlotChores,
    isStaffHired,
    isStaffOnDuty,
    getHiredStaffCount,
    canBuyAnyStaff,
    getDailyPayroll,
    settleShiftPayroll,
    getBathroomRoast,
    computeEffectiveOrderCount,
    renderServiceBanners,
    renderStaffRoster,
    handleKitchenClick,
    getTableCountForTier,
    shouldUseTableRun,
    getWaiterTableNumber,
    mountTableRun,
    openClosingModal,
    renderReceiptPnL
  };
})();
