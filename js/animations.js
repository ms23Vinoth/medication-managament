// Common animations used across pages

// Fade in page transition
document.body.style.opacity = "0";

window.addEventListener('load', () => {
    gsap.to(document.body, { opacity: 1, duration: 0.5, ease: "power2.inOut" });
});

// Smooth exit transitions for anchor links
document.querySelectorAll('a').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        // If it's an internal link and not simply a '#'
        if (href && !href.startsWith('http') && !href.startsWith('#')) {
            e.preventDefault();
            gsap.to(document.body, {
                opacity: 0,
                duration: 0.3,
                onComplete: () => {
                    window.location.href = href;
                }
            });
        }
    });
});
