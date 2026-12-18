// Avis clients publiés par Growth Consult (recommandations LinkedIn, avis Google), repris mot pour mot de
// https://growthconsult.net/avis-clients. Ce sont des avis sur Mehdi et Growth Consult, pas sur des membres de la Horde.
export interface Avis { id: string; texte: string; nom: string; role: string }

export const AVIS: Avis[] = [
  { id: 'paoli', texte: "Mehdi est autonome, pro-actif et rigoureux. Le CA a doublé sur les ventes en ligne. Savoir-être et savoir-faire combinés, c'est rare.", nom: 'Aurélia Paoli', role: 'Fondatrice · Beauregard Studio' },
  { id: 'jeanne', texte: 'On a touché un public bien plus large, avec une vraie hausse des engagements et des dons. Une transformation, on est reconnaissants.', nom: 'Jeanne D.', role: 'Cliente · Association' },
  { id: 'sghaier', texte: 'Un growth marketer exceptionnel. Il a proposé une stratégie qui a vraiment contribué à la croissance de notre startup. Inestimable.', nom: 'Riadh Sghaier', role: 'Responsable Marketing · Startup' },
  { id: 'jonathan', texte: "Le coaching growth a été extrêmement bénéfique : stratégie de contenu, vente, plan d'action clair. Des conseils inestimables.", nom: 'Jonathan Y.', role: 'Co-fondateur · YOOJE' },
  { id: 'helene', texte: "De l'expertise, de la passion et des convictions. Avec Mehdi, on n'a pas peur de se lancer. Il mêle théorie et concret avec justesse.", nom: 'Hélène R.', role: 'Traffic Manager · Fortuneo' },
  { id: 'futuka', texte: 'Sa formation SEA mêle théorie, cas pratiques et retours concrets. Clair, pédagogue, engageant. Je recommande vivement.', nom: 'Brandon Futuka', role: 'Traffic Manager SEA/SMA' },
  { id: 'zekraoui', texte: "Mehdi est passionné et sait transmettre son savoir en growth hacking. Un vrai plaisir de l'avoir eu comme intervenant.", nom: 'Sarah Zekraoui', role: 'Product Analyst · LVMH' },
  { id: 'dolat', texte: "Il m'a permis d'y voir plus clair et de reprendre un cap sur la stratégie de mon entreprise. À consulter dans les moments embrumés.", nom: 'Olivier Dolat', role: 'Directeur général · Hérit' },
  { id: 'martina', texte: 'Un grand expert, et un excellent communicant. Il transmet sa passion et ouvre tout un univers. Merci pour ces enseignements.', nom: 'Noemi Martina', role: 'Cheffe de projet digital' },
  { id: 'erwan', texte: "L'un des plus grands experts du Growth Hacking. Intervenant passionné et pédagogue, je le recommande à tout centre de formation.", nom: 'Erwan L.', role: 'Centre de formation' },
];

export const avisById = (ids: string[]) => ids.map((id) => AVIS.find((a) => a.id === id)).filter((a): a is Avis => Boolean(a));
