let lieuxData = [];

async function chargerLieux(url = "./js/data_lieux.json") {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Erreur de chargement (${response.status})`);
  }

  const texte = await response.text();
  if (!texte.trim()) {
    lieuxData = [];
    return lieuxData;
  }

  const donnees = JSON.parse(texte);
  if (!Array.isArray(donnees)) {
    throw new Error("Le JSON doit contenir un tableau d'objets.");
  }

  lieuxData = donnees;
  return lieuxData;
}

// 2. Normalisation du texte + recherche par nom dans le même fichier
function normaliserTexte(texte = "") {
  return String(texte ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}


function rechercherParNom(lieux, recherche = "") {
  const terme = normaliserTexte(recherche);
  if (!terme) {
    return lieux;
  }

  return lieux.filter((lieu) =>
    normaliserTexte(lieu.nom).includes(terme)
  );
}

// 3. Filtrage combiné (nom + commune + catégorie)
function filtrerLieux({ nom = "", commune = "all", categorie = "all" } = {}, source = lieuxData)  {
  const communeFiltre = commune && commune !== "all" ? normaliserTexte(commune) : "";
  const categorieFiltre = categorie && categorie !== "all" ? normaliserTexte(categorie) : "";

  const filtresCommuneEtCategorie = source.filter((lieu) => {
    const okCommune = !communeFiltre || normaliserTexte(lieu.commune) === communeFiltre;
    const okCategorie = !categorieFiltre || normaliserTexte(lieu.categorie) === categorieFiltre;
    return okCommune && okCategorie;
  });

  return rechercherParNom(filtresCommuneEtCategorie, nom);
}