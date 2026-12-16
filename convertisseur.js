const selectCategorie = document.getElementById("categorie");
const inputValeur = document.getElementById("valeur-entree");
const selectDepart = document.getElementById("unite-depart");
const selectArrivee = document.getElementById("unite-arrivee");
const btnInverser = document.getElementById("btn-inverser");
const messageErreur = document.getElementById("message-erreur");
const resultatConversion = document.getElementById("resultat-conversion");

// Données de conversion (facteurs par rapport à une unité pivot par catégorie)
const DONNEES_CONVERSION = {
    longueur: {
        pivot: "m",
        unites: {
            m: { nom: "Mètre (m)", facteur: 1 },
            km: { nom: "Kilomètre (km)", facteur: 1000 },
            cm: { nom: "Centimètre (cm)", facteur: 0.01 },
            mile: { nom: "Mile (mi)", facteur: 1609.344 },
            pouce: { nom: "Pouce (in)", facteur: 0.0254 }
        }
    },
    masse: {
        pivot: "kg",
        unites: {
            kg: { nom: "Kilogramme (kg)", facteur: 1 },
            g: { nom: "Gramme (g)", facteur: 0.001 },
            mg: { nom: "Milligramme (mg)", facteur: 0.000001 },
            t: { nom: "Tonne (t)", facteur: 1000 },
            lb: { nom: "Livre (lb)", facteur: 0.45359237 }
        }
    },
    temperature: {
        unites: {
            C: { nom: "Celsius (°C)" },
            F: { nom: "Fahrenheit (°F)" },
            K: { nom: "Kelvin (K)" }
        }
    },
    devises: {
        pivot: "TND",
        unites: {
            TND: { nom: "Dinar Tunisien (TND)", facteur: 1 },
            EUR: { nom: "Euro (EUR)", facteur: 3.35 },
            USD: { nom: "Dollar Américain (USD)", facteur: 3.12 },
            GBP: { nom: "Livre Sterling (GBP)", facteur: 3.95 }
        }
    }
};

// Remplit les listes déroulantes selon la catégorie choisie
function chargerUnites() {
    const categorie = selectCategorie.value;
    const unites = DONNEES_CONVERSION[categorie].unites;

    selectDepart.innerHTML = "";
    selectArrivee.innerHTML = "";

    const cles = Object.keys(unites);
    cles.forEach((code) => {
        const optionDepart = document.createElement("option");
        optionDepart.value = code;
        optionDepart.textContent = unites[code].nom;
        selectDepart.appendChild(optionDepart);

        const optionArrivee = document.createElement("option");
        optionArrivee.value = code;
        optionArrivee.textContent = unites[code].nom;
        selectArrivee.appendChild(optionArrivee);
    });

    // Sélectionner deux unités différentes par défaut
    if (cles.length > 1) {
        selectArrivee.selectedIndex = 1;
    }

    convertir();
}

// Conversion spécifique pour les températures
function convertirTemperature(valeur, de, vers) {
    let enCelsius;

    if (de === "C") enCelsius = valeur;
    else if (de === "F") enCelsius = (valeur - 32) * (5 / 9);
    else if (de === "K") enCelsius = valeur - 273.15;

    if (vers === "C") return enCelsius;
    if (vers === "F") return (enCelsius * 9) / 5 + 32;
    if (vers === "K") return enCelsius + 273.15;

    return valeur;
}

// Formate un nombre de façon lisible (arrondi à 4 décimales max sans zéros inutiles)
function formaterNombre(nombre) {
    return Number(nombre.toFixed(4)).toLocaleString("fr-FR", {
        maximumFractionDigits: 4
    });
}

// Effectue le calcul et met à jour l'interface
function convertir() {
    const saisieBrute = inputValeur.value.trim().replace(",", ".");

    // Gestion des erreurs : champ vide ou non numérique
    if (saisieBrute === "") {
        messageErreur.textContent = "Veuillez saisir une valeur à convertir.";
        resultatConversion.textContent = "—";
        return;
    }

    const valeur = Number(saisieBrute);
    if (Number.isNaN(valeur) || !Number.isFinite(valeur)) {
        messageErreur.textContent = "Erreur : veuillez entrer un nombre valide.";
        resultatConversion.textContent = "—";
        return;
    }

    const categorie = selectCategorie.value;
    const uniteDepart = selectDepart.value;
    const uniteArrivee = selectArrivee.value;

    // Vérification physique : pas de valeur négative pour longueur, masse ou devises (ni < 0 K)
    if (categorie !== "temperature" && valeur < 0) {
        messageErreur.textContent = "La valeur ne peut pas être négative pour cette catégorie.";
        resultatConversion.textContent = "—";
        return;
    }
    if (categorie === "temperature" && uniteDepart === "K" && valeur < 0) {
        messageErreur.textContent = "La température en Kelvin ne peut pas être inférieure à 0 K.";
        resultatConversion.textContent = "—";
        return;
    }

    messageErreur.textContent = "";

    let resultat;
    if (categorie === "temperature") {
        resultat = convertirTemperature(valeur, uniteDepart, uniteArrivee);
    } else {
        const donneesCat = DONNEES_CONVERSION[categorie].unites;
        const valeurEnPivot = valeur * donneesCat[uniteDepart].facteur;
        resultat = valeurEnPivot / donneesCat[uniteArrivee].facteur;
    }

    resultatConversion.textContent = `${formaterNombre(valeur)} ${uniteDepart} = ${formaterNombre(resultat)} ${uniteArrivee}`;
}

// Inverse les deux unités sélectionnées
btnInverser.addEventListener("click", () => {
    const temp = selectDepart.value;
    selectDepart.value = selectArrivee.value;
    selectArrivee.value = temp;
    convertir();
});

// Écouteurs d'événements pour mise à jour dynamique
selectCategorie.addEventListener("change", chargerUnites);
inputValeur.addEventListener("input", convertir);
selectDepart.addEventListener("change", convertir);
selectArrivee.addEventListener("change", convertir);

// Initialisation au chargement
chargerUnites();
