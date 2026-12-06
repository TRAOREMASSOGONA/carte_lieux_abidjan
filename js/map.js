/*
 * PERSONNE 2 — Carte Leaflet d'Abidjan
 * Le formulaire et la liste sont reliés à cette API par la personne 4.
 * Les lieux sont chargés par chargerLieux() depuis data/lieux.json.
 */
(function () {
  "use strict";

  const ABIDJAN = [5.36, -4.01];
  const DEFAULT_ZOOM = 12;
  const NEARBY_RADIUS_METERS = 2000;
  const OVERPASS_ENDPOINT = "https://ovp.dresel.systems/api-af/interpreter";
  let map;
  let nearbyCircle;
  let userMarker;
  let userPosition = null;
  let geolocationRequestId = 0;
  let nearbyRequestController;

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
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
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

  function clearNearby() {
    geolocationRequestId += 1;
    if (nearbyRequestController) {
      nearbyRequestController.abort();
      nearbyRequestController = null;
    }
    removeNearbyOverlays();
    userPosition = null;
  }

  function filterNearby(places) {
    if (!Array.isArray(places)) return [];
    if (!userPosition) return places;
    return places.filter(function (place) {
      const latitude = Number(place.latitude);
      const longitude = Number(place.longitude);
      return Number.isFinite(latitude) && Number.isFinite(longitude) &&
        userPosition.distanceTo([latitude, longitude]) <= NEARBY_RADIUS_METERS;
    });
  }

  function resetView() {
    clearNearby();
    initializeMap().setView(ABIDJAN, DEFAULT_ZOOM);
  }

  // Extension facultative « Autour de moi » : retourne les lieux situés à 2 km.
  // L'application utilise ce résultat pour synchroniser la liste et les marqueurs.
  function findNearby(places) {
    return new Promise(function (resolve, reject) {
      const currentMap = initializeMap();
      const requestId = ++geolocationRequestId;
      if (!navigator.geolocation) {
        reject(new Error("La géolocalisation n'est pas disponible sur cet appareil."));
        return;
      }

      navigator.geolocation.getCurrentPosition(function (position) {
        if (requestId !== geolocationRequestId) {
          reject(new Error("La recherche autour de vous a été annulée."));
          return;
        }
        removeNearbyOverlays();
        userPosition = L.latLng(position.coords.latitude, position.coords.longitude);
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

        const query = [
          "[out:json][timeout:20];(",
          `nwr(around:${NEARBY_RADIUS_METERS},${position.coords.latitude},${position.coords.longitude})[name][amenity];`,
          `nwr(around:${NEARBY_RADIUS_METERS},${position.coords.latitude},${position.coords.longitude})[name][shop];`,
          `nwr(around:${NEARBY_RADIUS_METERS},${position.coords.latitude},${position.coords.longitude})[name][tourism];`,
          `nwr(around:${NEARBY_RADIUS_METERS},${position.coords.latitude},${position.coords.longitude})[name][leisure];`,
          `nwr(around:${NEARBY_RADIUS_METERS},${position.coords.latitude},${position.coords.longitude})[name][public_transport];`,
          `nwr(around:${NEARBY_RADIUS_METERS},${position.coords.latitude},${position.coords.longitude})[name][railway~"^(station|halt|tram_stop)$"];`,
          `nwr(around:${NEARBY_RADIUS_METERS},${position.coords.latitude},${position.coords.longitude})[name][highway="bus_stop"];`,
          `nwr(around:${NEARBY_RADIUS_METERS},${position.coords.latitude},${position.coords.longitude})[name][historic];`,
          `nwr(around:${NEARBY_RADIUS_METERS},${position.coords.latitude},${position.coords.longitude})[name][craft];`,
          `nwr(around:${NEARBY_RADIUS_METERS},${position.coords.latitude},${position.coords.longitude})[name][office];`,
          `)->.places;is_in(${position.coords.latitude},${position.coords.longitude});`,
          'area._["boundary"="administrative"][admin_level~"^(7|8|9|10)$"]->.communes;',
          ".places out center tags;.communes out tags;"
        ].join("");

        const requestController = new AbortController();
        nearbyRequestController = requestController;
        const timeoutId = window.setTimeout(function () {
          requestController.abort();
        }, 25000);

        fetch(OVERPASS_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
          body: "data=" + encodeURIComponent(query),
          referrer: "https://github.com/TRAOREMASSOGONA/carte_lieux_abidjan",
          referrerPolicy: "unsafe-url",
          signal: requestController.signal
        }).then(function (response) {
          if (!response.ok) throw new Error("OpenStreetMap est temporairement indisponible.");
          return response.json();
        }).then(function (data) {
          window.clearTimeout(timeoutId);
          if (nearbyRequestController === requestController) nearbyRequestController = null;
          if (requestId !== geolocationRequestId) {
            reject(new Error("La recherche autour de vous a été annulée."));
            return;
          }
          if (!data || !Array.isArray(data.elements)) {
            throw new Error("La réponse OpenStreetMap est invalide.");
          }

          const nearbyCommune = data.elements
            .filter(function (element) {
              const level = Number(element.tags && element.tags.admin_level);
              return element.type === "area" && element.tags && element.tags.boundary === "administrative" &&
                element.tags.name && level >= 7 && level <= 10;
            })
            .sort(function (a, b) { return Number(b.tags.admin_level) - Number(a.tags.admin_level); })[0];
          const nearbyCommuneName = nearbyCommune ? nearbyCommune.tags.name : "";

          const nearbyOsmPlaces = data.elements.map(function (element) {
            const tags = element.tags || {};
            const latitude = element.lat ?? (element.center && element.center.lat);
            const longitude = element.lon ?? (element.center && element.center.lon);
            const name = tags.name || tags["name:fr"] || tags.brand || tags.operator;
            if (!name || !Number.isFinite(Number(latitude)) || !Number.isFinite(Number(longitude))) return null;

            let category;
            if (tags.amenity === "library") category = "Bibliothèque";
            else if (["hospital", "clinic", "pharmacy", "doctors", "dentist", "veterinary"].includes(tags.amenity) || tags.healthcare) category = "Centre de santé";
            else if (tags.amenity === "school" || tags.amenity === "university" || tags.amenity === "college" || tags.amenity === "kindergarten") category = "Établissement d'enseignement";
            else if (tags.highway === "bus_stop" || tags.railway || tags.public_transport || tags.amenity === "bus_station") category = "Gare";
            else if (tags.shop) category = "Commerce";
            else if (tags.tourism) category = "Tourisme";
            else if (tags.leisure) category = "Loisirs";
            else if (tags.amenity) category = "Service";
            else if (tags.historic) category = "Patrimoine";
            else if (tags.craft || tags.office) category = "Services";
            else category = "Autre lieu";

            return {
              id: "osm:" + element.type + ":" + element.id,
              nom: name,
              categorie: category,
              commune: tags["addr:city_district"] || tags["addr:municipality"] ||
                (tags["addr:city"] && tags["addr:city"].toLowerCase() !== "abidjan" ? tags["addr:city"] : "") ||
                nearbyCommuneName || "À proximité",
              latitude: Number(latitude),
              longitude: Number(longitude),
              source: "OpenStreetMap"
            };
          }).filter(Boolean);

          const knownPlaces = filterNearby(Array.isArray(places) ? places : []);
          const normalizedName = function (value) {
            return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
          };
          const uniqueOsmPlaces = nearbyOsmPlaces.filter(function (osmPlace) {
            return !knownPlaces.some(function (knownPlace) {
              return normalizedName(knownPlace.nom) === normalizedName(osmPlace.nom) &&
                L.latLng(knownPlace.latitude, knownPlace.longitude).distanceTo([osmPlace.latitude, osmPlace.longitude]) < 100;
            });
          });
          const result = filterNearby(knownPlaces.concat(uniqueOsmPlaces));
          result.osmCount = result.filter(function (place) { return place.source === "OpenStreetMap"; }).length;
          result.userCommune = nearbyCommuneName;
          result.warning = "";
          resolve(result);
        }).catch(function (error) {
          window.clearTimeout(timeoutId);
          if (nearbyRequestController === requestController) nearbyRequestController = null;
          if (requestId !== geolocationRequestId) {
            reject(new Error("La recherche autour de vous a été annulée."));
            return;
          }
          const result = filterNearby(Array.isArray(places) ? places : []);
          result.osmCount = 0;
          result.warning = error.name === "AbortError"
            ? "Le service OpenStreetMap met trop de temps à répondre. Seuls les lieux enregistrés dans l'application sont affichés."
            : "Les lieux OpenStreetMap n'ont pas pu être chargés. Seuls les lieux enregistrés dans l'application sont affichés.";
          resolve(result);
        });
      }, function (error) {
        if (requestId !== geolocationRequestId) {
          reject(new Error("La recherche autour de vous a été annulée."));
          return;
        }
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
    findNearby: findNearby,
    filterNearby: filterNearby,
    clearNearby: clearNearby
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeMap, { once: true });
  } else {
    initializeMap();
  }
})();
