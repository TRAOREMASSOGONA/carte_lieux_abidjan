/*
 * PERSONNE 2 — Marqueurs et fiches d'information
 * Chaque lieu suit le format JSON : id, nom, categorie, commune,
 * latitude et longitude. Les données sont fournies par la personne 3.
 */
(function () {
  "use strict";

  let markerLayer;
  const markersById = new Map();

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(
      /[&<>"']/g,
      function (character) {
        return {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;"
        }[character];
      }
    );
  }

  function display(map, places, options) {
    if (!window.L) {
      throw new Error("Leaflet doit être chargé avant markers.js.");
    }
    if (!Array.isArray(places)) {
      throw new TypeError("Les lieux doivent être fournis sous forme de tableau.");
    }

    const settings = options || {};
    if (!markerLayer) markerLayer = L.layerGroup().addTo(map);
    markerLayer.clearLayers();
    markersById.clear();
    const bounds = [];

    places.forEach(function (place) {
      const latitude = Number(place.latitude);
      const longitude = Number(place.longitude);
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;

      const marker = L.marker([latitude, longitude], {
        title: place.nom || "Lieu sans nom",
        alt: place.nom || "Marqueur de lieu"
      });
      const popup = [
        '<article class="place-popup">',
        "<h3>" + escapeHtml(place.nom || "Lieu sans nom") + "</h3>",
        "<p><strong>Catégorie :</strong> " +
          escapeHtml(place.categorie || "Non renseignée") +
          "</p>",
        "<p><strong>Commune :</strong> " +
          escapeHtml(place.commune || "Non renseignée") +
          "</p>",
        "</article>"
      ].join("");

      marker.bindPopup(popup, { maxWidth: 280, minWidth: 190 });
      marker.addTo(markerLayer);
      if (place.id !== undefined && place.id !== null) {
        markersById.set(String(place.id), marker);
      }
      bounds.push([latitude, longitude]);
    });

    if (settings.fitBounds && bounds.length) {
      map.fitBounds(bounds, { padding: [32, 32], maxZoom: 15 });
    }
    return markerLayer;
  }

  // Recentre la carte sur l'identifiant demandé et ouvre la fiche du marqueur.
  function focus(map, id) {
    const marker = markersById.get(String(id));
    if (!marker || !map) return false;

    map.setView(marker.getLatLng(), Math.max(map.getZoom(), 15));
    marker.openPopup();
    return true;
  }

  window.LeafletMarkers = {
    display: display,
    focus: focus
  };
})();
