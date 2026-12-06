(function () {
    "use strict";

    // Récupération des éléments HTML
    const resultsList = document.getElementById("results-list");
    const resultCount = document.getElementById("result-count");
    const emptyState = document.getElementById("empty-state");
    const categorieSelect = document.getElementById("categorie");
    const RESULTS_PER_PAGE = 50;
    let activePlaces = [];
    let activePlaceClick;
    let visibleResultCount = 0;


    // 1. Remplir automatiquement les catégories
    function populateCategories(lieux, lieuxProches = []) {

        const categories = [...new Set(
            [...lieux, ...lieuxProches]
                .map(lieu => lieu.categorie)
                .filter(categorie => categorie)
        )];
        const selectedCategory = categorieSelect.value;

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

        categorieSelect.value = categories.includes(selectedCategory) ? selectedCategory : "all";
    }

    function populateCommunes(lieuxProches = []) {
        const communeSelect = document.getElementById("commune");
        const selectedCommune = communeSelect.value;
        communeSelect.querySelectorAll("option[data-nearby]").forEach(option => option.remove());

        const communes = [...new Set(lieuxProches.map(lieu => lieu.commune).filter(Boolean))]
            .filter(commune => ![...communeSelect.options].some(option => option.value === commune))
            .sort((a, b) => a.localeCompare(b, "fr"));

        communes.forEach(commune => {
            const option = document.createElement("option");
            option.value = commune;
            option.textContent = commune;
            option.dataset.nearby = "true";
            communeSelect.appendChild(option);
        });

        communeSelect.value = [...communeSelect.options].some(option => option.value === selectedCommune)
            ? selectedCommune
            : "all";
    }


    function appendResults() {
        const batch = activePlaces.slice(visibleResultCount, visibleResultCount + RESULTS_PER_PAGE);
        batch.forEach(lieu => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "result-item";

            const nom = document.createElement("strong");
            nom.className = "result-item__name";
            nom.textContent = lieu.nom;

            const details = document.createElement("span");
            details.className = "result-item__details";
            details.textContent = lieu.categorie + " • " + lieu.commune;

            button.appendChild(nom);
            button.appendChild(details);
            button.addEventListener("click", function () { activePlaceClick(lieu.id); });
            resultsList.appendChild(button);
        });

        visibleResultCount += batch.length;
        if (visibleResultCount < activePlaces.length) {
            const moreButton = document.createElement("button");
            moreButton.type = "button";
            moreButton.className = "results-more";
            moreButton.textContent = `Afficher les ${Math.min(RESULTS_PER_PAGE, activePlaces.length - visibleResultCount)} suivants`;
            moreButton.addEventListener("click", function () {
                moreButton.remove();
                appendResults();
            });
            resultsList.appendChild(moreButton);
        }
    }

    // 2. Afficher les résultats par lots pour garder la page réactive.
    function renderResults(lieux, onPlaceClick) {
        resultsList.innerHTML = "";
        activePlaces = lieux;
        activePlaceClick = onPlaceClick;
        visibleResultCount = 0;
        resultCount.textContent = lieux.length + (lieux.length > 1 ? " lieux" : " lieu");

        if (lieux.length === 0) {
            emptyState.querySelector("h4").textContent = "Aucun résultat";
            emptyState.querySelector("p").textContent =
                "Aucun établissement ne correspond à votre recherche. Modifiez vos critères ou réinitialisez les filtres.";
            emptyState.hidden = false;
            return;
        }

        emptyState.hidden = true;
        appendResults();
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
        populateCommunes: populateCommunes,
        renderResults: renderResults,
        showError: showError
    };

})();
