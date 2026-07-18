/**
 * pet-care-calculators
 *
 * Pure TypeScript implementations of standard veterinary formulas:
 *  - Pet age → human-equivalent years (dogs by size, cats)
 *  - Daily energy needs (RER/MER) and food ration in grams
 *
 * These are orientative formulas — always confirm with a veterinarian.
 * Extracted from the free tools at https://kotapet.es/herramientas
 */

// ---------------------------------------------------------------------------
// Age calculators
// ---------------------------------------------------------------------------

export type DogSize = "small" | "medium" | "large" | "giant";

/** Per-size aging factor applied from the third year on. Larger dogs age faster. */
export const DOG_SIZE_FACTORS: Record<DogSize, number> = {
  small: 4, // up to 10 kg
  medium: 4.5, // 10–25 kg
  large: 5, // 25–45 kg
  giant: 5.5, // over 45 kg
};

/** Age (in pet years) from which a dog of each size is considered senior. */
export const DOG_SENIOR_FROM: Record<DogSize, number> = {
  small: 10,
  medium: 9,
  large: 8,
  giant: 7,
};

/** Cats age at roughly the same rate as a small dog from year three on. */
export const CAT_FACTOR = 4;

/**
 * Standard veterinary equivalence: the first year ≈ 15 human years, the
 * second adds 9, and every year after that adds a species/size factor.
 */
export function ageToHumanYears(ageYears: number, factor: number): number {
  if (ageYears <= 0) return 0;
  if (ageYears <= 1) return ageYears * 15;
  if (ageYears <= 2) return 15 + (ageYears - 1) * 9;
  return 24 + (ageYears - 2) * factor;
}

export function dogAgeToHumanYears(ageYears: number, size: DogSize = "medium"): number {
  return ageToHumanYears(ageYears, DOG_SIZE_FACTORS[size]);
}

export function catAgeToHumanYears(ageYears: number): number {
  return ageToHumanYears(ageYears, CAT_FACTOR);
}

export type LifeStage = "puppy" | "adult" | "mature" | "senior";

export function dogLifeStage(ageYears: number, size: DogSize = "medium"): LifeStage {
  if (ageYears < 1) return "puppy";
  if (ageYears >= DOG_SENIOR_FROM[size]) return "senior";
  return "adult";
}

export function catLifeStage(ageYears: number): LifeStage {
  if (ageYears < 1) return "puppy";
  if (ageYears >= 11) return "senior";
  if (ageYears >= 7) return "mature";
  return "adult";
}

// ---------------------------------------------------------------------------
// Food / energy calculator
// ---------------------------------------------------------------------------

export type DogFoodStage = "puppy_under_4m" | "puppy_4_12m" | "adult" | "senior";
export type ActivityLevel = "low" | "normal" | "high";

/** Activity multipliers. Only applied to adults/seniors — puppy factors already include it. */
export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  low: 0.9,
  normal: 1,
  high: 1.25,
};

/**
 * Resting Energy Requirement (kcal/day) — the standard veterinary formula
 * RER = 70 × weight(kg)^0.75
 */
export function restingEnergyRequirement(weightKg: number): number {
  if (!(weightKg > 0)) return 0;
  return 70 * Math.pow(weightKg, 0.75);
}

export interface DailyEnergyOptions {
  neutered?: boolean; // default true; only affects adults
  activity?: ActivityLevel; // default "normal"; only affects adults/seniors
}

/**
 * Maintenance Energy Requirement (kcal/day): RER multiplied by a life-stage
 * factor (puppies ×3 or ×2, senior ×1.4, adult ×1.6 neutered / ×1.8 intact)
 * and, for adults and seniors, an activity factor.
 */
export function dailyEnergyRequirement(
  weightKg: number,
  stage: DogFoodStage,
  { neutered = true, activity = "normal" }: DailyEnergyOptions = {},
): number {
  const rer = restingEnergyRequirement(weightKg);
  const stageFactor =
    stage === "puppy_under_4m" ? 3 :
    stage === "puppy_4_12m" ? 2 :
    stage === "senior" ? 1.4 :
    neutered ? 1.6 : 1.8;
  const isPuppy = stage === "puppy_under_4m" || stage === "puppy_4_12m";
  const activityFactor = isPuppy ? 1 : ACTIVITY_FACTORS[activity];
  return rer * stageFactor * activityFactor;
}

/**
 * Daily ration in grams given the energy density of the food.
 * Dry kibble is typically 300–450 kcal/100 g; cooked homemade recipes are far
 * less dense (120–180 kcal/100 g) because of their water content.
 */
export function dailyRationGrams(dailyKcal: number, kcalPer100g: number): number {
  if (!(dailyKcal > 0) || !(kcalPer100g > 0)) return 0;
  return (dailyKcal / kcalPer100g) * 100;
}

/** Recommended number of meals per day by life stage. */
export function mealsPerDay(stage: DogFoodStage): number {
  if (stage === "puppy_under_4m") return 4;
  if (stage === "puppy_4_12m") return 3;
  return 2;
}
