

// Tableau global qui contiendra TOUS les lieux (jamais modifié après chargement)
let tousLesLieux = [];

/**
 * 1) CHARGEMENT — lit lieux.json avec fetch() et remplit tousLesLieux.
 * Retourne une Promise : on l'utilise avec await ou .then().
 */
async function chargerLieux(url = "lieux.json") {
  try {
    const reponse = await fetch(url);

    // fetch ne lève PAS d'erreur pour un 404 : il faut vérifier reponse.ok
    if (!reponse.ok) {
      throw new Error("Erreur HTTP " + reponse.status);
    }

    const donnees = await reponse.json(); // convertit le texte JSON en tableau d'objets

    if (!Array.isArray(donnees)) {
      throw new Error("Le fichier JSON doit contenir un tableau");
    }

    tousLesLieux = donnees;
    return tousLesLieux;
  } catch (erreur) {
    console.error("Impossible de charger les lieux :", erreur);
    tousLesLieux = [];
    throw erreur; // l'interface (Personne 1/2) pourra afficher un message
  }
}

/**
 * Normalise un texte pour comparer : minuscules + sans accents + sans espaces inutiles.
 * "  École " -> "ecole"
 */
function normaliser(texte) {
  return String(texte)
    .toLowerCase()
    .normalize("NFD")                 // sépare la lettre de son accent (é -> e + ´)
    .replace(/[\u0300-\u036f]/g, "")  // supprime les accents
    .trim();
}

/**
 * 2) RECHERCHE PAR NOM — complet ou partiel, insensible à la casse.
 */
function rechercherParNom(lieux, texte) {
  const terme = normaliser(texte);
  if (terme === "") return lieux; // recherche vide = pas de restriction
  return lieux.filter(lieu => normaliser(lieu.nom).includes(terme));
}

/**
 * 3) FILTRES — par commune et par catégorie.
 * Une valeur vide ("") signifie "toutes".
 */
function filtrerParCommune(lieux, commune) {
  if (!commune) return lieux;
  return lieux.filter(lieu => normaliser(lieu.commune) === normaliser(commune));
}

function filtrerParCategorie(lieux, categorie) {
  if (!categorie) return lieux;
  return lieux.filter(lieu => normaliser(lieu.categorie) === normaliser(categorie));
}

/**
 * 4) COMBINAISON DES 3 CRITÈRES — LA fonction à appeler depuis l'interface.
 * Exemple : filtrerLieux({ recherche: "centre", commune: "Yopougon", categorie: "Santé" })
 */
function filtrerLieux({ recherche = "", commune = "", categorie = "" } = {}) {
  let resultat = tousLesLieux;
  resultat = filtrerParCommune(resultat, commune);
  resultat = filtrerParCategorie(resultat, categorie);
  resultat = rechercherParNom(resultat, recherche);
  return resultat; // tableau vide [] si aucun résultat
}

/**
 * Utilitaires pour remplir automatiquement les listes déroulantes (<select>).
 */
function obtenirCommunes() {
  return [...new Set(tousLesLieux.map(l => l.commune))].sort();
}

function obtenirCategories() {
  return [...new Set(tousLesLieux.map(l => l.categorie))].sort();
}

/**
 * Retrouve un lieu par son id (utile pour le clic sur la liste).
 */
function obtenirLieuParId(id) {
  return tousLesLieux.find(lieu => lieu.id === Number(id));
}