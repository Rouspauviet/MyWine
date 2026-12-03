# Skills de design tiers (branche `design`)

Copiés tels quels, relus avant ajout (pas de hook, pas d'appel réseau dans les scripts).

| Skill | Source | Version | Licence |
|---|---|---|---|
| frontend-design | github.com/anthropics/skills | main, 2026-12-03 | voir LICENSE.txt |
| ui-ux-pro-max | github.com/nextlevelbuilder/ui-ux-pro-max-skill (`.claude/skills/ui-ux-pro-max`, sans `scripts/tests`) | main, 2026-12-03 | MIT |
| design-taste-frontend | github.com/Leonxlnx/taste-skill, `skills/taste-skill-v1` au commit précédant f6831c5 | v1 | MIT |
| redesign-existing-projects | même dépôt, `skills/redesign-skill` | idem | MIT |
| minimalist-ui | même dépôt, `skills/minimalist-skill` | idem | MIT |

Écarté : la version actuelle de taste-skill (2.5) — générateur de sites vitrines (40 Mo),
avec un hook qui exécute un script Node à chaque fin de tour.

À ignorer pour MyWine : les images de remplacement en ligne (picsum, unsplash) et les polices
chargées depuis un CDN — l'app doit marcher hors ligne et ne rien appeler à l'extérieur.
