(function () {
    "use strict";

    // Récupération des éléments HTML
    const form = document.getElementById("filters-form");
    const searchInput = document.getElementById("search");
    const communeSelect = document.getElementById("commune");
    const categorieSelect = document.getElementById("categorie");
    const resetButton = document.querySelector(".reset-button");


    // 1. Afficher les lieux sur la carte et dans la liste
    function afficherLieux(lieux, ajusterCarte = false) {

        // Afficher les marqueurs sur la carte
        LeafletMap.displayPlaces(lieux, {
            fitBounds: ajusterCarte
        });

        // Afficher les résultats dans la liste
        AkwabaUI.renderResults(lieux, function (id) {
            LeafletMap.focusPlace(id);
        });
    }


    // 2. Effectuer la recherche et les filtres
    function effectuerRecherche() {

        const criteres = {
            nom: searchInput.value,
            commune: communeSelect.value,
            categorie: categorieSelect.value
        };

        const resultats = filtrerLieux(criteres);

        afficherLieux(resultats);
    }


    // 3. Réinitialiser les filtres
    function reinitialiser() {

        searchInput.value = "";
        communeSelect.value = "all";
        categorieSelect.value = "all";

        afficherLieux(lieuxData);

        LeafletMap.resetView();
    }


    // 4. Démarrer l'application
    async function initialiserApplication() {

        try {

            // Charger les données JSON
            await chargerLieux();

            // Remplir automatiquement les catégories
            AkwabaUI.populateCategories(lieuxData);

            // Afficher tous les lieux au démarrage
            afficherLieux(lieuxData, true);


            // Rechercher lorsqu'on valide le formulaire
            form.addEventListener("submit", function (event) {
                event.preventDefault();
                effectuerRecherche();
            });


            // Filtrer automatiquement pendant la saisie
            searchInput.addEventListener("input", effectuerRecherche);


            // Filtrer lorsque la commune change
            communeSelect.addEventListener("change", effectuerRecherche);


            // Filtrer lorsque la catégorie change
            categorieSelect.addEventListener("change", effectuerRecherche);


            // Réinitialiser les filtres
            resetButton.addEventListener("click", function () {
                reinitialiser();
            });


        } catch (erreur) {

            console.error("Erreur lors du démarrage :", erreur);

            AkwabaUI.showError(
                "Impossible de charger les établissements. Vérifiez votre connexion ou le fichier JSON."
            );

        }
    }


    // Lancement de l'application
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialiserApplication);
    } else {
        initialiserApplication();
    }

})();