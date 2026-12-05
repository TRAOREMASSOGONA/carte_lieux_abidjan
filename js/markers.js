/*
 * PERSONNE 2 — Marqueurs et fiches d'information
 * Chaque lieu suit le format JSON du projet : id, nom, categorie, commune,
 * latitude et longitude. Les données sont fournies par la personne 3.
 */
(function () {
  "use strict";

  let markerLayer;

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(
      /[&<>"']/g,
      function (character) {
        return {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        }[character];
      },
    );
  }

  function display(map, places, options) {
    if (!window.L)
      throw new Error("Leaflet doit être chargé avant markers.js.");
    if (!Array.isArray(places))
      throw new TypeError(
        "Les lieux doivent être fournis sous forme de tableau.",
      );

    const settings = options || {};
    if (!markerLayer) markerLayer = L.layerGroup().addTo(map);
    markerLayer.clearLayers();
    const bounds = [];

    places.forEach(function (place) {
      const latitude = Number(place.latitude);
      const longitude = Number(place.longitude);
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;

      const marker = L.marker([latitude, longitude], {
        title: place.nom || "Lieu sans nom",
        alt: place.nom || "Marqueur de lieu",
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
        "</article>",
      ].join("");

      marker.bindPopup(popup, { maxWidth: 280, minWidth: 190 });
      marker.addTo(markerLayer);
      bounds.push([latitude, longitude]);
    });

    if (settings.fitBounds && bounds.length) {
      map.fitBounds(bounds, { padding: [32, 32], maxZoom: 15 });
    }
    return markerLayer;
  }

  window.LeafletMarkers = { display: display };
})();
