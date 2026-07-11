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

// Initialize Supabase Client
const supabaseUrl = "https://tuyzwkyiqoxhbhfkbres.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR1eXp3a3lpcW94aGJoZmticmVzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM3NjY1MzUsImV4cCI6MjA5OTM0MjUzNX0.-e-6V3SRRxMarr4RvfOYlNyJxdzjhNR9AomnxBt8Ghw";
const supabase = window.supabase ? window.supabase.createClient(supabaseUrl, supabaseKey) : null;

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
    async logout() {
        if (supabase) {
            await supabase.auth.signOut();
        }
        localStorage.removeItem("medicare_user");
        window.location.href = "login.html";
    }
};

// Auto redirect if not logged in (for protected pages)
async function checkAuth() {
    const publicPages = ['index.html', 'login.html', 'register.html', ''];
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    if (supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session && session.user) {
            const user = {
                id: session.user.id,
                name: session.user.user_metadata.name || session.user.email,
                email: session.user.email,
                caregiver: session.user.user_metadata.caregiver || ""
            };
            DataStorage.setUser(user);
        } else {
            localStorage.removeItem("medicare_user");
        }
        
        if (!publicPages.includes(currentPage) && !session) {
            window.location.href = "login.html";
        }
    } else {
        if (!publicPages.includes(currentPage) && !DataStorage.getUser()) {
            window.location.href = "login.html";
        }
    }
}

checkAuth();
