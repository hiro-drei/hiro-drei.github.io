document.addEventListener('DOMContentLoaded', async () => {
    // 1. Handle ?demo=true or require existing session
    const params = new URLSearchParams(window.location.search);
    if (params.get('demo') === 'true') {
        Api.loginDemo();
        window.history.replaceState({}, '', 'app.html');
    } else if (!Api.getToken()) {
        window.location.href = 'auth.html?mode=login';
        return;
    }

    Store.state.currentUser = Api.getUser();
    let activeTab = 'calc';

    // 2. Toast Notifications
    function showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `p-3 rounded-2xl shadow-floating text-xs font-semibold flex items-center gap-2 border pointer-events-auto transition-all duration-300 ${type === 'success'
                ? 'bg-white text-brand-blue border-blue-200'
                : 'bg-red-50 text-red-600 border-red-200'
            }`;
        const icon = type === 'success' ? 'fa-circle-check text-brand-yellow' : 'fa-circle-exclamation';
        toast.innerHTML = `<i class="fa-solid ${icon} text-base"></i><span>${message}</span>`;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    // Helper to support both camelCase frontend keys and C# Expense model keys
    function getExpenseId(item) {
        return String(item.id ?? item.expenseId ?? '');
    }

    function getExpenseDesc(item) {
        return item.description ?? item.note ?? '';
    }

    // 3. Mobile Sidebar Toggle
    function toggleMobileSidebar(forceState) {
        const sidebar = document.getElementById('app-sidebar');
        const backdrop = document.getElementById('sidebar-backdrop');
        const shouldOpen = forceState !== undefined ? forceState : sidebar.classList.contains('-translate-x-full');
        sidebar.classList.toggle('-translate-x-full', !shouldOpen);
        backdrop.classList.toggle('hidden', !shouldOpen);
    }

    // 4. Tab Switcher (calc | wallets | receipt | dashboard)
    function switchTab(tabName) {
        activeTab = tabName;
        toggleMobileSidebar(false);

        const pageTitle = document.getElementById('workspace-page-title');
        const stepPill = document.getElementById('step-pill');

        if (tabName === 'calc') {
            pageTitle.textContent = 'Financial Calculator';
            stepPill.textContent = 'Step 1 Calculator / 2 Receipt';
            stepPill.classList.remove('hidden');
        } else if (tabName === 'wallets') {
            pageTitle.textContent = 'Wallets & Accounts';
            stepPill.textContent = 'Multi-Currency · Auto PHP';
            stepPill.classList.remove('hidden');
        } else if (tabName === 'receipt') {
            pageTitle.textContent = 'Receipt Summary';
            stepPill.textContent = 'Step 2 Receipt Active';
            stepPill.classList.remove('hidden');
        } else {
            pageTitle.textContent = 'Financial Dashboard';
            stepPill.classList.add('hidden');
        }

        ['calc', 'wallets', 'receipt', 'dashboard'].forEach(t => {
            const btn = document.getElementById(`nav-${t}`);
            if (!btn) return;
            btn.className = t === tabName
                ? 'workspace-nav-btn w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all bg-brand-blue text-white shadow-sm'
                : 'workspace-nav-btn w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-brand-muted hover:bg-brand-tint hover:text-brand-blue';
        });

        document.querySelectorAll('.workspace-screen').forEach(scr => scr.classList.add('hidden'));
        document.getElementById(`screen-${tabName}`).classList.remove('hidden');
        renderAll();
    }

    // 5. Category Badges
    function getCategoryBadge(category) {
        const icons = {
            'Food': '<span class="inline-flex items-center gap-1 text-amber-700 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200"><i class="fa-solid fa-utensils"></i> Food</span>',
            'Transpo': '<span class="inline-flex items-center gap-1 text-blue-700 bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-200"><i class="fa-solid fa-bus"></i> Transpo</span>',
            'Mobile Load': '<span class="inline-flex items-center gap-1 text-purple-700 bg-purple-50 px-2 py-0.5 rounded-lg border border-purple-200"><i class="fa-solid fa-mobile-screen"></i> Load</span>',
            'Bills': '<span class="inline-flex items-center gap-1 text-red-700 bg-red-50 px-2 py-0.5 rounded-lg border border-red-200"><i class="fa-solid fa-file-invoice"></i> Bills</span>',
            'School/Work': '<span class="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200"><i class="fa-solid fa-graduation-cap"></i> School</span>',
            'Shopping': '<span class="inline-flex items-center gap-1 text-pink-700 bg-pink-50 px-2 py-0.5 rounded-lg border border-pink-200"><i class="fa-solid fa-bag-shopping"></i> Shopping</span>',
            'Custom': '<span class="inline-flex items-center gap-1 text-gray-700 bg-gray-50 px-2 py-0.5 rounded-lg border border-gray-200"><i class="fa-solid fa-tag"></i> Custom</span>'
        };
        return icons[category] || icons['Custom'];
    }

    // 6. Modal Controls
    const modal = document.getElementById('modal-expense');
    function openExpenseModal(editItem = null) {
        document.getElementById('form-expense').reset();
        if (editItem) {
            document.getElementById('modal-expense-title').textContent = 'Edit Expense Item';
            document.getElementById('expense-edit-id').value = getExpenseId(editItem);
            document.getElementById('expense-category').value = editItem.category;
            document.getElementById('expense-desc').value = getExpenseDesc(editItem);
            document.getElementById('expense-amount').value = editItem.amount;
        } else {
            document.getElementById('modal-expense-title').textContent = 'Add Expense Item';
            document.getElementById('expense-edit-id').value = '';
        }
        modal.classList.remove('hidden');
    }

    function closeExpenseModal() {
        modal.classList.add('hidden');
    }

    const receiptPreviewModal = document.getElementById('modal-receipt-preview');
    function openReceiptPreviewModal(rec) {
        const snapItems = rec.expensesSnapshot || rec.items || rec.expenses || [];
        const recTotal = Number(rec.totalExpenses) || 0;
        const recNet = Number(rec.savingsAfter) || 0;
        const recStarting = rec.startingSavings !== undefined
            ? Number(rec.startingSavings)
            : recNet + recTotal;

        document.getElementById('modal-receipt-no').textContent = `#${rec.id}`;
        document.getElementById('modal-receipt-date').textContent = rec.date;
        document.getElementById('modal-receipt-user').textContent = rec.userName || (Store.state.currentUser?.name || 'User');

        const itemsBody = document.getElementById('modal-receipt-items');
        itemsBody.innerHTML = snapItems.length === 0
            ? `<tr><td colspan="3" class="p-4 text-center text-brand-muted">Archived receipt total: ${Store.formatPHP(recTotal)}</td></tr>`
            : snapItems.map(item => `
                <tr>
                    <td class="p-3 font-semibold">${item.category}</td>
                    <td class="p-3 text-brand-muted">${getExpenseDesc(item)}</td>
                    <td class="p-3 text-right font-bold text-brand-dark">${Store.formatPHP(item.amount)}</td>
                </tr>
            `).join('');

        document.getElementById('modal-receipt-expenses').textContent = Store.formatPHP(recTotal);
        document.getElementById('modal-receipt-starting').textContent = Store.formatPHP(Math.max(0, recStarting));
        document.getElementById('modal-receipt-net').textContent = Store.formatPHP(Math.max(0, recNet));

        receiptPreviewModal.classList.remove('hidden');
    }

    function closeReceiptPreviewModal() {
        receiptPreviewModal.classList.add('hidden');
    }

    // Wallet Providers & Scrollable Picker Modal
    const WALLET_PROVIDERS = [
        { type: 'GCash', subtitle: 'Mobile E-Wallet (Philippines)', badge: 'G', color: 'bg-blue-600 text-white' },
        { type: 'PayMaya / Maya', subtitle: 'Digital Bank & E-Wallet', badge: 'M', color: 'bg-emerald-600 text-white' },
        { type: 'MariBank', subtitle: 'Digital Savings & Banking', badge: 'MB', color: 'bg-orange-500 text-white' },
        { type: 'PayPal', subtitle: 'Global Online Wallet', badge: 'PP', color: 'bg-indigo-600 text-white' },
        { type: 'GoTyme Bank', subtitle: 'Digital Retail Bank', badge: 'GT', color: 'bg-cyan-600 text-white' },
        { type: 'SeaBank', subtitle: 'Shopee Digital Bank', badge: 'SB', color: 'bg-amber-600 text-white' },
        { type: 'BDO', subtitle: 'Banco de Oro Account', badge: 'BDO', color: 'bg-blue-800 text-white' },
        { type: 'BPI', subtitle: 'Bank of the Philippine Islands', badge: 'BPI', color: 'bg-red-700 text-white' },
        { type: 'UnionBank', subtitle: 'UnionBank Online', badge: 'UB', color: 'bg-orange-600 text-white' },
        { type: 'Card / Debit Card', subtitle: 'Physical or Virtual Bank Card', badge: '<i class="fa-solid fa-credit-card"></i>', color: 'bg-slate-800 text-white' },
        { type: 'Custom Wallet', subtitle: 'Enter your own wallet or vault name', badge: '<i class="fa-solid fa-pen"></i>', color: 'bg-brand-tint text-brand-blue border border-blue-200' }
    ];

    function getProviderMeta(typeName) {
        return WALLET_PROVIDERS.find(p => p.type.toLowerCase() === (typeName || '').toLowerCase()) || {
            type: typeName || 'Custom Wallet',
            subtitle: 'Custom Account',
            badge: (typeName || 'W').substring(0, 2).toUpperCase(),
            color: 'bg-brand-blue text-white'
        };
    }

    function setSelectedWalletType(typeName, customLabel = '') {
        const isCustom = typeName === 'Custom Wallet' || !WALLET_PROVIDERS.some(p => p.type === typeName);
        const provider = isCustom ? getProviderMeta('Custom Wallet') : getProviderMeta(typeName);

        document.getElementById('wallet-type-value').value = isCustom ? 'Custom Wallet' : provider.type;
        const badgeEl = document.getElementById('selected-wallet-type-badge');
        badgeEl.className = `w-5 h-5 rounded-md text-[10px] font-extrabold flex items-center justify-center ${provider.color}`;
        badgeEl.innerHTML = provider.badge;

        document.getElementById('selected-wallet-type-label').textContent = isCustom
            ? (customLabel || 'Custom Wallet')
            : provider.type;

        const customWrap = document.getElementById('custom-wallet-type-wrap');
        const customInput = document.getElementById('wallet-custom-type');
        if (isCustom) {
            customWrap.classList.remove('hidden');
            if (customLabel && customLabel !== 'Custom Wallet') customInput.value = customLabel;
        } else {
            customWrap.classList.add('hidden');
            customInput.value = '';
        }
    }

    function updateWalletPhpPreview() {
        const currency = document.getElementById('wallet-currency')?.value || 'PHP';
        const amount = parseFloat(document.getElementById('wallet-funds')?.value) || 0;
        const converted = Store.toPHP(amount, currency);
        const previewEl = document.getElementById('wallet-php-preview');
        if (previewEl) previewEl.textContent = Store.formatPHP(converted);
    }

    function resetWalletForm() {
        document.getElementById('form-wallet').reset();
        document.getElementById('wallet-edit-id').value = '';
        document.getElementById('wallet-form-title').textContent = 'Add Wallet Account';
        document.getElementById('save-wallet-btn-label').textContent = 'Save Wallet';
        document.getElementById('cancel-wallet-edit-btn').classList.add('hidden');
        setSelectedWalletType('GCash');
        updateWalletPhpPreview();
    }

    const walletPickerModal = document.getElementById('modal-wallet-picker');
    function openWalletPickerModal() {
        const currentVal = document.getElementById('wallet-type-value').value;
        const listEl = document.getElementById('wallet-picker-list');
        listEl.innerHTML = WALLET_PROVIDERS.map(p => {
            const active = p.type === currentVal;
            return `
                <button type="button" data-pick-wallet="${p.type}" class="w-full p-3 rounded-2xl border ${active ? 'border-brand-blue bg-brand-tint/70' : 'border-brand-border hover:bg-gray-50'} flex items-center justify-between text-left transition-all">
                    <div class="flex items-center gap-3">
                        <span class="w-9 h-9 rounded-xl text-xs font-extrabold flex items-center justify-center shadow-sm ${p.color}">${p.badge}</span>
                        <div>
                            <div class="text-xs font-bold text-brand-dark">${p.type}</div>
                            <div class="text-[10px] text-brand-muted">${p.subtitle}</div>
                        </div>
                    </div>
                    <i class="fa-solid ${active ? 'fa-circle-check text-brand-blue' : 'fa-chevron-right text-gray-300'} text-xs"></i>
                </button>
            `;
        }).join('');
        walletPickerModal.classList.remove('hidden');
    }

    function closeWalletPickerModal() {
        walletPickerModal.classList.add('hidden');
    }

    async function rasterizeSvgImg(imgEl) {
        if (!imgEl || !imgEl.src || !imgEl.src.endsWith('.svg')) return null;
        return new Promise((resolve) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
                const c = document.createElement('canvas');
                c.width = 160;
                c.height = 160;
                const ctx = c.getContext('2d');
                ctx.drawImage(img, 0, 0, 160, 160);
                resolve(c.toDataURL('image/png'));
            };
            img.onerror = () => resolve(null);
            img.src = imgEl.src;
        });
    }

    async function exportReceipt(elementId, refText, format) {
        const target = document.getElementById(elementId);
        if (!target || typeof html2canvas === 'undefined') {
            showToast('Export library not loaded yet. Please refresh.', 'error');
            return;
        }

        const cleanRef = (refText || 'RECEIPT').replace(/[^a-zA-Z0-9-_]/g, '');
        const filename = `BudgetPH-${cleanRef}.${format}`;

        const scrollWrap = target.querySelector('.max-h-56');
        if (scrollWrap) scrollWrap.classList.remove('max-h-56', 'overflow-y-auto');

        const svgLogo = target.querySelector('img[src$=".svg"]');
        const logoPngUrl = await rasterizeSvgImg(svgLogo);

        try {
            showToast(`Generating ${format.toUpperCase()}...`);
            const canvas = await html2canvas(target, {
                scale: 2,
                backgroundColor: null,
                useCORS: true,
                ignoreElements: (el) => el.classList && el.classList.contains('no-print'),
                onclone: (clonedDoc) => {
                    const clonedCard = clonedDoc.getElementById(elementId);
                    if (clonedCard) {
                        clonedCard.style.boxShadow = 'none';
                        clonedCard.style.borderRadius = '24px';
                        clonedCard.style.overflow = 'hidden';
                        clonedCard.style.backgroundColor = '#FFFFFF';
                        const clonedLogo = clonedCard.querySelector('img[src$=".svg"]');
                        if (clonedLogo && logoPngUrl) clonedLogo.src = logoPngUrl;
                    }
                }
            });

            if (format === 'png') {
                const link = document.createElement('a');
                link.download = filename;
                link.href = canvas.toDataURL('image/png');
                link.click();
                showToast(`Downloaded ${filename}`);
            } else if (format === 'pdf') {
                const { jsPDF } = window.jspdf;
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF({
                    orientation: 'portrait',
                    unit: 'pt',
                    format: 'a4'
                });

                const pageW = pdf.internal.pageSize.getWidth();
                const pageH = pdf.internal.pageSize.getHeight();
                const margin = 36;
                const maxW = pageW - margin * 2;
                const maxH = pageH - margin * 2;

                let renderW = maxW;
                let renderH = (canvas.height * renderW) / canvas.width;
                if (renderH > maxH) {
                    renderH = maxH;
                    renderW = (canvas.width * renderH) / canvas.height;
                }

                const x = (pageW - renderW) / 2;
                pdf.addImage(imgData, 'PNG', x, margin, renderW, renderH);
                pdf.save(filename);
                showToast(`Downloaded ${filename}`);
            }
        } catch (err) {
            console.error('Receipt export failed:', err);
            showToast('Failed to export receipt', 'error');
        } finally {
            if (scrollWrap) scrollWrap.classList.add('max-h-56', 'overflow-y-auto');
        }
    }

    // 7. Weekly Expense Rate SVG Chart Renderer (Mon–Sun)
    function renderWeeklyChart(totalExpensesToday) {
        const gridEl = document.getElementById('weekly-chart-grid');
        const areaEl = document.getElementById('weekly-chart-area');
        const lineEl = document.getElementById('weekly-chart-line');
        const pointsEl = document.getElementById('weekly-chart-points');
        const subtitleEl = document.getElementById('weekly-chart-subtitle');
        const pillEl = document.getElementById('weekly-chart-pill');
        if (!gridEl || !areaEl || !lineEl || !pointsEl) return;

        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const totalsByDay = [0, 0, 0, 0, 0, 0, 0];

        Store.state.receiptHistory.forEach(rec => {
            const parsed = new Date(rec.date);
            const jsDay = isNaN(parsed.getTime()) ? new Date().getDay() : parsed.getDay();
            const monSunIdx = jsDay === 0 ? 6 : jsDay - 1;
            totalsByDay[monSunIdx] += Number(rec.totalExpenses) || 0;
        });

        const todayJs = new Date().getDay();
        const todayIdx = todayJs === 0 ? 6 : todayJs - 1;
        totalsByDay[todayIdx] += Number(totalExpensesToday) || 0;

        const hasData = totalsByDay.some(v => v > 0);
        if (subtitleEl) {
            subtitleEl.textContent = hasData ? 'Daily spending · Mon–Sun' : 'No expenses recorded yet · Mon–Sun';
        }
        if (pillEl) {
            pillEl.textContent = hasData ? 'Mon–Sun · active week' : 'Mon–Sun · ₱0 baseline';
        }

        const rawMax = Math.max(...totalsByDay, 400);
        const step = Math.ceil(rawMax / 4 / 50) * 50;
        const maxVal = step * 4;

        const padLeft = 52;
        const padRight = 18;
        const padTop = 16;
        const padBottom = 32;
        const width = 560;
        const height = 210;
        const plotW = width - padLeft - padRight;
        const plotH = height - padTop - padBottom;
        const baselineY = padTop + plotH;

        let gridHtml = `<rect x="${padLeft}" y="${padTop}" width="${plotW}" height="${plotH}" fill="#FAFBFD" stroke="#DCE3F0" stroke-width="1" />`;

        for (let i = 0; i <= 4; i++) {
            const val = step * i;
            const y = baselineY - (plotH * (val / maxVal));
            gridHtml += `<line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${width - padRight}" y2="${y.toFixed(1)}" stroke="${i === 0 ? '#CBD5E1' : '#E6ECF5'}" stroke-width="1" stroke-dasharray="${i === 0 ? 'none' : '3 3'}" />`;
            gridHtml += `<text x="${padLeft - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="#657085" font-size="10" font-weight="600">₱${val}</text>`;
        }

        const coords = totalsByDay.map((v, idx) => {
            const x = padLeft + (plotW * idx) / (days.length - 1);
            const clamped = Math.max(0, Math.min(v, maxVal));
            const y = baselineY - (plotH * (clamped / maxVal));
            gridHtml += `<line x1="${x.toFixed(1)}" y1="${padTop}" x2="${x.toFixed(1)}" y2="${baselineY}" stroke="#E6ECF5" stroke-width="1" stroke-dasharray="3 3" />`;
            return { x, y, val: v, label: days[idx] };
        });

        gridEl.innerHTML = gridHtml;

        const linePath = coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
        const areaPath = hasData
            ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${baselineY} L ${coords[0].x.toFixed(1)} ${baselineY} Z`
            : '';

        lineEl.setAttribute('d', linePath);
        areaEl.setAttribute('d', areaPath);

        pointsEl.innerHTML = coords.map((p, idx) => {
            const isToday = idx === todayIdx;
            const labelHtml = `<text x="${p.x.toFixed(1)}" y="${height - 10}" text-anchor="middle" fill="${isToday ? '#0038A8' : '#657085'}" font-size="10" font-weight="${isToday ? '700' : '500'}">${p.label}</text>`;
            const dotHtml = `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isToday ? '4' : '2.5'}" fill="#FFFFFF" stroke="#0038A8" stroke-width="${isToday ? '2.5' : '1.75'}" />`;
            return labelHtml + dotHtml;
        }).join('');
    }

    // 8. Render UI
    function renderAll() {
        const user = Store.state.currentUser;
        if (user) {
            document.getElementById('user-display-name').textContent = `Hello, ${user.name}`;
            const initials = user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
            document.getElementById('user-avatar-initials').textContent = initials || 'JD';
            document.getElementById('receipt-user-name').textContent = user.name;
        }

        const totalExpenses = Store.getTotalExpenses();
        const walletsPHP = Store.getTotalWalletsPHP();
        const combinedSavings = Store.getTotalCombinedSavings();
        document.getElementById('calc-total-expenses').textContent = Store.formatPHP(totalExpenses);
        document.getElementById('calc-current-savings').textContent = Store.formatPHP(combinedSavings);

        // Expense Table
        const itemsList = document.getElementById('expense-items-list');
        const emptyState = document.getElementById('empty-expense-state');

        if (Store.state.expenses.length === 0) {
            itemsList.innerHTML = '';
            emptyState.classList.remove('hidden');
        } else {
            emptyState.classList.add('hidden');
            itemsList.innerHTML = Store.state.expenses.map(item => `
                <tr class="hover:bg-gray-50/60 transition-colors">
                    <td class="py-3 pr-2">${getCategoryBadge(item.category)}</td>
                    <td class="py-3 px-2 font-medium text-brand-dark">${getExpenseDesc(item)}</td>
                    <td class="py-3 px-2 text-right font-bold text-brand-blue">${Store.formatPHP(item.amount)}</td>
                    <td class="py-3 pl-2 text-center">
                        <div class="flex items-center justify-center gap-1">
                            <button type="button" data-action="edit" data-id="${getExpenseId(item)}" class="text-brand-muted hover:text-brand-blue p-1 rounded">
                                <i class="fa-regular fa-pen-to-square"></i>
                            </button>
                            <button type="button" data-action="delete" data-id="${getExpenseId(item)}" class="text-brand-muted hover:text-red-600 p-1 rounded">
                                <i class="fa-regular fa-trash-can"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `).join('');
        }

        // Receipt Screen
        const receiptNoEl = document.getElementById('receipt-no');
        if (receiptNoEl) receiptNoEl.textContent = '#ACTIVE-TODAY';
        document.getElementById('receipt-date').textContent = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        const receiptBody = document.getElementById('receipt-items-body');
        receiptBody.innerHTML = Store.state.expenses.length === 0
            ? `<tr><td colspan="3" class="p-4 text-center text-brand-muted">No items in active session.</td></tr>`
            : Store.state.expenses.map(item => `
                <tr>
                    <td class="p-3 font-semibold">${item.category}</td>
                    <td class="p-3 text-brand-muted">${getExpenseDesc(item)}</td>
                    <td class="p-3 text-right font-bold text-brand-dark">${Store.formatPHP(item.amount)}</td>
                </tr>
            `).join('');

        const startingReserve = combinedSavings - (Store.state.depositsToday || 0);
        document.getElementById('receipt-summary-expenses').textContent = Store.formatPHP(totalExpenses);
        document.getElementById('receipt-summary-savings').textContent = Store.formatPHP(Math.max(0, startingReserve));
        document.getElementById('receipt-summary-added').textContent = `+${Store.formatPHP(Store.state.depositsToday || 0)}`;
        document.getElementById('receipt-summary-net').textContent = Store.formatPHP(Math.max(0, combinedSavings - totalExpenses));

        // Dashboard Screen
        document.getElementById('dash-savings-val').textContent = Store.formatPHP(combinedSavings);
        document.getElementById('dash-today-exp-val').textContent = Store.formatPHP(totalExpenses);
        const historyTotal = Store.state.receiptHistory.reduce((s, r) => s + (Number(r.totalExpenses) || 0), 0);
        document.getElementById('dash-lifetime-exp-val').textContent = Store.formatPHP(historyTotal + totalExpenses);
        document.getElementById('dash-receipts-count').textContent = Store.state.receiptHistory.length;

        renderWeeklyChart(totalExpenses);

        // Category Bars
        const barsContainer = document.getElementById('category-bars-container');
        if (totalExpenses === 0) {
            barsContainer.innerHTML = `<p class="text-xs text-brand-muted py-4 text-center">No active expenses to categorize.</p>`;
        } else {
            const catTotals = {};
            Store.state.expenses.forEach(e => { catTotals[e.category] = (catTotals[e.category] || 0) + Number(e.amount); });
            barsContainer.innerHTML = Object.entries(catTotals).map(([cat, amt]) => {
                const pct = Math.round((amt / totalExpenses) * 100);
                return `
                    <div class="space-y-1">
                        <div class="flex justify-between text-xs">
                            <span class="font-semibold text-brand-dark">${cat}</span>
                            <span class="font-bold text-brand-blue">${Store.formatPHP(amt)} (${pct}%)</span>
                        </div>
                        <div class="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div class="h-full bg-brand-blue rounded-full transition-all duration-500" style="width: ${pct}%"></div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // History Table (clickable rows to inspect archived receipt)
        const historyBody = document.getElementById('history-receipts-body');
        const emptyHistory = document.getElementById('empty-history-state');
        if (Store.state.receiptHistory.length === 0) {
            historyBody.innerHTML = '';
            emptyHistory.classList.remove('hidden');
        } else {
            emptyHistory.classList.add('hidden');
            historyBody.innerHTML = Store.state.receiptHistory.map((rec, idx) => `
                <tr data-history-idx="${idx}" title="Click to view receipt" class="hover:bg-brand-tint/60 cursor-pointer transition-colors group">
                    <td class="p-3 font-bold text-brand-blue group-hover:underline flex items-center gap-1.5">
                        <i class="fa-solid fa-receipt text-[11px] opacity-70"></i>
                        <span>${rec.id}</span>
                    </td>
                    <td class="p-3 text-brand-muted">${rec.date}</td>
                    <td class="p-3 font-medium">${rec.userName}</td>
                    <td class="p-3 text-right font-bold text-red-600">${Store.formatPHP(rec.totalExpenses)}</td>
                    <td class="p-3 text-right font-bold text-brand-dark">${Store.formatPHP(rec.savingsAfter)}</td>
                </tr>
            `).join('');
        }

        // Wallets Screen (always renders regardless of receiptHistory count)
        document.getElementById('wallets-combined-total').textContent = Store.formatPHP(combinedSavings);
        document.getElementById('wallets-base-reserve').textContent = Store.formatPHP(Store.state.currentSavings);
        document.getElementById('wallets-only-total').textContent = Store.formatPHP(walletsPHP);
        document.getElementById('wallets-count-badge').textContent = Store.state.wallets.length;

        const walletsGrid = document.getElementById('wallets-grid');
        const emptyWallets = document.getElementById('empty-wallets-state');
        if (Store.state.wallets.length === 0) {
            walletsGrid.innerHTML = '';
            emptyWallets.classList.remove('hidden');
        } else {
            emptyWallets.classList.add('hidden');
            walletsGrid.innerHTML = Store.state.wallets.map(w => {
                const meta = getProviderMeta(w.walletType);
                const phpVal = Store.toPHP(w.amount, w.currency);
                const isForeign = (w.currency || 'PHP') !== 'PHP';
                return `
                    <div class="rounded-2xl border border-brand-border bg-brand-bg/50 p-4 flex flex-col justify-between gap-3 hover:border-brand-blue/40 transition-all">
                        <div class="flex items-start justify-between gap-2">
                            <div class="flex items-center gap-2.5">
                                <span class="w-9 h-9 rounded-xl text-xs font-extrabold flex items-center justify-center shadow-sm ${meta.color}">${meta.badge}</span>
                                <div>
                                    <div class="text-xs font-bold text-brand-dark">${w.name}</div>
                                    <div class="text-[10px] font-semibold text-brand-muted">${w.walletType} · ${w.currency || 'PHP'}</div>
                                </div>
                            </div>
                            <div class="flex items-center gap-1">
                                <button type="button" data-wallet-action="edit" data-wallet-id="${w.id}" title="Edit wallet" class="text-brand-muted hover:text-brand-blue p-1 rounded">
                                    <i class="fa-regular fa-pen-to-square text-xs"></i>
                                </button>
                                <button type="button" data-wallet-action="delete" data-wallet-id="${w.id}" title="Remove wallet" class="text-brand-muted hover:text-red-600 p-1 rounded">
                                    <i class="fa-regular fa-trash-can text-xs"></i>
                                </button>
                            </div>
                        </div>

                        <div class="pt-2 border-t border-brand-border/70 flex items-end justify-between">
                            <div>
                                <span class="text-[10px] uppercase font-bold text-brand-muted block">PHP Value</span>
                                <span class="text-base font-extrabold text-brand-blue">${Store.formatPHP(phpVal)}</span>
                            </div>
                            ${isForeign ? `<span class="text-[11px] font-semibold text-brand-dark bg-white px-2 py-0.5 rounded-lg border border-brand-border">${Store.formatCurrency(w.amount, w.currency)}</span>` : ''}
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    // 9. Event Listeners
    document.querySelectorAll('.workspace-nav-btn').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.getElementById('history-receipts-body').addEventListener('click', (e) => {
        const row = e.target.closest('tr[data-history-idx]');
        if (!row) return;
        const rec = Store.state.receiptHistory[Number(row.dataset.historyIdx)];
        if (rec) openReceiptPreviewModal(rec);
    });

    document.getElementById('close-receipt-modal-x').addEventListener('click', closeReceiptPreviewModal);
    document.getElementById('close-receipt-modal-btn').addEventListener('click', closeReceiptPreviewModal);
    receiptPreviewModal.addEventListener('click', (e) => {
        if (e.target === receiptPreviewModal) closeReceiptPreviewModal();
    });

    // Export Dropdown Toggle & PNG/PDF Selection
    document.addEventListener('click', (e) => {
        const toggleBtn = e.target.closest('[data-export-toggle]');
        if (toggleBtn) {
            const wrapper = toggleBtn.closest('[data-export-dropdown]');
            const menu = wrapper?.querySelector('[data-export-menu]');
            document.querySelectorAll('[data-export-menu]').forEach(m => {
                if (m !== menu) m.classList.add('hidden');
            });
            if (menu) menu.classList.toggle('hidden');
            return;
        }

        const actionBtn = e.target.closest('[data-export-format]');
        if (actionBtn) {
            const targetId = actionBtn.dataset.exportTarget;
            const refElId = actionBtn.dataset.exportRef;
            const format = actionBtn.dataset.exportFormat;
            const ref = document.getElementById(refElId)?.textContent;
            document.querySelectorAll('[data-export-menu]').forEach(m => m.classList.add('hidden'));
            exportReceipt(targetId, ref, format);
            return;
        }

        if (!e.target.closest('[data-export-dropdown]')) {
            document.querySelectorAll('[data-export-menu]').forEach(m => m.classList.add('hidden'));
        }
    });

    document.getElementById('mobile-menu-btn').addEventListener('click', () => toggleMobileSidebar());
    document.getElementById('sidebar-backdrop').addEventListener('click', () => toggleMobileSidebar(false));
    document.getElementById('logout-btn').addEventListener('click', () => Api.logout());

    document.getElementById('open-add-expense-btn').addEventListener('click', () => openExpenseModal());
    document.getElementById('close-expense-modal-x').addEventListener('click', closeExpenseModal);
    document.getElementById('cancel-expense-modal-btn').addEventListener('click', closeExpenseModal);

    // Edit & Delete delegation on expense table
    document.getElementById('expense-items-list').addEventListener('click', async (e) => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;
        const id = btn.dataset.id;
        if (btn.dataset.action === 'edit') {
            const item = Store.state.expenses.find(x => getExpenseId(x) === id);
            if (item) openExpenseModal(item);
        } else if (btn.dataset.action === 'delete') {
            try {
                await Api.deleteExpense(id);
                await Store.sync();
                showToast('Expense item removed');
                renderAll();
            } catch (err) {
                showToast(err.message || 'Failed to delete expense', 'error');
            }
        }
    });

    document.getElementById('form-expense').addEventListener('submit', async (e) => {
        e.preventDefault();
        const editId = document.getElementById('expense-edit-id').value;
        const category = document.getElementById('expense-category').value;
        const desc = document.getElementById('expense-desc').value.trim();
        const amount = document.getElementById('expense-amount').value;

        try {
            if (editId) {
                await Api.updateExpense(editId, category, desc, amount);
                showToast('Expense updated');
            } else {
                await Api.addExpense(category, desc, amount);
                showToast("Item added to today's expenses");
            }
            closeExpenseModal();
            await Store.sync();
            renderAll();
        } catch (err) {
            showToast(err.message || 'Failed to save expense', 'error');
        }
    });

    document.getElementById('add-savings-btn').addEventListener('click', async () => {
        const input = document.getElementById('input-add-savings');
        const val = parseFloat(input.value);
        if (!val || val <= 0) {
            showToast('Please enter a valid deposit amount', 'error');
            return;
        }
        try {
            await Api.addSavings(val);
            input.value = '';
            await Store.sync();
            showToast(`Added ${Store.formatPHP(val)} to savings!`);
            renderAll();
        } catch (err) {
            showToast(err.message || 'Failed to add savings', 'error');
        }
    });

    document.getElementById('reduce-savings-btn').addEventListener('click', async () => {
        const input = document.getElementById('input-add-savings');
        const val = parseFloat(input.value);
        if (!val || val <= 0) {
            showToast('Please enter a valid amount to deduct', 'error');
            return;
        }
        if (val > Store.state.currentSavings) {
            showToast('Amount exceeds current savings reserve', 'error');
            return;
        }
        try {
            await Api.reduceSavings(val);
            input.value = '';
            await Store.sync();
            showToast(`Reduced savings by ${Store.formatPHP(val)}`);
            renderAll();
        } catch (err) {
            showToast(err.message || 'Failed to reduce savings', 'error');
        }
    });

    document.getElementById('confirm-save-record-btn').addEventListener('click', async () => {
        if (Store.state.expenses.length === 0) {
            showToast('No expenses to record for today.', 'error');
            return;
        }
        try {
            const { record } = await Api.confirmReceipt(Store.state.currentUser?.name || 'User');
            await Store.sync();
            showToast(`Receipt #${record.id} saved to history!`);
            switchTab('dashboard');
        } catch (err) {
            showToast(err.message || 'Failed to confirm receipt', 'error');
        }
    });

    document.getElementById('reset-sample-btn').addEventListener('click', async () => {
        await Api.resetSampleData();
        await Store.sync();
        showToast('Reset to sample state');
        renderAll();
    });

    // Wallets & Scrollable Wallet Picker Listeners
    document.getElementById('open-wallet-picker-btn').addEventListener('click', openWalletPickerModal);
    document.getElementById('close-wallet-picker-x').addEventListener('click', closeWalletPickerModal);
    document.getElementById('close-wallet-picker-btn').addEventListener('click', closeWalletPickerModal);
    walletPickerModal.addEventListener('click', (e) => {
        if (e.target === walletPickerModal) closeWalletPickerModal();
    });

    document.getElementById('wallet-picker-list').addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-pick-wallet]');
        if (!btn) return;
        setSelectedWalletType(btn.dataset.pickWallet);
        closeWalletPickerModal();
    });

    document.getElementById('wallet-currency').addEventListener('change', updateWalletPhpPreview);
    document.getElementById('wallet-funds').addEventListener('input', updateWalletPhpPreview);
    document.getElementById('cancel-wallet-edit-btn').addEventListener('click', resetWalletForm);

    document.getElementById('form-wallet').addEventListener('submit', async (e) => {
        e.preventDefault();
        const editId = document.getElementById('wallet-edit-id').value;
        const name = document.getElementById('wallet-name').value.trim();
        const rawType = document.getElementById('wallet-type-value').value;
        const customType = document.getElementById('wallet-custom-type').value.trim();
        const walletType = rawType === 'Custom Wallet' ? (customType || 'Custom Wallet') : rawType;
        const currency = document.getElementById('wallet-currency').value;
        const amount = parseFloat(document.getElementById('wallet-funds').value);

        if (!name || isNaN(amount) || amount < 0) {
            showToast('Please enter a wallet name and valid funds', 'error');
            return;
        }

        try {
            if (editId) {
                await Api.updateWallet(editId, name, walletType, currency, amount);
                showToast('Wallet updated!');
            } else {
                await Api.addWallet(name, walletType, currency, amount);
                showToast(`Added ${name} (${walletType})`);
            }
            resetWalletForm();
            await Store.sync();
            renderAll();
        } catch (err) {
            showToast(err.message || 'Failed to save wallet', 'error');
        }
    });

    document.getElementById('wallets-grid').addEventListener('click', async (e) => {
        const btn = e.target.closest('button[data-wallet-action]');
        if (!btn) return;
        const id = String(btn.dataset.walletId);
        if (btn.dataset.walletAction === 'edit') {
            const w = Store.state.wallets.find(x => String(x.id) === id);
            if (!w) return;
            document.getElementById('wallet-edit-id').value = w.id;
            document.getElementById('wallet-name').value = w.name;
            document.getElementById('wallet-currency').value = w.currency || 'PHP';
            document.getElementById('wallet-funds').value = w.amount;
            setSelectedWalletType(w.walletType, w.walletType);
            updateWalletPhpPreview();
            document.getElementById('wallet-form-title').textContent = 'Edit Wallet Account';
            document.getElementById('save-wallet-btn-label').textContent = 'Update Wallet';
            document.getElementById('cancel-wallet-edit-btn').classList.remove('hidden');
            document.getElementById('wallet-name').focus();
        } else if (btn.dataset.walletAction === 'delete') {
            try {
                await Api.deleteWallet(id);
                await Store.sync();
                showToast('Wallet removed');
                renderAll();
            } catch (err) {
                showToast(err.message || 'Failed to remove wallet', 'error');
            }
        }
    });

    // Initial boot
    try {
        await Store.sync();
    } catch (err) {
        showToast(err.message || 'Failed to sync workspace', 'error');
    }
    switchTab('calc');
});