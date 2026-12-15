<p align="center"><img src="assets/app-icon.png" width="96" alt="Icône CookNote" /></p>

# CookNote — recettes, liste de courses et carnet de cuisine

Application mobile pour les étudiants qui cuisinent avec un petit budget : catalogue de recettes embarqué,
recettes personnelles, liste de courses générée depuis les ingrédients et carnet de cuisine illustré.

> **100 % locale** : aucun backend, aucun appel réseau (`fetch`, `axios`… sont absents du code).
> Le catalogue est un fichier JSON intégré à l'app ; comptes, favoris, recettes, liste de courses, carnet et thème
> sont stockés sur le téléphone avec **MMKV**.

| | |
|---|---|
| **Type de projet** | **React Native CLI** 0.83 (Nouvelle architecture) — pas d'Expo |
| **Langage** | TypeScript strict (`strict`, `noUncheckedIndexedAccess`), aucun `any`, aucun `@ts-ignore` |
| **Navigation** | **React Navigation 7** (native-stack + bottom-tabs) |
| **État** | Zustand 5 + middleware `persist` + MMKV 4 (`createJSONStorage`) |
| **Natif** | VisionCamera 4 (photo + QR), react-native-image-picker (galerie), react-native-bootsplash, react-native-quick-crypto (hash), @dr.pogodin/react-native-fs (copie des photos) |

## Sommaire
1. [Installation et lancement](#installation-et-lancement)
2. [Fonctionnalités](#fonctionnalités)
3. [Architecture](#architecture)
4. [Choix techniques](#choix-techniques)
5. [Tests et qualité](#tests-et-qualité)
6. [Captures d'écran](#captures-décran)
7. [Git et répartition des tâches](#git-et-répartition-des-tâches)

## Installation et lancement

Prérequis : Node ≥ 20, JDK 17, Android SDK (API 36, NDK 27), un émulateur ou un téléphone Android en mode développeur.

```bash
git clone https://github.com/ahmadmaaloul/cooknote.git
cd cooknote
npm install

# Terminal 1 : Metro
npm start
# Terminal 2 : compilation + installation sur l'appareil
npm run android
```

Générer l'APK de démonstration :

```bash
cd android
./gradlew assembleRelease          # Windows : gradlew.bat assembleRelease
# → android/app/build/outputs/apk/release/app-release.apk
```

Commandes utiles : `npm test` (Jest), `npx tsc --noEmit` (vérification TypeScript), `npm run lint` (ESLint).

**QR codes de test** : chaque recette a un QR `cooknote://recipe/{id}` (ex. `cooknote://recipe/r-001`).
Ouvrez une recette → bouton **QR** pour l'afficher, puis scannez-le depuis **Carnet → Nouvelle entrée → Scanner un QR**.
Un identifiant inconnu (ex. `cooknote://recipe/r-999`) affiche « Recette inconnue ».

## Fonctionnalités

### Partie publique
- **Bootsplash natif** affiché jusqu'à la fin de la réhydratation des stores depuis MMKV.
- **Inscription** locale : nom, email, mot de passe (≥ 8 caractères) + confirmation, validation champ par champ,
  email déjà utilisé signalé. Le mot de passe est **hashé (PBKDF2-SHA256 + sel aléatoire)** avec `react-native-quick-crypto`.
- **Connexion** : message générique « Identifiants incorrects. », bouton Afficher / Masquer le mot de passe.
- **Session persistée** : un utilisateur connecté arrive directement dans la partie privée.

### Partie privée — 4 onglets
| Onglet | Contenu |
|---|---|
| 🧭 **Découvrir** (Stack : Découvrir → Catégorie → Détail) | Recette du jour (`getRandom()`) + « Tirer une autre recette », grille des catégories (`FlatList` 2 colonnes), recherche avec **debounce 400 ms** sur titres et ingrédients, filtres difficulté / durée max, états chargement / vide / erreur + **Réessayer** |
| 📖 **Mes recettes** (Stack : Liste → Formulaire → Détail) | Segments *Favoris* / *Créées par moi*, formulaire de création / modification (`Omit<Recipe, 'id'>`) avec listes dynamiques d'ingrédients et d'étapes, photo caméra ou galerie, validation (≥ 1 ingrédient, ≥ 1 étape, quantités > 0), suppression avec `Alert` |
| 🛒 **Courses** | `SectionList` regroupée par recette, cocher / décocher, supprimer les cochés, tout vider, compteur « x / y articles achetés » calculé par sélecteurs Zustand |
| 📸 **Carnet** (Stack : Carnet → Nouvelle entrée → Détail) | Entrée = photo (VisionCamera ou galerie) + date + note 1–5 + commentaire ; recette choisie dans une liste (`Modal`) ou par **scan QR** (écran ouvert en modale), gestion d'un identifiant inconnu et du refus de permission caméra (message + lien vers les réglages) |

**Détail recette** : image, catégorie, difficulté, durée, ingrédients, étapes, sélecteur 1 à 8 personnes
(quantités recalculées par `scaleQuantity`), ❤️ favori, « Ajouter à ma liste de courses ».

**Profil** (bouton 👤 du header) : nom, thème clair / sombre (Context API, persisté), statistiques
(favoris, recettes créées, plats réalisés, note moyenne), réglage **« Simuler des erreurs »** (1 requête sur 3 échoue),
déconnexion et **suppression du compte et de toutes ses données** (bonus).

### Bonus réalisés
- ✅ **QR code de partage** d'une recette (`react-native-qrcode-svg`) — bouton **QR** sur le détail.
- ✅ **Fusion des ingrédients identiques** dans la liste de courses (vue « Fusionnée » + fusion automatique quand on ajoute deux fois la même recette).
- ✅ **Export / import** des recettes personnelles en **fichier JSON** (validé par `isRecipe` à l'import).
- ✅ **Tests unitaires** : `scaleQuantity`, validateurs, garde `isRecipe`, repository, `useShoppingStore`, `useAuthStore`.
- ✅ Suppression du compte et de ses données.

## Architecture

```
src/
├── App.tsx                 Providers (SafeArea, Theme, Navigation) + attente de réhydratation / bootsplash
├── components/
│   ├── atoms/              AppText, Button, Input, Badge, IconButton, Chip, RecipeImage
│   ├── molecules/          FormField, PasswordField, SearchBar, RecipeCard, CategoryTile, RatingStars,
│   │                       ServingsStepper, SegmentedControl, StateView, ShoppingItemRow, SettingRow, StatTile
│   ├── organisms/          Header, RecipeList, CategoryGrid, FilterBar, IngredientsEditor, StepsEditor,
│   │                       PhotoPicker, CameraCaptureModal, CameraPermissionGate, RecipePickerModal
│   └── templates/          AppLayout (zone sûre, barre d'état, header, clavier, défilement)
├── screens/                auth/ discover/ recipe/ myRecipes/ shopping/ journal/ scan/ share/ profile/
├── navigation/             RootNavigator, AuthStack, AppTabs, stacks, types.ts (ParamList typées)
├── repositories/           recipeRepository.ts (seul accès au JSON), errors.ts (RecipeNotFoundError…)
├── store/                  storage.ts (adaptateur MMKV), useAuthStore, useRecipesStore, useFavoritesStore,
│                           useShoppingStore, useJournalStore, useSettingsStore, hydration.ts
├── hooks/                  useDebounce, useCurrentUser, useFavorites, useShopping, useJournal, useRecipeForm,
│                           useCameraAccess, useStoresHydrated, useProfileStats, useAccountActions, useRecipeTransfer
├── theme/                  couleurs clair / sombre, espacements, typographie, ThemeContext (useTheme)
├── types/                  Recipe, Ingredient, Category, Difficulty, User, ShoppingItem, JournalEntry…
└── utils/                  scaleQuantity.ts, validators.ts, guards.ts, password.ts, photoStorage.ts, qrCode.ts…
assets/data/recipes.json    25 recettes réparties dans 5 catégories
```

**Flux de données** : `écran → hook / sélecteur → store Zustand → repository (catalogue JSON) ou persist (MMKV)`.
Les écrans n'importent jamais le JSON ni MMKV.

```
RootNavigator (Stack)
├── Auth (Stack)  : Login, Register                       ← pas de session
└── Main (Tabs)                                            ← session active
    ├── DiscoverTab  (Stack) : Discover → Category → RecipeDetail
    ├── MyRecipesTab (Stack) : MyRecipes → RecipeForm → RecipeDetail
    ├── ShoppingTab  (Stack) : ShoppingList
    └── JournalTab   (Stack) : Journal → JournalNewEntry → JournalEntryDetail
    + Profile (push) · ScanQr (modal) · ShareRecipe (modal)
```

## Choix techniques

- **React Native CLI plutôt qu'Expo** : bonifié au barème, accès direct aux projets natifs (icône adaptative,
  bootsplash, permissions caméra) et modules natifs (VisionCamera, MMKV Nitro, quick-crypto).
- **React Navigation plutôt qu'Expo Router** : Expo Router suppose Expo ; avec un projet CLI, React Navigation est
  le standard. Il apporte des `ParamList` typées (`navigation/types.ts`), des stacks imbriqués dans des onglets et des
  écrans en `presentation: 'modal'`, et le flux public / privé se fait en rendant conditionnellement `Auth` ou `Main`
  selon la session du store.
- **Repository en Promises** (délai 300–800 ms) : l'UI est écrite comme pour une vraie source de données
  (états chargement / erreur, retry, réponses hors ordre ignorées pour la recherche). Le JSON est validé par la garde
  `isRecipe(value: unknown): value is Recipe` : un fichier, même écrit par nous, peut être corrompu ou évoluer.
- **Séparation par utilisateur** : chaque store persiste un `ByUser<T> = Record<userId, T>` ; deux comptes sur le même
  téléphone ne partagent rien, et la suppression d'un compte efface ses entrées dans chaque store.
- **Sélecteurs + `useShallow`** : les composants s'abonnent à une tranche précise de l'état ; `useShallow` évite un
  re-rendu quand un sélecteur renvoie un nouvel objet de même contenu (ex. `{ purchased, total }`).
- **Valeurs dérivées** : compteur d'articles achetés, nombre de favoris, note moyenne et nombre de plats réalisés
  sont calculés par des sélecteurs, jamais stockés.
- **Réhydratation** : `store/hydration.ts` attend `persist.hasHydrated()` / `persist.onFinishHydration()` de chaque
  store avant d'afficher la navigation et d'appeler `BootSplash.hide()`.
- **Photos** : la caméra et la galerie renvoient des fichiers temporaires ; elles sont copiées dans
  `DocumentDirectoryPath/photos` et l'URI `file://` définitive est persistée → elles s'affichent après redémarrage.
- **Limites de l'authentification locale** : le hash protège le mot de passe si les données MMKV sont lues, mais
  tout reste sur l'appareil (pas de récupération de compte, pas de vraie sécurité face à un appareil compromis) ;
  MMKV ne remplace pas une base de données de production.

## Tests et qualité

```bash
npm test            # 7 suites, 32 tests
npx tsc --noEmit    # 0 erreur en mode strict
```

Vérifications du cahier des charges : aucun `fetch` / `axios`, aucun `any` ni `@ts-ignore`,
aucun import de MMKV ou du JSON depuis `screens/` ou `components/`.

## Captures d'écran

Voir le dossier [`docs/screenshots`](docs/screenshots).

## Git et répartition des tâches

- Une branche par fonctionnalité (`feature/…`, `test/…`, `refactor/…`, `docs/…`), fusionnée dans `main` par
  `merge --no-ff` ; branches conservées sur GitHub.
- Messages au format **Conventional Commits** (`feat:`, `fix:`, `refactor:`, `style:`, `docs:`, `chore:`, `test:`).
- `.gitignore` : `node_modules/`, dossiers de build, keystores, fichiers `.env`, APK/AAB.

| Membre | Tâches |
|---|---|
| Ahmed Maaloul (@ahmadmaaloul) | Mise en place du projet, design system, données et repository, stores Zustand, authentification, navigation, Découvrir, Mes recettes, Courses, Carnet, natif, bonus, tests, README |
| *Binôme* | *À compléter* |
