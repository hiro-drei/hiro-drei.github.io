document.addEventListener('DOMContentLoaded', () => {
    const token = Api.getToken();
    const user = Api.getUser();

    // Update top-right nav only if a user is currently logged in
    if (token && user) {
        const navContainer = document.getElementById('landing-nav-actions');
        if (navContainer) {
            navContainer.innerHTML = `
                <span class="text-xs font-semibold text-brand-muted hidden sm:inline">Hi, ${user.name}</span>
                <a href="app.html" class="px-5 py-2.5 rounded-full bg-brand-blue hover:bg-brand-blueHover text-white font-semibold text-sm shadow-sm transition-all duration-200">
                    Open Workspace &rarr;
                </a>
                <button type="button" id="landing-logout-btn" class="px-4 py-2.5 rounded-full border border-brand-border text-brand-muted hover:text-red-600 font-semibold text-xs transition-all">
                    Log out
                </button>
            `;

            document.getElementById('landing-logout-btn').addEventListener('click', () => {
                Api.logout();
            });
        }
    }

    // Always send GET STARTED to the Sign-up page
    const getStartedBtn = document.getElementById('get-started-btn');
    if (getStartedBtn) {
        getStartedBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = 'auth.html?mode=signup';
        });
    }
});