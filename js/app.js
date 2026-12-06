(function () {
    "use strict";

    const form = document.getElementById("filters-form");
    const searchInput = document.getElementById("search");
    const communeSelect = document.getElementById("commune");
    const categorieSelect = document.getElementById("categorie");
    const resetButton = document.querySelector(".reset-button");
    const nearbyButton = document.getElementById("nearby-button");
    const nearbyLabel = document.getElementById("nearby-label");
    const nearbyRadius = document.getElementById("nearby-radius");
    const nearbyStatus = document.getElementById("nearby-status");
    let aroundMeActive = false;
    let nearbyRequestId = 0;
    let nearbyPlaces = [];

    function lireCriteres() {
        return {
            nom: searchInput.value,
            commune: communeSelect.value,
            categorie: categorieSelect.value
        };
    }

    function afficherLieux(lieux, ajusterCarte = false) {
        LeafletMap.displayPlaces(lieux, { fitBounds: ajusterCarte });
        AkwabaUI.renderResults(lieux, function (id) {
            LeafletMap.focusPlace(id);
        });
    }

    function afficherStatutProximite(message = "", isError = false) {
        nearbyStatus.textContent = message;
        nearbyStatus.hidden = !message;
        nearbyStatus.classList.toggle("error", isError);
    }

    function actualiserBoutonProximite() {
        nearbyLabel.textContent = aroundMeActive ? "Quitter Autour de moi" : "Autour de moi";
        nearbyRadius.hidden = aroundMeActive;
        nearbyButton.setAttribute("aria-pressed", String(aroundMeActive));
    }

    function effectuerRecherche() {
        const source = aroundMeActive ? nearbyPlaces : lieuxData;
        const resultats = filtrerLieux(lireCriteres(), source);
        if (aroundMeActive) {
            afficherStatutProximite(`${resultats.length} lieu${resultats.length > 1 ? "x" : ""} à moins de 2 km.`);
        }
        afficherLieux(resultats);
    }

    async function basculerAutourDeMoi() {
        if (aroundMeActive) {
            aroundMeActive = false;
            nearbyRequestId += 1;
            nearbyPlaces = [];
            AkwabaUI.populateCategories(lieuxData);
            AkwabaUI.populateCommunes();
            LeafletMap.resetView();
            afficherStatutProximite();
            actualiserBoutonProximite();
            effectuerRecherche();
            return;
        }

        const requestId = ++nearbyRequestId;
        nearbyButton.disabled = true;
        nearbyButton.setAttribute("aria-busy", "true");
        afficherStatutProximite("Recherche de votre position…");

        try {
            const resultats = await LeafletMap.findNearby(lieuxData);
            if (requestId !== nearbyRequestId) return;

            nearbyPlaces = resultats;
            aroundMeActive = true;
            AkwabaUI.populateCategories(lieuxData, nearbyPlaces);
            AkwabaUI.populateCommunes(nearbyPlaces);
            actualiserBoutonProximite();
            const resultatsFiltres = filtrerLieux(lireCriteres(), nearbyPlaces);
            const osmCount = resultatsFiltres.filter(function (place) { return place.source === "OpenStreetMap"; }).length;
            afficherStatutProximite(
                resultats.warning || (resultatsFiltres.length
                    ? `${resultatsFiltres.length} lieu${resultatsFiltres.length > 1 ? "x" : ""} trouvé${resultatsFiltres.length > 1 ? "s" : ""} dans un rayon de 2 km, dont ${osmCount} via OpenStreetMap.`
                    : "Aucun lieu ne correspond à vos critères dans un rayon de 2 km.")
            );
            afficherLieux(resultatsFiltres);
        } catch (erreur) {
            if (requestId !== nearbyRequestId) return;
            aroundMeActive = false;
            nearbyPlaces = [];
            LeafletMap.clearNearby();
            actualiserBoutonProximite();
            afficherStatutProximite(`${erreur.message} La recherche et les filtres restent disponibles.`, true);
        } finally {
            if (requestId === nearbyRequestId) {
                nearbyButton.disabled = false;
                nearbyButton.removeAttribute("aria-busy");
            }
        }
    }

    function reinitialiser() {
        searchInput.value = "";
        communeSelect.value = "all";
        categorieSelect.value = "all";
        aroundMeActive = false;
        nearbyPlaces = [];
        nearbyRequestId += 1;
        nearbyButton.disabled = false;
        nearbyButton.removeAttribute("aria-busy");
        LeafletMap.resetView();
        AkwabaUI.populateCategories(lieuxData);
        AkwabaUI.populateCommunes();
        afficherStatutProximite();
        actualiserBoutonProximite();
        afficherLieux(lieuxData, true);
    }

    async function initialiserApplication() {
        try {
            await chargerLieux();
            AkwabaUI.populateCategories(lieuxData);
            AkwabaUI.populateCommunes();
            afficherLieux(lieuxData, true);

            form.addEventListener("submit", function (event) {
                event.preventDefault();
                effectuerRecherche();
            });
            searchInput.addEventListener("input", effectuerRecherche);
            communeSelect.addEventListener("change", effectuerRecherche);
            categorieSelect.addEventListener("change", effectuerRecherche);
            resetButton.addEventListener("click", reinitialiser);
            nearbyButton.addEventListener("click", basculerAutourDeMoi);
            actualiserBoutonProximite();
        } catch (erreur) {
            console.error("Erreur lors du démarrage :", erreur);
            AkwabaUI.showError(
                "Impossible de charger les établissements. Vérifiez votre connexion ou le fichier data/lieux.json."
            );
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialiserApplication);
    } else {
        initialiserApplication();
    }
})();
