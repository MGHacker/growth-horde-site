// Exemples chiffrés des deux formules (illustratifs). TJM du freelance : 500 € HT, exemple donné par Mehdi.
export const EXEMPLE_TJM = {
  tjm: 500,
  jours: 20,
  lignes: [
    { formule: 'Pilotée', detail: 'Growth Consult facture le client', client: '625 € HT par jour, soit 12 500 € HT', freelance: '10 000 € HT (80 %)', gc: '2 500 € HT' },
    { formule: 'Placée', detail: 'Le client signe en direct avec le freelance', client: '10 000 € HT au freelance + 1 000 € HT à Growth Consult, soit 11 000 € HT', freelance: '10 000 € HT (tarif intact)', gc: '1 000 € HT (10 % des factures)' },
    { formule: 'Placée, client ESN', detail: '50 € HT par jour', client: '10 000 € HT au freelance + 1 000 € HT à Growth Consult, soit 11 000 € HT', freelance: '10 000 € HT (tarif intact)', gc: '1 000 € HT (50 € HT × 20 jours)' },
  ],
};

export const EXEMPLE_FORFAIT = {
  montant: 4000,
  jours: 8,
  lignes: [
    { formule: 'Pilotée', detail: 'Growth Consult facture le client', client: '5 000 € HT', freelance: '4 000 € HT (80 %)', gc: '1 000 € HT' },
    { formule: 'Placée', detail: 'Le client signe en direct avec le freelance', client: '4 000 € HT au freelance + 400 € HT à Growth Consult, soit 4 400 € HT', freelance: '4 000 € HT (tarif intact)', gc: '400 € HT (10 % des factures)' },
    { formule: 'Placée, client ESN', detail: '50 € HT par jour prévu au contrat', client: '4 000 € HT au freelance + 400 € HT à Growth Consult, soit 4 400 € HT', freelance: '4 000 € HT (tarif intact)', gc: '400 € HT (50 € HT × 8 jours)' },
  ],
};
