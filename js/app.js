"use strict";

const elements = {
  recherche: document.querySelector("#recherche"),
  categories: document.querySelector("#categories"),
  sousCategories: document.querySelector("#sous-categories"),
  catalogue: document.querySelector("#catalogue"),
  resultats: document.querySelector("#resultats"),
  reinitialiser: document.querySelector("#reinitialiser"),
  detail: document.querySelector("#detail"),
};
const sections = HERBIER.categories.flatMap(categorie =>
  categorie.sousCategories.map(sousCategorie => ({ categorie, sousCategorie }))
);
const parSection = new Map(sections.map(section => [section.sousCategorie.id, []]));
const plantesParId = new Map(HERBIER.plantes.map(plante => [plante.id, plante]));
const mouvementReduit = matchMedia("(prefers-reduced-motion: reduce)");
let categorieActive = "";
let sousCategorieActive = "";
let dernierDeclencheur;
let tempsRecherche;

function normaliser(texte) {
  return texte.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

for (const plante of HERBIER.plantes) {
  const recherche = normaliser(`${plante.nomVernaculaire} ${plante.nomBotanique}`);
  parSection.get(plante.sousCategorieId).push({ plante, recherche });
}

function cloner(id) {
  return document.querySelector(`#modele-${id}`).content.cloneNode(true);
}

function nombrePlantes(nombre) {
  return `${nombre} plante${nombre > 1 ? "s" : ""}`;
}

// Canva utilise la position du Word comme fragment à partir de la deuxième fiche.
function lienCanva(base, position = 1) {
  if (!base) return "";
  try {
    const url = new URL(base);
    if (url.protocol !== "https:") return "";
    if (position === 1) return base;
    url.hash = String(position);
    return url.href;
  } catch {
    return "";
  }
}

function definirLien(element, url) {
  element.hidden = !url;
  if (url) element.href = url;
}

function teinter(element, categorie, sousCategorie) {
  const indice = categorie.sousCategories.indexOf(sousCategorie);
  const decalage = 8 + Math.max(0, indice) * 2;
  element.style.setProperty("--teinte", `color-mix(in srgb, ${categorie.couleur}, #fff ${decalage}%)`);
  element.style.setProperty("--carte-fond", `color-mix(in srgb, ${categorie.couleur} 14%, #172017)`);
}

function creerFiltre(nom, total, id, teinte) {
  const filtre = document.createElement("button");
  filtre.type = "button";
  filtre.className = "filtre";
  filtre.dataset.id = id;
  filtre.append(nom);
  const compte = document.createElement("span");
  compte.textContent = total;
  filtre.append(compte);
  filtre.setAttribute("aria-label", `${nom}, ${nombrePlantes(total)}`);
  if (teinte) filtre.style.setProperty("--teinte", teinte);
  return filtre;
}

function activerFiltre(conteneur, actif) {
  for (const bouton of conteneur.children) {
    bouton.setAttribute("aria-pressed", String(bouton.dataset.id === actif));
  }
}

function afficherSousFiltres() {
  elements.sousCategories.replaceChildren();
  const categorie = HERBIER.categories.find(entree => entree.id === categorieActive);
  elements.sousCategories.hidden = !categorie;
  if (!categorie) return;
  elements.sousCategories.style.setProperty("--teinte", categorie.couleur);
  elements.sousCategories.append(creerFiltre("Toutes", totalCategorie(categorie), ""));
  for (const sous of categorie.sousCategories) {
    elements.sousCategories.append(creerFiltre(sous.nom, parSection.get(sous.id).length, sous.id));
  }
  activerFiltre(elements.sousCategories, sousCategorieActive);
}

function totalCategorie(categorie) {
  return categorie.sousCategories.reduce((total, sous) => total + parSection.get(sous.id).length, 0);
}

// Les rangs et le signe d’hybridation restent en romain, comme les cultivars.
function ajouterNomBotanique(element, nom) {
  const ouverture = nom.indexOf("'");
  const scientifique = ouverture < 0 ? nom : nom.slice(0, ouverture);
  for (const partie of scientifique.split(/(\s+(?:x|×|var\.|subsp\.)\s+)/u)) {
    if (!partie) continue;
    if (/^\s+(?:x|×|var\.|subsp\.)\s+$/u.test(partie)) {
      element.append(partie);
    } else {
      const latin = document.createElement("i");
      latin.textContent = partie;
      element.append(latin);
    }
  }
  if (ouverture >= 0) element.append(nom.slice(ouverture));
}

function renseignerCarte(element, plante, chargement) {
  const nom = element.querySelector(".nom");
  const botanique = element.querySelector(".nom-botanique");
  if (plante.nomVernaculaire) {
    nom.textContent = plante.nomVernaculaire;
    ajouterNomBotanique(botanique, plante.nomBotanique);
  } else {
    ajouterNomBotanique(nom, plante.nomBotanique);
    botanique.hidden = true;
  }
  element.querySelector(".numero").textContent = String(plante.position);
  const visuel = element.querySelector(".visuel");
  if (!plante.photo) return;
  if (plante.photoIA) {
    const etiquette = document.createElement("span");
    etiquette.className = "etiquette-ia";
    etiquette.textContent = "Illustration IA";
    visuel.append(etiquette);
  }
  const photo = document.createElement("img");
  photo.className = "photo-plante";
  photo.alt = "";
  photo.loading = chargement;
  photo.decoding = "async";
  photo.addEventListener("load", () => visuel.classList.add("photo-chargee"), { once: true });
  photo.addEventListener("error", () => photo.remove(), { once: true });
  photo.src = plante.photo;
  visuel.append(photo);
}

const apparition = "IntersectionObserver" in window
  ? new IntersectionObserver(entrees => {
    for (const entree of entrees) {
      if (!entree.isIntersecting) continue;
      entree.target.classList.replace("attente", "entree");
      apparition.unobserve(entree.target);
    }
  }, { threshold: .12 })
  : null;

function creerCarte(plante, categorie, sousCategorie, index) {
  const carte = cloner("carte").firstElementChild;
  carte.dataset.plante = plante.id;
  renseignerCarte(carte, plante, "lazy");
  carte.querySelector(".bandeau").textContent = sousCategorie.nom;
  teinter(carte, categorie, sousCategorie);
  const caseCarte = document.createElement("div");
  if (apparition && !mouvementReduit.matches) {
    caseCarte.className = "attente";
    caseCarte.style.setProperty("--delai", `${index % 5 * 36}ms`);
    apparition.observe(caseCarte);
  }
  caseCarte.append(carte);
  return caseCarte;
}

function afficherCatalogue() {
  const requete = normaliser(elements.recherche.value).split(/\s+/).filter(Boolean);
  let total = 0;
  const catalogue = document.createDocumentFragment();
  apparition?.disconnect();
  for (const { categorie, sousCategorie } of sections) {
    if (categorieActive && categorie.id !== categorieActive) continue;
    if (sousCategorieActive && sousCategorie.id !== sousCategorieActive) continue;
    const plantes = parSection.get(sousCategorie.id)
      .filter(entree => requete.every(mot => entree.recherche.includes(mot)));
    if (!plantes.length) continue;
    total += plantes.length;
    const groupe = cloner("section").firstElementChild;
    teinter(groupe, categorie, sousCategorie);
    const couverture = groupe.querySelector(".groupe-image");
    couverture.hidden = !sousCategorie.couverture;
    if (sousCategorie.couverture) {
      couverture.addEventListener("error", () => { couverture.hidden = true; }, { once: true });
      couverture.src = sousCategorie.couverture;
    }
    groupe.querySelector(".groupe-categorie").textContent = categorie.nom;
    groupe.querySelector("h3").textContent = sousCategorie.nom;
    groupe.querySelector(".groupe-nombre").textContent = nombrePlantes(plantes.length);
    const lien = groupe.querySelector("a");
    definirLien(lien, lienCanva(sousCategorie.lienCanva));
    lien.setAttribute("aria-label", `Ouvrir le Canva, ${categorie.nom}, ${sousCategorie.nom}`);
    const grille = groupe.querySelector(".grille");
    grille.append(...plantes.map(({ plante }, index) => creerCarte(plante, categorie, sousCategorie, index)));
    catalogue.append(groupe);
  }
  if (total === 0) {
    const vide = document.createElement("p");
    vide.className = "vide";
    vide.textContent = "Aucune plante ne correspond à cette recherche.";
    catalogue.append(vide);
  }
  elements.catalogue.replaceChildren(catalogue);
  elements.resultats.textContent = `${nombrePlantes(total)} sur ${HERBIER.plantes.length}`;
  elements.reinitialiser.hidden = !categorieActive && !requete.length;
}

function ouvrirDetail(plante, declencheur) {
  const { categorie, sousCategorie } = sections.find(section => section.sousCategorie.id === plante.sousCategorieId);
  const contenu = cloner("detail");
  const detail = contenu.querySelector(".detail");
  teinter(detail, categorie, sousCategorie);
  renseignerCarte(detail, plante, "eager");
  detail.querySelector(".detail-categorie").textContent = `${categorie.nom} · ${sousCategorie.nom}`;
  for (const [selecteur, texte] of [
    [".detail-note", plante.note],
    [".detail-famille", plante.famille_botanique ? `Famille botanique · ${plante.famille_botanique}` : ""],
  ]) {
    const champ = detail.querySelector(selecteur);
    champ.hidden = !texte;
    champ.textContent = texte || "";
  }
  definirLien(detail.querySelector(".detail-lien"), lienCanva(sousCategorie.lienCanva, plante.position));
  dernierDeclencheur = declencheur;
  elements.detail.replaceChildren(contenu);
  elements.detail.showModal();
  elements.detail.querySelector(".fermer").addEventListener("click", () => elements.detail.close());
}

let inclinee;
let mouvement;
let animation;

function restaurerInclinaison() {
  if (!inclinee) return;
  inclinee.classList.remove("active");
  for (const angle of ["--rx", "--ry"]) inclinee.style.removeProperty(angle);
  inclinee = null;
}

function deplacerReflet(evenement) {
  const cible = evenement.target.closest(".inclinaison");
  if (!cible || mouvementReduit.matches) {
    restaurerInclinaison();
    return;
  }
  mouvement = { cible, x: evenement.clientX, y: evenement.clientY };
  if (animation) return;
  animation = requestAnimationFrame(() => {
    animation = 0;
    if (inclinee !== mouvement.cible) restaurerInclinaison();
    inclinee = mouvement.cible;
    // Le parent fixe sert de référence pour que l’inclinaison ne déplace pas sa propre origine.
    const rect = inclinee.parentElement.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (mouvement.x - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (mouvement.y - rect.top) / rect.height));
    inclinee.style.setProperty("--x", `${x * 100}%`);
    inclinee.style.setProperty("--y", `${y * 100}%`);
    inclinee.style.setProperty("--rx", `${(0.5 - y) * 14}deg`);
    inclinee.style.setProperty("--ry", `${(x - 0.5) * 14}deg`);
    inclinee.classList.add("active");
  });
}

function arreterMouvement() {
  cancelAnimationFrame(animation);
  animation = 0;
  restaurerInclinaison();
}

for (const surface of [elements.catalogue, elements.detail]) {
  surface.addEventListener("pointermove", deplacerReflet, { passive: true });
  surface.addEventListener("pointerdown", evenement => {
    if (evenement.pointerType === "touch") deplacerReflet(evenement);
  }, { passive: true });
  for (const evenement of ["pointerleave", "pointerup", "pointercancel"]) {
    surface.addEventListener(evenement, arreterMouvement);
  }
}
mouvementReduit.addEventListener("change", arreterMouvement);

elements.catalogue.addEventListener("click", evenement => {
  const carte = evenement.target.closest("button[data-plante]");
  if (carte) ouvrirDetail(plantesParId.get(carte.dataset.plante), carte);
});
let clicExterieur = false;
elements.detail.addEventListener("pointerdown", evenement => { clicExterieur = evenement.target === elements.detail; });
elements.detail.addEventListener("click", evenement => {
  if (clicExterieur && evenement.target === elements.detail) elements.detail.close();
});
elements.detail.addEventListener("close", () => {
  arreterMouvement();
  if (dernierDeclencheur?.isConnected) dernierDeclencheur.focus({ preventScroll: true });
});

elements.categories.append(creerFiltre("Toutes", HERBIER.plantes.length, ""));
for (const categorie of HERBIER.categories) {
  elements.categories.append(creerFiltre(categorie.nom, totalCategorie(categorie), categorie.id, categorie.couleur));
}
activerFiltre(elements.categories, categorieActive);
elements.categories.addEventListener("click", evenement => {
  const bouton = evenement.target.closest("button");
  if (!bouton) return;
  categorieActive = bouton.dataset.id;
  sousCategorieActive = "";
  activerFiltre(elements.categories, categorieActive);
  afficherSousFiltres();
  afficherCatalogue();
});
elements.sousCategories.addEventListener("click", evenement => {
  const bouton = evenement.target.closest("button");
  if (!bouton) return;
  sousCategorieActive = bouton.dataset.id;
  activerFiltre(elements.sousCategories, sousCategorieActive);
  afficherCatalogue();
});
elements.recherche.addEventListener("input", () => {
  clearTimeout(tempsRecherche);
  tempsRecherche = setTimeout(afficherCatalogue, 100);
});
elements.reinitialiser.addEventListener("click", () => {
  categorieActive = "";
  sousCategorieActive = "";
  elements.recherche.value = "";
  activerFiltre(elements.categories, "");
  afficherSousFiltres();
  afficherCatalogue();
  elements.recherche.focus();
});

definirLien(document.querySelector("#lexique"), lienCanva(HERBIER.lexique));
document.querySelector("#total-plantes").textContent = HERBIER.plantes.length;
document.querySelector("#total-categories").textContent = HERBIER.categories.length;
document.querySelector("#total-fiches").textContent = sections.filter(({ sousCategorie }) => sousCategorie.lienCanva).length;
afficherCatalogue();
