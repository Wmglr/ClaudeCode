// Le seul fichier à modifier avant la mise en ligne. Ensuite : node build.mjs
export default {
  brand: "Viaponte",
  email: "will.galera05@gmail.com",       // affiché sur le site + destinataire des formulaires
  // Après l'activation, FormSubmit fournit un alias : mets-le ici pour ne plus exposer l'adresse
  // dans l'URL d'envoi, ex. "https://formsubmit.co/ajax/ton-alias"
  formEndpoint: "https://formsubmit.co/ajax/will.galera05@gmail.com",
  siteUrl: "",                            // ex. "https://viaponte.fr" (active hreflang, canonical et image de partage)
  whatsapp: "",                           // ex. "33612345678" (affiche un lien WhatsApp si rempli)
  referralPct: 10,                        // part de la commission encaissée reversée au parrain
  owner: "",                              // OBLIGATOIRE : nom + statut
  siret: "",                              // OBLIGATOIRE
  address: "",                            // OBLIGATOIRE
};
