(() => {
    const intro = document.getElementById("brand-intro");
    if (!intro) return;

    const storageKey = "localfinder-intro-seen";
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let alreadySeen = false;

    try {
        alreadySeen = sessionStorage.getItem(storageKey) === "true";
        if (!alreadySeen && !reduceMotion) {
            sessionStorage.setItem(storageKey, "true");
        }
    } catch {
        // L’intro reste fonctionnelle si le navigateur bloque le stockage de session.
    }

    if (alreadySeen || reduceMotion) {
        intro.remove();
        return;
    }

    const removeIntro = () => intro.remove();
    intro.addEventListener("animationend", (event) => {
        if (event.target === intro && event.animationName === "brand-intro-exit") {
            removeIntro();
        }
    }, { once: true });

    // Sécurité si les animations CSS sont désactivées par le navigateur.
    window.setTimeout(removeIntro, 3200);
})();
