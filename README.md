# Quiz Permis B

Application web interactive pour s'entraîner aux **100 questions officielles** de vérification du permis B (DSR/BRPCE, 1er janvier 2018).

## Fonctionnalités

- **Mode Examen** — Entre les 2 derniers chiffres du compteur kilométrique (comme le jour J) et réponds aux 3 sous-questions : vérification véhicule, sécurité routière, premiers secours
- **Mode Entraînement** — Choisis le nombre de questions (5, 10, 20, 50 ou toutes) avec tirage aléatoire
- **Flashcards** — Affiche la question, révèle la réponse, auto-évalue toi
- **Score détaillé** — Résultat par catégorie (VI/VE, QSER, 1ers secours)
- **Historique** — Scores sauvegardés localement avec stats (moyenne, meilleur score)
- **Questions neutralisées** — Gestion automatique selon le décret 2023-1152

## Raccourcis clavier

| Touche | Action |
|--------|--------|
| `Espace` | Révéler la réponse |
| `→` | Bon |
| `←` | Pas bon |

## Stack technique

- [Vue 3](https://vuejs.org/) — Composition API, `<script setup>`
- [Vite](https://vite.dev/) — Build tool
- [Tailwind CSS](https://tailwindcss.com/) — Styling
- TypeScript
- Pas de dépendance runtime externe

## Développement

```bash
# Installer les dépendances
npm install

# Lancer en dev (parse le markdown + démarre Vite)
npm run dev

# Build production
npm run build

# Parser le markdown seul
npm run parse
```

## Structure

```
scripts/
  parse-questions.ts     # Parse base.md → questions.json (build-time)
src/
  components/            # Composants Vue (HomeScreen, FlashCard, etc.)
  composables/           # Logique réutilisable (useQuiz, useHistory, etc.)
  data/                  # questions.json (généré, gitignored)
  types/                 # Interfaces TypeScript
base.md                  # Banque de questions officielle (source)
```

## Source des questions

Les questions proviennent de la **banque officielle de la Délégation à la Sécurité Routière** (DSR/BRPCE), mise à jour au 1er janvier 2018, avec les neutralisations du décret 2023-1152.

## License

MIT
