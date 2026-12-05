(() => {
    const key = "localfinder-theme";
    let savedTheme;

    try {
        savedTheme = localStorage.getItem(key);
    } catch {
        // Le thème système reste utilisable si le stockage est bloqué.
    }

    const initialTheme = savedTheme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.dataset.theme = initialTheme;

    document.addEventListener("DOMContentLoaded", () => {
        const button = document.getElementById("theme-toggle");
        const label = document.getElementById("theme-toggle-label");
        const icon = button.querySelector(".theme-toggle__icon");

        function updateButton() {
            const isDark = document.documentElement.dataset.theme === "dark";
            button.setAttribute("aria-pressed", String(isDark));
            button.setAttribute("aria-label", isDark ? "Activer le mode clair" : "Activer le mode sombre");
            label.textContent = isDark ? "Mode clair" : "Mode sombre";
            icon.textContent = isDark ? "☀" : "☾";
        }

        button.addEventListener("click", () => {
            const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
            document.documentElement.dataset.theme = nextTheme;
            try {
                localStorage.setItem(key, nextTheme);
            } catch {
                // Le changement reste actif jusqu’à la fermeture de la page.
            }
            updateButton();
        });

        updateButton();
    });
})();
