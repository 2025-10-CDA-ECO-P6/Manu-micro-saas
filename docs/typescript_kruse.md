# TypeScript dans Kruse — aide-mémoire

> Document de révision pour l'oral du CDA. Chaque notion est illustrée par du **vrai code du projet**.
> Il s'enrichit à chaque ticket : les notions apparaissent dans l'ordre où elles ont été utilisées.

---

## 0. Pourquoi TypeScript ? (la question que le jury posera)

TypeScript, c'est du **JavaScript + des types**. Le navigateur ou l'iPhone n'exécutent jamais du TypeScript : il est **compilé en JavaScript**, et les types disparaissent. Leur seul rôle est de **trouver les erreurs avant l'exécution**, pendant qu'on écrit le code.

```ts
const prenom: string = 'Thomas';
prenom.toUpperCase(); // OK
prenom.toFixed(2);    // ❌ erreur dès l'écriture : toFixed n'existe pas sur une string
```

**Argument pour Kruse** : le mobile et le serveur échangent des données (utilisateur, sorties, tokens). Si le serveur renomme un champ, TypeScript signale **immédiatement** tous les endroits du mobile qui l'utilisent, au lieu d'un bug découvert par un rider en pleine sortie.

**Réponse courte pour le jury** :
> « TypeScript sécurise le contrat entre l'API et l'application : les erreurs de type sont détectées à la compilation, pas en production. Comme le même langage est utilisé des deux côtés, les schémas de validation Zod et les types qui en découlent sont partagés. »

**Comment on vérifie** : `npm run typecheck` (commande `tsc --noEmit` : vérifie les types sans produire de fichier). Lancée aussi par la CI.

---

## 1. Annoter un type : `variable: Type`

On écrit le type après `:`. Les types de base : `string`, `number`, `boolean`.

```ts
function Field({ label }: { label: string }) { … }   // label doit être une chaîne
```

**L'inférence** : la plupart du temps, on n'écrit **pas** le type, TypeScript le devine.

```ts
const STORAGE_KEY = 'kruse.theme-preference'; // TypeScript sait que c'est une string
```

> Règle Kruse : on annote les **paramètres de fonctions** et les **props**, on laisse TypeScript deviner le reste.

📍 `mobile/src/app/index.tsx`, `mobile/src/providers/theme-provider.tsx`

---

## 2. Le type « union » : une liste fermée de valeurs

```ts
export type ThemePreference = 'system' | 'light' | 'dark';
```

Le `|` se lit « ou ». Une variable de type `ThemePreference` ne peut valoir **que** l'une de ces 3 chaînes :

```ts
setPreference('dark');   // OK
setPreference('noir');   // ❌ erreur : 'noir' n'est pas une ThemePreference
```

C'est l'équivalent d'un **enum** : en Prisma on a `enum Role { RIDER ADMIN }`, côté TypeScript on aura `'RIDER' | 'ADMIN'`.

📍 `mobile/src/providers/theme-provider.tsx`

---

## 3. `interface` : décrire la forme d'un objet

```ts
interface ThemeContextValue {
  preference: ThemePreference;
  colorScheme: ColorScheme;
  setPreference: (preference: ThemePreference) => void;
}
```

- Chaque ligne = une propriété et son type.
- `(preference: ThemePreference) => void` est le **type d'une fonction** : elle reçoit une préférence et ne renvoie rien (`void`).

Tout composant qui lit le contexte sait exactement ce qu'il reçoit, et l'éditeur propose l'autocomplétion.

> `type` ou `interface` ? Les deux décrivent un objet. Convention Kruse : `interface` pour les objets, `type` pour les unions (`'a' | 'b'`) et les types calculés.

📍 `mobile/src/providers/theme-provider.tsx`

---

## 4. Typer les props d'un composant React

Un composant React est une fonction qui reçoit un objet `props`. On type cet objet :

```tsx
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <Text>{label}</Text>;
}

<Field label="Nom de la balade"><TextInput /></Field>   // OK
<Field><TextInput /></Field>                            // ❌ erreur : label manquant
```

`children` (ce qu'on met entre les balises, ici le `<TextInput />`) a le type `React.ReactNode` : texte, composant, liste…

📍 `mobile/src/app/index.tsx`

---

## 5. `as const` : figer des valeurs

```ts
export const ACCENT = '#F29C38' as const;
```

Sans `as const`, le type de `ACCENT` est `string` (n'importe quelle chaîne). Avec, son type est exactement `'#F29C38'` et l'objet devient **en lecture seule** : impossible de modifier la palette par erreur.

📍 `mobile/src/constants/theme.ts`

---

## 6. Déduire un type d'une valeur : `keyof typeof`

```ts
export const palette = { light: { … }, dark: { … } } as const;
export type ColorScheme = keyof typeof palette;   // = 'light' | 'dark'
```

À lire de droite à gauche :
1. `typeof palette` → « le type de l'objet palette »
2. `keyof` → « la liste de ses clés » → `'light' | 'dark'`

**Intérêt** : une seule source de vérité. Si on ajoute un thème à `palette`, le type `ColorScheme` se met à jour tout seul.

📍 `mobile/src/constants/theme.ts`

---

## 7. `Record<Clé, Valeur>` : un objet « dictionnaire » complet

```ts
const LABELS: Record<ThemePreference, string> = {
  system: 'Système',
  light: 'Clair',
  dark: 'Sombre',
};
```

« Un objet dont **chaque** `ThemePreference` a un libellé `string` ». Si on oublie `dark`, TypeScript le signale. Si on ajoute une 4ᵉ préférence au type, TypeScript signale ici le libellé manquant.

📍 `mobile/src/app/index.tsx`

---

## 8. Les génériques `<…>` : préciser ce que contient un outil

```ts
const [preference, setPreferenceState] = useState<ThemePreference>('system');
const ThemeContext = createContext<ThemeContextValue | null>(null);
```

`useState` et `createContext` fonctionnent avec n'importe quel type. Les chevrons `<…>` disent lequel :
- `useState<ThemePreference>` : ce state ne contiendra qu'une préférence valide.
- `createContext<ThemeContextValue | null>` : le contexte vaut soit l'objet décrit, soit `null` (avant le Provider).

> Pense aux génériques comme au type d'un tableau : `string[]` = « tableau de chaînes ». `useState<number>` = « state qui contient un nombre ».

📍 `mobile/src/providers/theme-provider.tsx`

---

## 9. `null` et le rétrécissement (narrowing)

```ts
const context = useContext(ThemeContext);       // type : ThemeContextValue | null
if (!context) {
  throw new Error('useThemePreference doit être utilisé dans un <ThemeProvider>');
}
return context;                                 // type : ThemeContextValue (null exclu)
```

Avec le mode **strict** (activé dans Kruse), TypeScript refuse qu'on utilise une valeur qui peut être `null` sans l'avoir vérifiée. Après le `if`, il sait que `context` n'est plus `null` : c'est le **narrowing** (rétrécissement du type).

C'est la protection contre l'erreur la plus fréquente en JavaScript : `Cannot read properties of null`.

📍 `mobile/src/providers/theme-provider.tsx`

---

## 10. `as` : forcer un type (à utiliser avec prudence)

```ts
(Object.keys(LABELS) as ThemePreference[]).map(…)
```

`Object.keys` renvoie toujours `string[]`. Ici on **sait** que les clés sont des `ThemePreference`, alors on le dit à TypeScript avec `as`.

⚠️ `as` désactive la vérification : TypeScript nous croit sur parole. À réserver aux cas où l'on est sûr. Exemple où on **vérifie avant** :

```ts
if (saved && PREFERENCES.includes(saved as ThemePreference)) { … }
```

📍 `mobile/src/app/index.tsx`, `mobile/src/providers/theme-provider.tsx`

---

## 11. Import de types : `import { type X }`

```ts
import { useThemePreference, type ThemePreference } from '@/providers/theme-provider';
```

Le mot `type` indique qu'on importe **seulement un type** : il disparaît à la compilation, rien n'est chargé à l'exécution.

L'alias `@/` pointe vers `mobile/src/` (configuré dans `tsconfig.json`) : `@/providers/theme-provider` au lieu de `../../providers/theme-provider`.

---

## 12. Les fichiers `.d.ts` : déclarer des types sans code

```ts
// mobile/nativewind-env.d.ts
/// <reference types="nativewind/types" />
declare module '*.css';
```

Un fichier `.d.ts` ne contient **que des déclarations** :
- la première ligne ajoute la prop `className` aux composants React Native (fournie par NativeWind) ;
- `declare module '*.css'` autorise `import '@/global.css'`, que TypeScript ne sait pas lire seul.

---

## 13. `tsconfig.json` : la configuration du compilateur

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "paths": { "@/*": ["./src/*"] }
  }
}
```

- `extends` : reprend la configuration recommandée par Expo.
- `strict: true` : le niveau de vérification le plus élevé (notamment la gestion de `null`, voir §9). **À citer au jury** : c'est un choix de qualité.
- `paths` : l'alias `@/`.

---

## 14. Prop optionnelle : `?`

```tsx
interface ScreenHeaderProps {
  title: string;
  subtitle?: string; // peut être absent : son type est `string | undefined`
}
```

`<ScreenHeader title="Messages" />` est valide. TypeScript oblige ensuite à vérifier que `subtitle` existe avant de l'afficher (`subtitle ? <Text>…</Text> : null`).

📍 `mobile/src/components/screen-header.tsx`

---

## 15. Type « intersection » : `A & B`

```tsx
type PrimaryButtonProps = PressableProps & { label: string };
```

Le bouton accepte **toutes** les props d'un `Pressable` (`onPress`, `disabled`…) **et** un `label`. On réutilise un type existant au lieu de tout réécrire. Avec `...pressableProps`, on transmet le reste au `Pressable`.

📍 `mobile/src/components/primary-button.tsx`

---

## 16. Routes typées : `Href`

Avec `typedRoutes` (activé dans `app.json`), Expo Router génère la liste de toutes les routes de l'app. Le type `Href` n'accepte que ces routes :

```tsx
router.push('/sign-in');  // OK : le fichier (public)/sign-in.tsx existe
router.push('/signin');   // ❌ erreur de compilation : cette route n'existe pas
```

Une faute de frappe dans un lien est détectée **avant** de lancer l'app. Les routes sont centralisées dans `ROUTES` ; celles qui ont un paramètre sont des fonctions :

```ts
ride: (id: string) => ({ pathname: '/ride/[id]', params: { id } }) as const,
```

Côté écran, on lit le paramètre en indiquant sa forme avec un générique : `useLocalSearchParams<{ id: string }>()`.

📍 `mobile/src/constants/routes.ts`, `mobile/src/app/ride/[id].tsx`

---

## 17. Utiliser les types d'une bibliothèque

Les bibliothèques fournissent leurs propres types. Dans la barre d'onglets :

```tsx
import { type LucideIcon } from 'lucide-react-native';
import { type ColorValue } from 'react-native';

function icon(Icon: LucideIcon) {
  function TabBarIcon({ color }: { color: ColorValue }) { … }
  return TabBarIcon;
}
```

`LucideIcon` désigne « n'importe quelle icône Lucide ». `ColorValue` est le type des couleurs de React Native : il est plus large que `string`. Au départ, j'avais écrit `color: string` ; TypeScript l'a refusé, parce que la navigation peut fournir autre chose qu'une chaîne. Le compilateur a trouvé l'incohérence avant l'exécution.

📍 `mobile/src/app/(tabs)/_layout.tsx`

---

## 18. Décrire le contrat de l'API : `interface`, `extends`, `T | null`

Les réponses de l'API sont décrites par des types. Si l'API change, TypeScript signale tous les endroits de l'app à adapter.

```ts
export interface User {
  id: string;
  avatar: string | null; // toujours présent, mais peut être vide
  role: 'RIDER' | 'ADMIN'; // union de littéraux : seulement ces deux valeurs
}

export interface AuthResponse extends Tokens { // reprend accessToken et refreshToken
  user: User;
  tokenType: 'Bearer';
}
```

`extends` construit une interface à partir d'une autre. Différence avec `?` (section 14) : `avatar?: string` veut dire « le champ peut manquer », `avatar: string | null` veut dire « le champ est là, sa valeur peut être vide ».

📍 `mobile/src/types/auth.ts`

---

## 19. `async` et `Promise<T>`

Une fonction `async` renvoie toujours une promesse : un résultat qui arrivera plus tard. `Promise<T>` dit ce qu'on obtiendra.

```ts
async me(): Promise<User> {
  const { data } = await api.get<{ user: User }>('/auth/me');
  return data.user;
}
```

`api.get<{ user: User }>` est un générique (section 8) : il indique à Axios la forme de `data`. Attention, c'est une promesse faite au compilateur, pas une vérification : si l'API renvoyait autre chose, TypeScript ne le verrait pas à l'exécution.

📍 `mobile/src/services/auth-api.ts`

---

## 20. `unknown` dans un `catch`

Ce qu'attrape un `catch` peut être n'importe quoi (une erreur réseau, une chaîne, `undefined`…). TypeScript le type `unknown` : on ne peut rien en lire tant qu'on n'a pas vérifié sa nature.

```ts
export function toDisplayableError(error: unknown): DisplayableError {
  if (!isAxiosError(error)) return { … };   // rétrécissement (section 9)
  if (!error.response) return { … };        // ici, error est une AxiosError
  const body = error.response.data?.error;
}
```

`unknown` est la version sûre de `any` : `any` désactive les vérifications, `unknown` les impose.

📍 `mobile/src/lib/api-error.ts`

---

## 21. Une classe d'erreur et `instanceof`

```ts
export class SessionExpiredError extends Error { … }

if (refreshError instanceof SessionExpiredError) { /* déconnexion */ }
```

`instanceof` est un rétrécissement : il distingue « la session est finie » (on déconnecte) de « le réseau a coupé » (on garde la session).

📍 `mobile/src/lib/api-client.ts`

---

## 22. Des états impossibles rendus impossibles

```ts
export type AuthStatus = 'restoring' | 'signedIn' | 'signedOut';
```

Avec deux booléens (`isLoading`, `isSignedIn`), on pourrait écrire l'état absurde « en chargement ET connecté ». Avec une union, une seule valeur est possible à la fois.

📍 `mobile/src/providers/auth-provider.tsx`

---

## 23. Déduire les types d'un schéma Zod : `z.input` et `z.output`

Le schéma Zod décrit les règles une seule fois ; TypeScript en déduit les types.

```ts
export type SignInInput = z.input<typeof signInSchema>;   // ce que l'utilisateur tape
export type SignInValues = z.output<typeof signInSchema>; // après .trim().toLowerCase()

useForm<SignInInput, unknown, SignInValues>({ resolver: zodResolver(signInSchema) });
```

Les deux types peuvent différer : une transformation peut changer la valeur, voire son type. `z.infer` est un raccourci pour `z.output`.

📍 `mobile/src/validators/auth.ts`

---

## 24. Générique contraint : `<T extends FieldValues>` et `Path<T>`

Le champ de formulaire fonctionne avec n'importe quel formulaire, tout en vérifiant les noms de champs.

```tsx
export function FormTextField<T extends FieldValues>({ control, name }: {
  control: Control<T>;
  name: Path<T>;
}) { … }

<FormTextField control={control} name="email" />  // ✅
<FormTextField control={control} name="emial" />  // ❌ erreur de compilation
```

`extends` limite ce que `T` peut être (ici : un objet de valeurs de formulaire). `Path<T>` liste les noms de champs de `T`. TypeScript déduit `T` tout seul à partir de `control`.

📍 `mobile/src/components/form-text-field.tsx`

---

## 25. `Omit<Type, Clés>` : retirer des propriétés

```ts
type FormTextFieldProps<T> = Omit<TextInputProps, 'value' | 'onChangeText'> & { … };
```

Le champ accepte toutes les props d'un `TextInput` sauf `value` et `onChangeText`, que React Hook Form gère : impossible de les passer par erreur.

---

## À venir (tickets suivants)

| Ticket | Notions |
|---|---|
| KS-80 Migration du serveur | Types Express (`Request`, `Response`), extension de `req.user`, types générés par Prisma |
