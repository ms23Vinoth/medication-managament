// Authorization logic using LocalStorage
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;
        const errorMsg = document.getElementById("errorMsg");

        const users = DataStorage.get("users") || [];
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            // Success
            DataStorage.setUser(user);
            gsap.to(".card", {
                scale: 1.05, opacity: 0, duration: 0.5, onComplete: () => {
                    window.location.href = "dashboard.html";
                }
            });
        } else {
            // Fail
            errorMsg.classList.remove("hidden");
            gsap.fromTo(".card", { x: -10 }, { x: 10, duration: 0.1, yoyo: true, repeat: 5 });
        }
    });
}

if (registerForm) {
    registerForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("name").value;
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;
        const caregiver = document.getElementById("caregiver").value;
        const errorMsg = document.getElementById("errorMsg");

        let users = DataStorage.get("users") || [];

        if (users.find(u => u.email === email)) {
            errorMsg.textContent = "Email is already registered!";
            errorMsg.classList.remove("hidden");
            gsap.fromTo(".card", { x: -10 }, { x: 10, duration: 0.1, yoyo: true, repeat: 5 });
            return;
        }

        const newUser = { id: Date.now(), name, email, password, caregiver };
        users.push(newUser);
        DataStorage.set("users", users);
        DataStorage.setUser(newUser);

        // Success animation
        gsap.to(".auth-btn", { backgroundColor: '#10b981', duration: 0.3 });
        gsap.to(".card", {
            y: -20, opacity: 0, duration: 0.6, onComplete: () => {
                window.location.href = "dashboard.html";
            }
        });
    });
}
