// Le seul fichier à modifier avant la mise en ligne. Ensuite : node build.mjs
export default {
  brand: "Viaponte",
  publicEmail: "",                        // ex. "contact@viaponte.fr", seulement quand la boîte existe. Vide = lien Contact par formulaire
  email: "will.galera05@gmail.com",       // destinataire ; jamais affiché, sauf dans l'écran de secours si un envoi échoue
  // Après l'activation, FormSubmit fournit un alias : mets-le ici pour ne plus exposer l'adresse
  // dans l'URL d'envoi, ex. "https://formsubmit.co/ajax/ton-alias"
  formEndpoint: "https://formsubmit.co/ajax/will.galera05@gmail.com",
  siteUrl: "",                            // ex. "https://viaponte.fr" (active hreflang, canonical et image de partage)
  whatsapp: "",                           // ex. "33612345678" (affiche un lien WhatsApp si rempli)
  referralPct: 10,                        // part de la commission encaissée reversée au parrain
  // Preuves réelles uniquement. Tant que c'est vide, l'accueil montre un exemple marqué « fictif ».
  avgDelay: "",                           // ex. "3 j", une fois mesuré sur de vraies demandes
  replyTime: "",                          // ex. "sous 48 h", seulement si tu le tiens
  testimonial: null,                      // ex. { quote: ["fr", "en", "pt"], name: "Prénom N.", detail: "Lyon" } (avec accord écrit)
  owner: "",                              // OBLIGATOIRE : nom + statut
  siret: "",                              // OBLIGATOIRE
  address: "",                            // OBLIGATOIRE
};
