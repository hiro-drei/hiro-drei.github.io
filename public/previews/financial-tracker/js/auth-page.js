document.addEventListener('DOMContentLoaded', () => {
    const tabLogin = document.getElementById('tab-login');
    const tabSignup = document.getElementById('tab-signup');
    const pillSwitcher = document.getElementById('auth-pill-switcher');

    const formLogin = document.getElementById('form-login');
    const formSignup = document.getElementById('form-signup');
    const formRecovery = document.getElementById('form-recovery');

    const headerPromptText = document.getElementById('header-prompt-text');
    const headerPromptBtn = document.getElementById('header-prompt-btn');

    let currentMode = 'login';

    function showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `p-3 rounded-2xl shadow-floating text-xs font-semibold flex items-center gap-2 border pointer-events-auto transition-all duration-300 ${type === 'success' ? 'bg-white text-brand-blue border-blue-200' : 'bg-red-50 text-red-600 border-red-200'
            }`;
        const icon = type === 'success' ? 'fa-circle-check text-brand-yellow' : 'fa-circle-exclamation';
        toast.innerHTML = `<i class="fa-solid ${icon} text-base"></i><span>${message}</span>`;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    function setMode(mode) {
        currentMode = mode;
        formLogin.classList.add('hidden');
        formSignup.classList.add('hidden');
        formRecovery.classList.add('hidden');

        if (mode === 'login') {
            pillSwitcher.classList.remove('hidden');
            tabLogin.className = 'py-2.5 rounded-full text-xs font-bold bg-brand-yellow text-brand-dark shadow-sm transition-all';
            tabSignup.className = 'py-2.5 rounded-full text-xs font-bold text-brand-blue hover:text-brand-dark transition-all';
            formLogin.classList.remove('hidden');

            headerPromptText.textContent = 'New to BudgetPH?';
            headerPromptBtn.textContent = 'Sign-up';
        } else if (mode === 'signup') {
            pillSwitcher.classList.remove('hidden');
            tabSignup.className = 'py-2.5 rounded-full text-xs font-bold bg-brand-yellow text-brand-dark shadow-sm transition-all';
            tabLogin.className = 'py-2.5 rounded-full text-xs font-bold text-brand-blue hover:text-brand-dark transition-all';
            formSignup.classList.remove('hidden');

            headerPromptText.textContent = 'Already have an account?';
            headerPromptBtn.textContent = 'Log-in';
        } else if (mode === 'recovery') {
            pillSwitcher.classList.add('hidden');
            formRecovery.classList.remove('hidden');

            headerPromptText.textContent = 'New to BudgetPH?';
            headerPromptBtn.textContent = 'Sign-up';
        }
    }

    // Read ?mode=login | ?mode=signup | ?mode=recovery from URL
    const params = new URLSearchParams(window.location.search);
    const initialMode = params.get('mode');
    if (initialMode === 'signup' || initialMode === 'recovery') {
        setMode(initialMode);
    } else {
        setMode('login');
    }

    // Tab & Header Switch Listeners
    tabLogin.addEventListener('click', () => setMode('login'));
    tabSignup.addEventListener('click', () => setMode('signup'));
    headerPromptBtn.addEventListener('click', () => {
        setMode(currentMode === 'signup' ? 'login' : 'signup');
    });

    document.getElementById('go-recovery-btn').addEventListener('click', () => setMode('recovery'));
    document.getElementById('back-to-login-btn').addEventListener('click', () => setMode('login'));

    // 1. Handle Login Submit
    formLogin.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value;

        try {
            await Api.login(username, password);
            window.location.href = 'app.html';
        } catch (err) {
            showToast(err.message || 'Invalid credentials', 'error');
        }
    });

    // 2. Handle Sign-up Submit
    formSignup.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('signup-username').value.trim();
        const email = document.getElementById('signup-email').value.trim();
        const password = document.getElementById('signup-password').value;
        const confirm = document.getElementById('signup-confirm-password').value;

        if (password !== confirm) {
            showToast('Passwords do not match!', 'error');
            return;
        }

        try {
            await Api.register(username, email, password, 0);
            window.location.href = 'app.html';
        } catch (err) {
            showToast(err.message || 'Registration failed', 'error');
        }
    });

    // 3. Handle Recovery OTP Buttons & Submit
    const handleSendOtp = async () => {
        const email = document.getElementById('recovery-email').value.trim();
        if (!email) {
            showToast('Please enter your email address first', 'error');
            return;
        }
        if (typeof Api.sendRecoveryOtp === 'function') {
            await Api.sendRecoveryOtp(email);
        }
        showToast(`Verification code sent to ${email}`);
    };

    document.getElementById('send-otp-btn').addEventListener('click', handleSendOtp);
    document.getElementById('resend-otp-btn').addEventListener('click', handleSendOtp);

    formRecovery.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('recovery-email').value.trim();
        const code = document.getElementById('recovery-code').value.trim();
        const newPassword = document.getElementById('recovery-new-password').value;

        try {
            if (typeof Api.resetPassword === 'function') {
                await Api.resetPassword(email, code, newPassword);
            }
            showToast('Password reset successful! Please log in.');
            setMode('login');
        } catch (err) {
            showToast(err.message || 'Invalid verification code', 'error');
        }
    });
});