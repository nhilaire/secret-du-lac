// Every player-facing string of the screens lives in a dictionary, French first (the reference). Components never
// inline text: they read `t` from useI18n(). The story texts (lines, dialogues, notebook) are in src/content.
// Tone: tu. Texts are written with plain spaces and normalised by `f` (no-break spaces before : ; ! ? and in « »).
import { typo as f } from '../content/typo';

export const fr = {
  common: {
    yes: 'Oui',
    no: 'Non',
    close: 'Fermer',
  },
  consent: {
    title: 'Avant de commencer',
    body: f(
      "Tu peux nous aider à améliorer le jeu en partageant des statistiques anonymes : chapitres terminés, énigmes résolues, plantages. Aucun nom, aucun identifiant, aucune publicité. Tu pourras changer d'avis dans les paramètres.",
    ),
    accept: 'Accepter',
    refuse: 'Refuser',
  },
  home: {
    title: f('Bruguières : Le Secret du Lac'),
    new: 'Nouvelle partie',
    continue: 'Continuer',
    settings: 'Paramètres',
    about: 'À propos',
    confirmNew: f("Tu as une partie en cours. Recommencer l'aventure depuis le début ?"),
  },
  intro: {
    next: 'Suite',
    start: f("C'est parti !"),
  },
  verb: {
    look: 'Regarder',
    take: 'Prendre',
    use: 'Utiliser',
    talk: 'Parler',
  },
  game: {
    useWith: (item: string) => `Utiliser ${item} avec…`,
    map: 'Carte',
    notebook: 'Carnet',
    pause: 'Pause',
    morePage: "Suite de l'inventaire",
  },
  map: {
    title: 'Bruguières',
    here: 'Tu es ici.',
    goThere: (place: string) => f(`${place} : touche encore pour y aller.`),
    pick: 'Touche un lieu de la carte.',
  },
  notebook: {
    goals: 'Objectifs',
    clues: 'Indices',
    noClue: "Aucun indice pour l'instant.",
  },
  pause: {
    title: 'Pause',
    resume: 'Reprendre',
    quit: "Quitter vers l'accueil",
  },
  padlock: {
    up: (wheel: number) => `Molette ${wheel}, chiffre suivant`,
    down: (wheel: number) => `Molette ${wheel}, chiffre précédent`,
  },
  cabinet: {
    drawer: (n: number) => `Tiroir ${n}`,
  },
  chapter: {
    done: 'Chapitre terminé',
    time: (h: number, min: number) => f(`Temps de jeu : ${h > 0 ? `${h} h ${String(min).padStart(2, '0')} min` : `${min} min`}`),
    next: "Continuer l'aventure",
  },
  end: {
    total: (h: number, min: number) => f(`Temps de jeu total : ${h > 0 ? `${h} h ${String(min).padStart(2, '0')} min` : `${min} min`}`),
    next: "Retour à l'accueil",
  },
  rings: {
    bell: { l: 'Grosse cloche', m: 'Cloche moyenne', s: 'Petite cloche' },
  },
  // « À propos ». The story comes from the discovery brief (docs/BRIEF.md, "Story (About screen)"), quoted in the PRD.
  about: {
    title: 'À propos',
    storyTitle: "L'histoire de ce jeu",
    story: [
      f(
        "J'ai créé ce jeu pour retrouver le plaisir des jeux d'aventure de mon enfance : fouiller partout, combiner des objets improbables et rire des répliques absurdes et des méchants ridicules. J'ai voulu que cette aventure se passe dans des lieux bien réels de Bruguières, pour qu'on puisse la prolonger en se promenant.",
      ),
    ],
    authorTitle: "Un mot de l'auteur",
    author: [
      'Un jeu fait par un développeur indépendant passionné.',
      f("Il a été imaginé et programmé sur mon temps libre, sans prétention. Il est donc perfectible et sans doute pas exempt de bugs : merci d'avance pour ton indulgence."),
      f("L'histoire et les personnages sont inventés. Toute ressemblance avec des personnes réelles serait une coïncidence."),
    ],
    dataTitle: 'Tes données',
    data: [f("Aucun compte, aucune publicité. Des statistiques anonymes ne sont envoyées que si tu l'as accepté, et tu peux changer d'avis dans les paramètres.")],
    version: (version: string) => `Version ${version}`,
    back: 'Retour',
  },
  settings: {
    title: 'Paramètres',
    language: 'Langue',
    languageAuto: 'Automatique',
    sound: 'Sons',
    stats: 'Statistiques anonymes',
    statsHelp: f("Aide à corriger les bugs et à améliorer le jeu. Aucune donnée personnelle n'est envoyée."),
    restart: f("Recommencer l'aventure"),
    confirmRestart: f("Recommencer l'aventure depuis le début ? La partie en cours sera effacée."),
    back: 'Retour',
  },
  errors: {
    title: 'Oups',
    body: 'Un problème est survenu. Relance le jeu.',
    retry: 'Réessayer',
  },
} as const;
