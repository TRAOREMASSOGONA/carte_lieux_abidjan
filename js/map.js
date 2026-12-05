/*
 * PERSONNE 2 — Carte Leaflet d'Abidjan
 * Le formulaire et la liste sont reliés à cette API par la personne 4.
 * Les lieux sont chargés par chargerLieux() depuis js/data_lieux.json.
 */
(function () {
  "use strict";

  const ABIDJAN = [5.36, -4.01];
  const DEFAULT_ZOOM = 12;
  const NEARBY_RADIUS_METERS = 2000;
  let map;
  let nearbyCircle;
  let userMarker;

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

  // Recentre la carte et ouvre le popup du lieu sélectionné.
  function focusPlace(id) {
    if (!window.LeafletMarkers || typeof window.LeafletMarkers.focus !== "function") return false;
    return window.LeafletMarkers.focus(initializeMap(), id);
  }

  function removeNearbyOverlays() {
    if (nearbyCircle) {
      nearbyCircle.remove();
      nearbyCircle = null;
    }
    if (userMarker) {
      userMarker.remove();
      userMarker = null;
    }
  }

  function resetView() {
    removeNearbyOverlays();
    initializeMap().setView(ABIDJAN, DEFAULT_ZOOM);
  }

  // Extension facultative « Autour de moi » : retourne les lieux situés à 2 km.
  // Le résultat doit ensuite être affiché dans la liste et sur la carte par l'application.
  function findNearby(places) {
    return new Promise(function (resolve, reject) {
      const currentMap = initializeMap();
      if (!navigator.geolocation) {
        reject(new Error("La géolocalisation n'est pas disponible sur cet appareil."));
        return;
      }

      navigator.geolocation.getCurrentPosition(function (position) {
        const userPosition = L.latLng(position.coords.latitude, position.coords.longitude);
        removeNearbyOverlays();
        nearbyCircle = L.circle(userPosition, {
          radius: NEARBY_RADIUS_METERS,
          color: "#2563eb",
          weight: 2,
          fillColor: "#60a5fa",
          fillOpacity: 0.12
        }).addTo(currentMap);
        userMarker = L.circleMarker(userPosition, {
          radius: 7,
          color: "#ffffff",
          weight: 3,
          fillColor: "#2563eb",
          fillOpacity: 1
        }).addTo(currentMap).bindPopup("Votre position");
        currentMap.fitBounds(nearbyCircle.getBounds(), { padding: [24, 24] });

        const nearby = (Array.isArray(places) ? places : []).filter(function (place) {
          const latitude = Number(place.latitude);
          const longitude = Number(place.longitude);
          return Number.isFinite(latitude) && Number.isFinite(longitude) &&
            userPosition.distanceTo([latitude, longitude]) <= NEARBY_RADIUS_METERS;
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
    focusPlace: focusPlace,
    resetView: resetView,
    findNearby: findNearby
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeMap, { once: true });
  } else {
    initializeMap();
  }
})();
