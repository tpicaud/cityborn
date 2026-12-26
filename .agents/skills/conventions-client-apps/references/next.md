# Apps Next : export statique

Le frontend et le back-office sont exportés en statique (`output: 'export'`), sans code serveur Next.

- Chaque page charge ses données dans le navigateur ; une donnée publique peut aussi être préchargée au build pour s'afficher avant le JavaScript, tant que la page s'exporte sans elle et la rafraîchit dans le navigateur.
- Un bouton ou un onglet qui ne fait que naviguer rend un lien, utilisable avant le JavaScript ; le clic sur un autre bouton et la saisie dans un champ sont rejoués après l'hydratation.
- Un paramètre de requête se lit avec `useSearchParams()` sous une `Suspense`.
- Une URL à identifiant sert une page sans segment dynamique :
  - la réécriture est déclarée dans `next.config.ts` et `vercel.json`, où celle du payload `.txt` précède celle de la page : sans elle, chaque navigation vers la page la recharge entièrement ;
  - la page lit l'identifiant avec `usePathname()` et le parseur colocalisé avec le constructeur du chemin.
