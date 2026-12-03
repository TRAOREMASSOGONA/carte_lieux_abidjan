/*
 * PERSONNE 2 — Carte Leaflet d'Abidjan
 * Prérequis HTML : charger Leaflet, markers.js puis map.js, et prévoir <div id="map">.
 * La personne 3 charge data/lieux.json avec fetch(), puis appelle
 * window.LeafletMap.displayPlaces(lieux, { fitBounds: true }).
 */
(function () {
  "use strict";

  const ABIDJAN = [5.36, -4.01];
  const DEFAULT_ZOOM = 12;
  const NEARBY_RADIUS_METERS = 2000;
  let map;
  let nearbyCircle;

  function initializeMap() {
    if (map) return map;
    if (!window.L) throw new Error("Leaflet doit être chargé avant map.js.");

    const container = document.getElementById("map");
    if (!container) throw new Error('Ajoutez un élément <div id="map"> dans index.html.');

    map = L.map(container, {
      center: ABIDJAN,
      zoom: DEFAULT_ZOOM,
      zoomControl: true,
      scrollWheelZoom: true,
      attributionControl: true
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);

    // Leaflet doit connaître la taille définitive du conteneur de carte.
    window.addEventListener("resize", function () { map.invalidateSize(); });
    return map;
  }

  function displayPlaces(places, options) {
    const currentMap = initializeMap();
    if (!window.LeafletMarkers) {
      throw new Error("Chargez markers.js avant d'afficher les lieux.");
    }
    return window.LeafletMarkers.display(currentMap, places, options);
  }

  function resetView() {
    initializeMap().setView(ABIDJAN, DEFAULT_ZOOM);
    if (nearbyCircle) {
      nearbyCircle.remove();
      nearbyCircle = null;
    }
  }

  // Extension facultative « Autour de moi » : retourne les lieux à 2 km
  // et dessine le rayon sur la carte. L'appel doit être déclenché par un clic utilisateur.
  function findNearby(places) {
    return new Promise(function (resolve, reject) {
      const currentMap = initializeMap();
      if (!navigator.geolocation) {
        reject(new Error("La géolocalisation n'est pas disponible sur cet appareil."));
        return;
      }

      navigator.geolocation.getCurrentPosition(function (position) {
        const userPosition = L.latLng(position.coords.latitude, position.coords.longitude);
        if (nearbyCircle) nearbyCircle.remove();
        nearbyCircle = L.circle(userPosition, {
          radius: NEARBY_RADIUS_METERS,
          color: "#2563eb",
          weight: 2,
          fillColor: "#60a5fa",
          fillOpacity: 0.12
        }).addTo(currentMap);
        L.circleMarker(userPosition, {
          radius: 7,
          color: "#ffffff",
          weight: 3,
          fillColor: "#2563eb",
          fillOpacity: 1
        }).addTo(currentMap).bindPopup("Votre position");
        currentMap.fitBounds(nearbyCircle.getBounds(), { padding: [24, 24] });

        const nearby = (Array.isArray(places) ? places : []).filter(function (place) {
          const lat = Number(place.latitude);
          const lng = Number(place.longitude);
          return Number.isFinite(lat) && Number.isFinite(lng) &&
            userPosition.distanceTo([lat, lng]) <= NEARBY_RADIUS_METERS;
        });
        resolve(nearby);
      }, function (error) {
        const messages = {
          1: "Autorisez la géolocalisation pour rechercher les lieux proches.",
          2: "Votre position n'a pas pu être déterminée.",
          3: "La demande de position a expiré. Réessayez."
        };
        reject(new Error(messages[error.code] || "La géolocalisation a échoué."));
      }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
    });
  }

  window.LeafletMap = {
    initialize: initializeMap,
    displayPlaces: displayPlaces,
    resetView: resetView,
    findNearby: findNearby
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeMap, { once: true });
  } else {
    initializeMap();
  }
})();
