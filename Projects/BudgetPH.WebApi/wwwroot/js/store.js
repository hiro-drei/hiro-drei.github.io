const Store = {
    state: {
        currentUser: null,
        currentSavings: 0,
        depositsToday: 0,
        expenses: [],
        wallets: [],
        receiptHistory: []
    },

    // Exchange rates to PHP (₱1 PHP baseline)
    FX_TO_PHP: {
        PHP: 1,
        USD: 58.50,
        EUR: 62.00,
        JPY: 0.38,
        SGD: 43.50,
        AED: 15.93,
        GBP: 74.00,
        KRW: 0.042,
        AUD: 38.00
    },

    toPHP(amount, currency = 'PHP') {
        const rate = this.FX_TO_PHP[currency] ?? 1;
        return (Number(amount) || 0) * rate;
    },

    formatCurrency(amount, currency = 'PHP') {
        try {
            return new Intl.NumberFormat('en-PH', {
                style: 'currency',
                currency: currency || 'PHP',
                minimumFractionDigits: 2
            }).format(Number(amount) || 0);
        } catch {
            return `${currency} ${(Number(amount) || 0).toFixed(2)}`;
        }
    },

    formatPHP(amount) {
        return this.formatCurrency(amount, 'PHP');
    },

    getTotalExpenses() {
        return this.state.expenses.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    },

    getTotalWalletsPHP() {
        return (this.state.wallets || []).reduce((sum, w) => sum + this.toPHP(w.amount, w.currency), 0);
    },

    getTotalCombinedSavings() {
        return (Number(this.state.currentSavings) || 0) + this.getTotalWalletsPHP();
    },

    async sync() {
        const data = await Api.getWorkspaceData();
        if (data) {
            this.state.currentSavings = data.currentSavings ?? 0;
            this.state.depositsToday = data.depositsToday ?? 0;
            this.state.expenses = data.expenses ?? [];
            this.state.wallets = data.wallets ?? [];
            this.state.receiptHistory = data.receiptHistory ?? [];
        }
    }
};