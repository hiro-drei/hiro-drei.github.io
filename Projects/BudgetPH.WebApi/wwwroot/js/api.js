const Api = {
    USE_MOCK: false, // Flip to false once C# WebApi endpoints are ready
    TOKEN_KEY: 'budgetph_jwt',
    USER_KEY: 'budgetph_user',
    MOCK_DB_KEY: 'budgetph_mock_db_v1',

    getToken() {
        return localStorage.getItem(this.TOKEN_KEY);
    },

    getUser() {
        const raw = localStorage.getItem(this.USER_KEY);
        return raw ? JSON.parse(raw) : null;
    },

    saveSession(token, user) {
        localStorage.setItem(this.TOKEN_KEY, token);
        localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    },

    logout() {
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);
        window.location.href = 'index.html';
    },

    // --- Mock Data Helpers (Used while USE_MOCK is true) ---
    _getMockDb() {
        const raw = localStorage.getItem(this.MOCK_DB_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed.wallets)) parsed.wallets = [];
            return parsed;
        }
        const seed = {
            currentSavings: 3500.00,
            depositsToday: 0.00,
            expenses: [
                { id: 'exp-1', category: 'Food', description: 'Lunch & Snack', amount: 120.00 },
                { id: 'exp-2', category: 'Transpo', description: 'Jeep & Bus Fare', amount: 40.00 },
                { id: 'exp-3', category: 'Mobile Load', description: 'Daily Data Promo', amount: 20.00 }
            ],
            wallets: [],
            receiptHistory: []
        };
        localStorage.setItem(this.MOCK_DB_KEY, JSON.stringify(seed));
        return seed;
    },

    _saveMockDb(db) {
        localStorage.setItem(this.MOCK_DB_KEY, JSON.stringify(db));
    },

    // --- Real HTTP Helper (Used when USE_MOCK is false) ---
    async _fetch(endpoint, options = {}) {
        const token = this.getToken();
        const res = await fetch(endpoint, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
                ...options.headers
            }
        });
        if (res.status === 401) {
            this.logout();
            return null;
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || `Error ${res.status}`);
        return data;
    },

    // ================= AUTH ENDPOINTS =================
    async login(email, password) {
        if (this.USE_MOCK) {
            const user = { name: email.split('@')[0] || 'User', email };
            this.saveSession('mock-jwt-token', user);
            return { token: 'mock-jwt-token', user };
        }
        const data = await this._fetch('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        this.saveSession(data.token, data.user);
        return data;
    },

    async register(name, email, password, initialSavings = 0) {
        if (this.USE_MOCK) {
            const db = this._getMockDb();
            if (!isNaN(initialSavings) && initialSavings >= 0) {
                db.currentSavings = Number(initialSavings);
                this._saveMockDb(db);
            }
            const user = { name: name || email.split('@')[0], email };
            this.saveSession('mock-jwt-token', user);
            return { token: 'mock-jwt-token', user };
        }
        const data = await this._fetch('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password, initialSavings })
        });
        this.saveSession(data.token, data.user);
        return data;
    },

    loginDemo() {
        const user = { name: 'Juan Dela Cruz', email: 'juan@demo.ph' };
        this.saveSession('demo-jwt-token', user);
    },

    async sendRecoveryOtp(email) {
        if (this.USE_MOCK) return { sent: true };
        return this._fetch('/api/auth/forgot-password', {
            method: 'POST',
            body: JSON.stringify({ email })
        });
    },

    async resetPassword(email, code, newPassword) {
        if (this.USE_MOCK) return { reset: true };
        return this._fetch('/api/auth/reset-password', {
            method: 'POST',
            body: JSON.stringify({ email, code, newPassword })
        });
    },

    // ================= WORKSPACE ENDPOINTS =================
    async getWorkspaceData() {
        if (this.USE_MOCK) return this._getMockDb();
        return this._fetch('/api/expenses/workspace');
    },

    async addExpense(category, description, amount) {
        if (this.USE_MOCK) {
            const db = this._getMockDb();
            db.expenses.push({
                id: 'exp-' + Date.now(),
                category,
                description,
                amount: parseFloat(amount)
            });
            this._saveMockDb(db);
            return db;
        }
        return this._fetch('/api/expenses', {
            method: 'POST',
            body: JSON.stringify({ category, description, amount: parseFloat(amount) })
        });
    },

    async updateExpense(id, category, description, amount) {
        if (this.USE_MOCK) {
            const db = this._getMockDb();
            const idx = db.expenses.findIndex(e => e.id === id);
            if (idx !== -1) {
                db.expenses[idx] = { id, category, description, amount: parseFloat(amount) };
                this._saveMockDb(db);
            }
            return db;
        }
        return this._fetch(`/api/expenses/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ category, description, amount: parseFloat(amount) })
        });
    },

    async deleteExpense(id) {
        if (this.USE_MOCK) {
            const db = this._getMockDb();
            db.expenses = db.expenses.filter(e => e.id !== id);
            this._saveMockDb(db);
            return db;
        }
        return this._fetch(`/api/expenses/${id}`, { method: 'DELETE' });
    },

    async addSavings(amount) {
        const val = parseFloat(amount);
        if (this.USE_MOCK) {
            const db = this._getMockDb();
            db.currentSavings += val;
            db.depositsToday = (db.depositsToday || 0) + val;
            this._saveMockDb(db);
            return db;
        }
        return this._fetch('/api/expenses/savings', {
            method: 'POST',
            body: JSON.stringify({ amount: val })
        });
    },

    async reduceSavings(amount) {
        const val = parseFloat(amount);
        if (this.USE_MOCK) {
            const db = this._getMockDb();
            db.currentSavings = Math.max(0, db.currentSavings - val);
            this._saveMockDb(db);
            return db;
        }
        return this._fetch('/api/expenses/savings/reduce', {
            method: 'POST',
            body: JSON.stringify({ amount: val })
        });
    },

    async addWallet(name, walletType, currency, amount) {
        const val = parseFloat(amount) || 0;
        if (this.USE_MOCK) {
            const db = this._getMockDb();
            if (!Array.isArray(db.wallets)) db.wallets = [];
            db.wallets.push({
                id: 'wal-' + Date.now(),
                name,
                walletType,
                currency: currency || 'PHP',
                amount: val
            });
            this._saveMockDb(db);
            return db;
        }
        return this._fetch('/api/wallets', {
            method: 'POST',
            body: JSON.stringify({ name, walletType, currency: currency || 'PHP', amount: val })
        });
    },

    async updateWallet(id, name, walletType, currency, amount) {
        const val = parseFloat(amount) || 0;
        if (this.USE_MOCK) {
            const db = this._getMockDb();
            if (!Array.isArray(db.wallets)) db.wallets = [];
            const idx = db.wallets.findIndex(w => w.id === id);
            if (idx !== -1) {
                db.wallets[idx] = { id, name, walletType, currency: currency || 'PHP', amount: val };
                this._saveMockDb(db);
            }
            return db;
        }
        return this._fetch(`/api/wallets/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ name, walletType, currency: currency || 'PHP', amount: val })
        });
    },

    async deleteWallet(id) {
        if (this.USE_MOCK) {
            const db = this._getMockDb();
            if (!Array.isArray(db.wallets)) db.wallets = [];
            db.wallets = db.wallets.filter(w => w.id !== id);
            this._saveMockDb(db);
            return db;
        }
        return this._fetch(`/api/wallets/${id}`, { method: 'DELETE' });
    },

    async confirmReceipt(userName) {
        if (this.USE_MOCK) {
            const db = this._getMockDb();
            const totalExp = db.expenses.reduce((s, e) => s + Number(e.amount), 0);
            const record = {
                id: 'REC-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.floor(100 + Math.random() * 900),
                date: new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }),
                userName,
                totalExpenses: totalExp,
                expensesSnapshot: [...db.expenses],
                savingsAfter: Math.max(0, db.currentSavings - totalExp)
            };
            db.currentSavings = record.savingsAfter;
            db.depositsToday = 0;
            db.receiptHistory.unshift(record);
            db.expenses = [];
            this._saveMockDb(db);
            return { record, db };
        }
        return this._fetch('/api/expenses/confirm-receipt', { method: 'POST' });
    },

    async resetSampleData() {
        localStorage.removeItem(this.MOCK_DB_KEY);
        return this._getMockDb();
    }
};