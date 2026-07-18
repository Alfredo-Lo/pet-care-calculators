# pet-care-calculators

Standard veterinary formulas as **pure TypeScript functions**, with zero dependencies:

- 🐕 **Dog age → human years** (adjusted by size — big dogs age faster)
- 🐈 **Cat age → human years**
- 🍽️ **Daily food ration** for dogs (energy needs via RER/MER + grams per day for kibble or homemade food)

**[Live demo →](https://Alfredo-Lo.github.io/pet-care-calculators/)** · These formulas power the free tools at **[kotapet.es/herramientas](https://kotapet.es/herramientas)**.

> ⚠️ Results are orientative. They are not veterinary advice — always confirm with your vet, especially for homemade diets, which need proper formulation beyond calories.

## The formulas

### Age → human years

The old "multiply by 7" rule is wrong. The commonly used veterinary equivalence is:

| Pet years | Human years |
|---|---|
| 0 → 1 | × 15 |
| 1 → 2 | + 9 |
| 2+ | + *factor* per year |

The *factor* depends on species and, for dogs, on size: small ×4, medium ×4.5, large ×5, giant ×5.5. Cats use ×4.

```ts
import { dogAgeToHumanYears, catAgeToHumanYears } from "pet-care-calculators";

dogAgeToHumanYears(3, "large"); // → 29
catAgeToHumanYears(5); // → 36
```

### Daily energy and food ration

Based on the standard **Resting Energy Requirement**:

```
RER (kcal/day) = 70 × weight(kg)^0.75
```

Multiplied by a life-stage factor (puppy <4 months ×3, puppy 4–12 months ×2, senior ×1.4, adult ×1.6 neutered / ×1.8 intact) and an activity factor for adults (low ×0.9, normal ×1, high ×1.25). Grams per day follow from the food's energy density — typically 300–450 kcal/100 g for dry kibble, 120–180 kcal/100 g for cooked homemade recipes.

```ts
import { dailyEnergyRequirement, dailyRationGrams, mealsPerDay } from "pet-care-calculators";

const kcal = dailyEnergyRequirement(12, "adult", { neutered: true, activity: "normal" });
dailyRationGrams(kcal, 350); // → grams of kibble per day
mealsPerDay("adult"); // → 2
```

## Usage

Copy [`src/index.ts`](src/index.ts) into your project (it's a single dependency-free file), or install from GitHub:

```bash
npm install github:Alfredo-Lo/pet-care-calculators
```

## En español

Fórmulas veterinarias estándar como funciones TypeScript puras: edad de perro/gato en años humanos y ración diaria de comida (pienso o casera) según las necesidades energéticas (RER = 70 × peso^0,75). Son las fórmulas que usan las [calculadoras gratuitas de KOTApet](https://kotapet.es/herramientas). Resultados orientativos — consulta siempre con tu veterinario.

## License

[MIT](LICENSE) © [KOTApet](https://kotapet.es)
