const THEME_KEY = "medicare_theme";

// Initialize Theme
function initTheme() {
    const isDark = localStorage.getItem(THEME_KEY) === "dark";
    if (isDark) {
        document.documentElement.classList.add("dark");
    }
}

// Toggle Theme
function toggleTheme() {
    const isDark = document.documentElement.classList.toggle("dark");
    localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
}

document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    
    const themeBtn = document.getElementById("themeToggle");
    if (themeBtn) {
        themeBtn.addEventListener("click", toggleTheme);
    }
});

// Helper for data storage (simulating a database via localStorage)
const DataStorage = {
    get(key) {
        return JSON.parse(localStorage.getItem(key)) || [];
    },
    set(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    },
    getUser() {
        return JSON.parse(localStorage.getItem("medicare_user"));
    },
    setUser(user) {
        localStorage.setItem("medicare_user", JSON.stringify(user));
    },
    logout() {
        localStorage.removeItem("medicare_user");
        window.location.href = "login.html";
    }
};

// Auto redirect if not logged in (for protected pages)
function checkAuth() {
    const publicPages = ['index.html', 'login.html', 'register.html', ''];
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    if (!publicPages.includes(currentPage) && !DataStorage.getUser()) {
        window.location.href = "login.html";
    }
}

checkAuth();
