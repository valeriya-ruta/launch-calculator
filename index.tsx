// --- State Management ---
let state = {
    producerSplit: 50,
    currency: 'USD',
    scenarios: [
        {
            id: 'sc-' + Date.now(),
            name: 'Оптимістичний',
            leads: 1000,
            buyRate: 3.5,
            avgPrice: 150,
            expenses: [
                { id: 'ex-1', name: 'Реклама Meta', amount: 800 },
                { id: 'ex-2', name: 'Сервіси', amount: 100 }
            ]
        }
    ],
    snapshots: []
};

const currencySymbols: Record<string, string> = {
    USD: '$',
    EUR: '€',
    UAH: '₴'
};

// --- Initialization ---
function init() {
    // Load from local storage if exists
    const saved = localStorage.getItem('launch_calc_state');
    if (saved) {
        const parsed = JSON.parse(saved);
        state.snapshots = parsed.snapshots || [];
        // Optionally load last active state or use default
    }
    
    setupCalculator();
    render();
}

// --- Actions ---
(window as any).updateProducerSplit = (val: string) => {
    state.producerSplit = Math.max(0, Math.min(100, Number(val)));
    saveAndRender();
};

(window as any).setCurrency = (cur: string) => {
    state.currency = cur;
    saveAndRender();
};

(window as any).addScenario = () => {
    state.scenarios.push({
        id: 'sc-' + Date.now(),
        name: `Сценарій ${state.scenarios.length + 1}`,
        leads: 1000,
        buyRate: 2,
        avgPrice: 100,
        expenses: [{ id: 'ex-' + Date.now(), name: 'Реклама', amount: 500 }]
    });
    saveAndRender();
};

(window as any).removeScenario = (id: string) => {
    if (state.scenarios.length > 1) {
        state.scenarios = state.scenarios.filter(s => s.id !== id);
        saveAndRender();
    }
};

(window as any).updateScenario = (id: string, field: string, val: any) => {
    const sc = state.scenarios.find(s => s.id === id);
    if (sc) {
        (sc as any)[field] = field === 'name' ? val : Number(val);
        saveAndRender();
    }
};

(window as any).addExpense = (scId: string) => {
    const sc = state.scenarios.find(s => s.id === scId);
    if (sc) {
        sc.expenses.push({ id: 'ex-' + Date.now(), name: '', amount: 0 });
        saveAndRender();
    }
};

(window as any).updateExpense = (scId: string, exId: string, field: string, val: any) => {
    const sc = state.scenarios.find(s => s.id === scId);
    if (sc) {
        const ex = sc.expenses.find(e => e.id === exId);
        if (ex) {
            (ex as any)[field] = field === 'name' ? val : Number(val);
            saveAndRender();
        }
    }
};

(window as any).removeExpense = (scId: string, exId: string) => {
    const sc = state.scenarios.find(s => s.id === scId);
    if (sc) {
        sc.expenses = sc.expenses.filter(e => e.id !== exId);
        saveAndRender();
    }
};

// --- Snapshots ---
(window as any).takeSnapshot = () => {
    const snap = {
        id: 'sn-' + Date.now(),
        name: `Знімок ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
        data: JSON.parse(JSON.stringify(state))
    };
    state.snapshots.push(snap);
    saveAndRender();
};

(window as any).restoreSnapshot = (id: string) => {
    const snap = state.snapshots.find((s: any) => s.id === id);
    if (snap) {
        const snapshotsBackup = state.snapshots;
        state = JSON.parse(JSON.stringify((snap as any).data));
        state.snapshots = snapshotsBackup;
        saveAndRender();
    }
};

(window as any).deleteSnapshot = (id: string) => {
    (window as any).openDeleteModal(id);
};

(window as any).updateSnapshotName = (id: string, name: string) => {
    const snap = state.snapshots.find((s: any) => s.id === id);
    if (snap) {
        (snap as any).name = name;
        saveAndRender();
    }
};

// --- Core Logic ---
function saveAndRender() {
    localStorage.setItem('launch_calc_state', JSON.stringify({ snapshots: state.snapshots }));
    render();
}

function render() {
    renderSettings();
    renderScenarios();
    renderSnapshots();
}

function renderSettings() {
    const splitInput = document.getElementById('producer-split') as HTMLInputElement;
    if (splitInput) splitInput.value = state.producerSplit.toString();

    document.querySelectorAll('.currency-btn').forEach(btn => {
        const id = btn.id.split('-')[1];
        if (id === state.currency) {
            btn.className = 'currency-btn flex-1 py-3 px-4 rounded-xl border-2 border-indigo-600 bg-indigo-50 text-indigo-700 font-bold transition-all';
        } else {
            btn.className = 'currency-btn flex-1 py-3 px-4 rounded-xl border-slate-200 bg-white text-slate-500 font-bold hover:bg-slate-50 transition-all';
        }
    });
}

function renderScenarios() {
    const container = document.getElementById('scenarios-container');
    if (!container) return;

    // Keep the "Add" button
    const addButton = container.lastElementChild;
    container.innerHTML = '';

    const symbol = currencySymbols[state.currency];

    state.scenarios.forEach((sc, index) => {
        // Calculations
        const sales = Math.round(sc.leads * (sc.buyRate / 100));
        const revenue = sales * sc.avgPrice;
        const totalExpenses = sc.expenses.reduce((sum, e) => sum + e.amount, 0);
        const profit = revenue - totalExpenses;
        const producerShare = profit * (state.producerSplit / 100);
        const bloggerShare = profit - producerShare;

        const card = document.createElement('div');
        card.className = 'flex-shrink-0 w-80 bg-white border border-slate-200 rounded-2xl shadow-sm p-5 space-y-5 animate-fade-in snap-center';
        card.innerHTML = `
            <div class="flex items-center justify-between gap-2 border-b border-slate-50 pb-3">
                <input type="text" value="${sc.name}" onchange="updateScenario('${sc.id}', 'name', this.value)" 
                    class="font-bold text-slate-800 bg-transparent focus:bg-slate-50 outline-none rounded p-1 w-full">
                ${state.scenarios.length > 1 ? `
                    <button onclick="removeScenario('${sc.id}')" class="text-slate-300 hover:text-red-500 transition-colors">
                        <span class="material-symbols-outlined text-[20px]">cancel</span>
                    </button>
                ` : ''}
            </div>

            <div class="space-y-3">
                <div class="space-y-1">
                    <label class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Ліди</label>
                    <input type="number" value="${sc.leads}" oninput="updateScenario('${sc.id}', 'leads', this.value)" 
                        class="w-full px-3 py-2 bg-slate-50 border border-slate-100 rounded-lg text-sm font-semibold outline-none focus:border-indigo-300">
                </div>
                <div class="space-y-1">
                    <label class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Конверсія (%)</label>
                    <input type="number" step="0.1" value="${sc.buyRate}" oninput="updateScenario('${sc.id}', 'buyRate', this.value)" 
                        class="w-full px-3 py-2 bg-slate-50 border border-slate-100 rounded-lg text-sm font-semibold outline-none focus:border-indigo-300">
                </div>
                <div class="space-y-1">
                    <label class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Сер. Чек (${symbol})</label>
                    <input type="number" value="${sc.avgPrice}" oninput="updateScenario('${sc.id}', 'avgPrice', this.value)" 
                        class="w-full px-3 py-2 bg-slate-50 border border-slate-100 rounded-lg text-sm font-semibold outline-none focus:border-indigo-300">
                </div>
            </div>

            <div class="space-y-2 pt-2">
                <div class="flex items-center justify-between mb-1">
                    <label class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Витрати</label>
                    <button onclick="addExpense('${sc.id}')" class="text-[11px] font-bold text-indigo-600 hover:underline">+ Додати</button>
                </div>
                <div class="space-y-2 max-h-40 overflow-y-auto pr-1 no-scrollbar">
                    ${sc.expenses.map(ex => `
                        <div class="flex gap-1 items-center">
                            <input type="text" placeholder="Назва" value="${ex.name}" onchange="updateExpense('${sc.id}', '${ex.id}', 'name', this.value)" 
                                class="flex-1 px-2 py-1.5 bg-slate-50 border border-slate-100 rounded text-xs outline-none">
                            <input type="number" placeholder="0" value="${ex.amount}" oninput="updateExpense('${sc.id}', '${ex.id}', 'amount', this.value)" 
                                class="w-20 px-2 py-1.5 bg-slate-50 border border-slate-100 rounded text-xs outline-none font-bold">
                            <button onclick="removeExpense('${sc.id}', '${ex.id}')" class="text-slate-300 hover:text-red-400 transition-colors">
                                <span class="material-symbols-outlined text-[16px]">close</span>
                            </button>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="bg-indigo-50/50 rounded-xl p-4 space-y-3 border border-indigo-100/30">
                <div class="flex justify-between items-center text-sm">
                    <span class="text-slate-500">Продажі</span>
                    <span class="font-bold text-slate-800">${sales.toLocaleString()} шт.</span>
                </div>
                <div class="flex justify-between items-center text-sm">
                    <span class="text-slate-500">Дохід</span>
                    <span class="font-bold text-blue-600">${symbol}${revenue.toLocaleString()}</span>
                </div>
                <div class="flex justify-between items-center text-sm border-t border-indigo-100 pt-2">
                    <span class="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Прибуток</span>
                    <span class="font-bold text-green-600 text-lg">${symbol}${profit.toLocaleString()}</span>
                </div>
                <div class="space-y-1.5 pt-1">
                    <div class="flex justify-between items-center text-[11px]">
                        <span class="text-slate-400">Частка Блогера</span>
                        <span class="font-bold text-teal-600">${symbol}${Math.round(bloggerShare).toLocaleString()}</span>
                    </div>
                    <div class="flex justify-between items-center text-[11px]">
                        <span class="text-slate-400">Частка Продюсера</span>
                        <span class="font-bold text-purple-600">${symbol}${Math.round(producerShare).toLocaleString()}</span>
                    </div>
                </div>
            </div>
        `;
        container.appendChild(card);
    });

    if (addButton) container.appendChild(addButton);
}

function renderSnapshots() {
    const list = document.getElementById('snapshots-list');
    if (!list) return;

    if (state.snapshots.length === 0) {
        list.innerHTML = `<p class="text-center text-sm text-slate-400 mt-10">Немає збережених знімків</p>`;
        return;
    }

    list.innerHTML = state.snapshots.slice().reverse().map((snap: any) => `
        <div class="group flex items-center gap-2 p-3 bg-slate-50 hover:bg-indigo-50 border border-slate-100 hover:border-indigo-200 rounded-xl transition-all cursor-pointer overflow-hidden">
            <div onclick="restoreSnapshot('${snap.id}')" class="flex-1 min-w-0">
                <input type="text" value="${snap.name}" 
                    onclick="event.stopPropagation()"
                    onchange="updateSnapshotName('${snap.id}', this.value)"
                    class="w-full bg-transparent font-bold text-slate-700 text-sm outline-none border-b border-transparent focus:border-indigo-400">
            </div>
            <button onclick="event.stopPropagation(); deleteSnapshot('${snap.id}')" class="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-all">
                <span class="material-symbols-outlined text-[18px]">delete</span>
            </button>
        </div>
    `).join('');
}

// --- Sidebar Toggles ---
(window as any).togglePanel = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('closed');
};

// --- Calculator Logic ---
let calcState = {
    display: '0',
    waiting: true,
    operator: null as string | null,
    prev: null as number | null
};

function setupCalculator() {
    const container = document.getElementById('calc-buttons');
    if (!container) return;

    const buttons = [
        ['C', 'red'], ['CE', 'red'], ['%', 'indigo'], ['/', 'indigo'],
        ['7', 'slate'], ['8', 'slate'], ['9', 'slate'], ['*', 'indigo'],
        ['4', 'slate'], ['5', 'slate'], ['6', 'slate'], ['-', 'indigo'],
        ['1', 'slate'], ['2', 'slate'], ['3', 'slate'], ['+', 'indigo'],
        ['0', 'slate'], ['.', 'slate'], ['=', 'indigo', 'col-span-2']
    ];

    container.innerHTML = buttons.map(b => `
        <button onclick="calcPress('${b[0]}')" class="${b[2] || ''} py-3 px-2 rounded-lg font-bold text-sm transition-all
            ${b[1] === 'red' ? 'bg-red-50 text-red-500 hover:bg-red-100' : ''}
            ${b[1] === 'indigo' ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md' : ''}
            ${b[1] === 'slate' ? 'bg-slate-100 text-slate-700 hover:bg-slate-200' : ''}
        ">${b[0]}</button>
    `).join('');
}

(window as any).calcPress = (key: string) => {
    const display = document.getElementById('calc-display');
    if (!display) return;

    if (!isNaN(parseInt(key)) || key === '.') {
        if (calcState.waiting) {
            calcState.display = key === '.' ? '0.' : key;
            calcState.waiting = false;
        } else {
            if (key === '.' && calcState.display.includes('.')) return;
            calcState.display = calcState.display === '0' && key !== '.' ? key : calcState.display + key;
        }
    } else if (key === 'C') {
        calcState.display = '0';
        calcState.waiting = true;
        calcState.operator = null;
        calcState.prev = null;
    } else if (key === 'CE') {
        calcState.display = '0';
        calcState.waiting = true;
    } else if (['+', '-', '*', '/', '%'].includes(key)) {
        const current = parseFloat(calcState.display);
        if (calcState.prev !== null && calcState.operator) {
            calcState.prev = doCalc(calcState.prev, current, calcState.operator);
            calcState.display = String(calcState.prev);
        } else {
            calcState.prev = current;
        }
        calcState.operator = key;
        calcState.waiting = true;
    } else if (key === '=') {
        if (calcState.prev !== null && calcState.operator) {
            const current = parseFloat(calcState.display);
            calcState.display = String(doCalc(calcState.prev, current, calcState.operator));
            calcState.prev = null;
            calcState.operator = null;
            calcState.waiting = true;
        }
    }
    display.innerText = calcState.display.slice(0, 10);
};

function doCalc(a: number, b: number, op: string): number {
    switch(op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return a / b;
        case '%': return (a * b) / 100;
        default: return b;
    }
}

// --- Modals ---
let deleteId: string | null = null;
(window as any).openDeleteModal = (id: string) => {
    deleteId = id;
    const modal = document.getElementById('delete-modal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }
};

(window as any).closeDeleteModal = () => {
    const modal = document.getElementById('delete-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
    deleteId = null;
};

document.getElementById('confirm-delete-btn')?.addEventListener('click', () => {
    if (deleteId) {
        state.snapshots = state.snapshots.filter((s: any) => s.id !== deleteId);
        saveAndRender();
        (window as any).closeDeleteModal();
    }
});

// Run
init();
