(function () {
    "use strict";

    // Récupération des éléments HTML
    const resultsList = document.getElementById("results-list");
    const resultCount = document.getElementById("result-count");
    const emptyState = document.getElementById("empty-state");
    const categorieSelect = document.getElementById("categorie");


    // 1. Remplir automatiquement les catégories
    function populateCategories(lieux) {

        const categories = [...new Set(
            lieux
                .map(lieu => lieu.categorie)
                .filter(categorie => categorie)
        )];

        categories.sort((a, b) => a.localeCompare(b, "fr"));

        categorieSelect.innerHTML = "";

        const optionAll = document.createElement("option");
        optionAll.value = "all";
        optionAll.textContent = "Toutes les catégories";

        categorieSelect.appendChild(optionAll);

        categories.forEach(categorie => {
            const option = document.createElement("option");

            option.value = categorie;
            option.textContent = categorie;

            categorieSelect.appendChild(option);
        });
    }


    // 2. Afficher les résultats
    function renderResults(lieux, onPlaceClick) {

        resultsList.innerHTML = "";

        // Actualiser le compteur
        resultCount.textContent =
            lieux.length + (lieux.length > 1 ? " lieux" : " lieu");

        // Aucun résultat
        if (lieux.length === 0) {
            emptyState.hidden = false;
            return;
        }

        emptyState.hidden = true;

        // Créer une carte pour chaque établissement
        lieux.forEach(lieu => {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "result-item";

            const nom = document.createElement("strong");
            nom.className = "result-item__name";
            nom.textContent = lieu.nom;

            const details = document.createElement("span");
            details.className = "result-item__details";
            details.textContent =
                lieu.categorie + " • " + lieu.commune;

            button.appendChild(nom);
            button.appendChild(details);

            // Clic sur un établissement
            button.addEventListener("click", function () {
                onPlaceClick(lieu.id);
            });

            resultsList.appendChild(button);
        });
    }


    // 3. Afficher une erreur de chargement
    function showError(message) {
        resultsList.innerHTML = "";
        resultCount.textContent = "0 lieu";

        emptyState.hidden = false;

        emptyState.querySelector("h4").textContent =
            "Une erreur est survenue";

        emptyState.querySelector("p").textContent = message;
    }


    // Rendre les fonctions accessibles à app.js
    window.AkwabaUI = {
        populateCategories: populateCategories,
        renderResults: renderResults,
        showError: showError
    };

})();