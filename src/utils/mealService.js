import { CURATED_INDIAN_RECIPES } from "../data/indianRecipes";

const API_BASE = "https://www.themealdb.com/api/json/v1/1";

const SYNONYM_GROUPS = [
  ["curd", "yogurt", "yoghurt", "dahi"],
  ["tomato", "tomatoes"],
  ["onion", "onions", "shallot", "shallots"],
  ["potato", "potatoes", "aloo"],
  ["egg", "eggs"],
  ["coriander", "cilantro", "dhania"],
  ["chilli", "chili", "chillies", "chilies"],
  ["prawn", "prawns", "shrimp", "shrimps"],
];

export function normalizeIngredientName(raw = "") {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  for (const group of SYNONYM_GROUPS) {
    if (
      group.some((variant) => cleaned === variant || cleaned.includes(variant))
    ) {
      return group[0];
    }
  }

  if (cleaned.endsWith("ies") && cleaned.length > 4) {
    return `${cleaned.slice(0, -3)}y`;
  }
  if (cleaned.endsWith("s") && !cleaned.endsWith("ss") && cleaned.length > 3) {
    return cleaned.slice(0, -1);
  }
  return cleaned;
}

export function extractNormalizedIngredients(meal) {
  if (!meal) return [];

  if (Array.isArray(meal.ingredients) && meal.ingredients.length > 0) {
    return meal.ingredients.map((item, idx) => ({
      id: `${meal.idMeal}-ing-${idx}`,
      name: item.name,
      normalized: normalizeIngredientName(item.name),
      measure: item.measure || "",
      label: item.measure ? `${item.measure} ${item.name}` : item.name,
    }));
  }

  const list = [];
  for (let i = 1; i <= 20; i += 1) {
    const ing = meal[`strIngredient${i}`]?.trim();
    const measure = meal[`strMeasure${i}`]?.trim();
    if (ing) {
      list.push({
        id: `${meal.idMeal}-ing-${i}`,
        name: ing,
        normalized: normalizeIngredientName(ing),
        measure: measure || "",
        label: measure ? `${measure} ${ing}` : ing,
      });
    }
  }
  return list;
}

export function inferMealDiet(meal, ingredients) {
  if (meal?.diet === "Veg" || meal?.diet === "Non-Veg") {
    return meal.diet;
  }

  const text = `${meal?.strMeal || ""} ${meal?.strCategory || ""} ${ingredients
    .map((i) => i.name)
    .join(" ")}`.toLowerCase();

  const nonVegTerms = [
    "chicken",
    "beef",
    "pork",
    "lamb",
    "mutton",
    "fish",
    "salmon",
    "tuna",
    "shrimp",
    "prawn",
    "bacon",
    "ham",
    "egg",
    "turkey",
    "duck",
    "crab",
  ];

  return nonVegTerms.some((term) => new RegExp(`\\b${term}s?\\b`).test(text))
    ? "Non-Veg"
    : "Veg";
}

export function scoreFridgeMatch(meal, fridgeIngredients = []) {
  const recipeIngredients = extractNormalizedIngredients(meal);
  const normalizedFridge = fridgeIngredients
    .map((item) => normalizeIngredientName(item))
    .filter(Boolean);

  if (normalizedFridge.length === 0) {
    return {
      ingredients: recipeIngredients,
      availableIngredients: [],
      missingIngredients: recipeIngredients,
      matchedCount: 0,
      matchPercent: 0,
    };
  }

  const availableIngredients = recipeIngredients.filter((ing) =>
    normalizedFridge.some(
      (fridgeItem) =>
        ing.normalized.includes(fridgeItem) ||
        fridgeItem.includes(ing.normalized)
    )
  );

  const missingIngredients = recipeIngredients.filter(
    (ing) => !availableIngredients.some((avail) => avail.id === ing.id)
  );

  const denominator = Math.max(recipeIngredients.length, 1);
  const matchPercent = Math.round(
    (availableIngredients.length / denominator) * 100
  );

  return {
    ingredients: recipeIngredients,
    availableIngredients,
    missingIngredients,
    matchedCount: availableIngredients.length,
    matchPercent,
  };
}

export async function fetchDiscoveryRecipes({
  searchQuery = "",
  collection = "All",
}) {
  const cleanSearch = searchQuery.trim();
  const lowerSearch = cleanSearch.toLowerCase();

  if (cleanSearch) {
    const localMatches = CURATED_INDIAN_RECIPES.filter((meal) => {
      const inTitle = meal.strMeal.toLowerCase().includes(lowerSearch);
      const inCategory = (meal.strCategory || "")
        .toLowerCase()
        .includes(lowerSearch);
      const inArea = (meal.strArea || "").toLowerCase().includes(lowerSearch);
      const inIng = extractNormalizedIngredients(meal).some((ing) =>
        ing.normalized.includes(normalizeIngredientName(cleanSearch))
      );
      return inTitle || inCategory || inArea || inIng;
    });

    const res = await fetch(
      `${API_BASE}/search.php?s=${encodeURIComponent(cleanSearch)}`
    );
    if (!res.ok) throw new Error("Failed to search TheMealDB");
    const data = await res.json();
    const apiMeals = Array.isArray(data.meals) ? data.meals : [];

    const merged = new Map();
    for (const item of [...localMatches, ...apiMeals]) {
      merged.set(item.idMeal, item);
    }
    return Array.from(merged.values());
  }

  if (collection === "Indian & Regional") {
    const res = await fetch(`${API_BASE}/filter.php?a=Indian`);
    const apiIndian = res.ok ? (await res.json()).meals || [] : [];

    const merged = new Map();
    for (const item of [...CURATED_INDIAN_RECIPES, ...apiIndian]) {
      merged.set(item.idMeal, item);
    }
    return Array.from(merged.values());
  }

  if (collection === "Vegetarian") {
    const vegRes = await fetch(`${API_BASE}/filter.php?c=Vegetarian`);
    const vegData = vegRes.ok ? await vegRes.json() : { meals: [] };
    const apiVeg = Array.isArray(vegData.meals) ? vegData.meals : [];
    const curVeg = CURATED_INDIAN_RECIPES.filter((m) => m.diet === "Veg");

    const merged = new Map();
    for (const item of [...curVeg, ...apiVeg]) {
      merged.set(item.idMeal, item);
    }
    return Array.from(merged.values());
  }

  if (collection === "Breakfast") {
    const brkRes = await fetch(`${API_BASE}/filter.php?c=Breakfast`);
    const brkData = brkRes.ok ? await brkRes.json() : { meals: [] };
    const apiBrk = Array.isArray(brkData.meals) ? brkData.meals : [];
    const curBrk = CURATED_INDIAN_RECIPES.filter(
      (m) => m.strCategory === "Breakfast"
    );

    const merged = new Map();
    for (const item of [...curBrk, ...apiBrk]) {
      merged.set(item.idMeal, item);
    }
    return Array.from(merged.values());
  }

  if (collection === "Seafood") {
    const res = await fetch(`${API_BASE}/filter.php?c=Seafood`);
    if (!res.ok) throw new Error("Failed to load seafood recipes");
    const data = await res.json();
    return Array.isArray(data.meals) ? data.meals : [];
  }

  if (collection === "Desserts") {
    const desRes = await fetch(`${API_BASE}/filter.php?c=Dessert`);
    const desData = desRes.ok ? await desRes.json() : { meals: [] };
    const apiDes = Array.isArray(desData.meals) ? desData.meals : [];
    const curDes = CURATED_INDIAN_RECIPES.filter(
      (m) => m.strCategory === "Desserts"
    );

    const merged = new Map();
    for (const item of [...curDes, ...apiDes]) {
      merged.set(item.idMeal, item);
    }
    return Array.from(merged.values());
  }

  const [seaRes, pastaRes] = await Promise.all([
    fetch(`${API_BASE}/filter.php?c=Seafood`),
    fetch(`${API_BASE}/filter.php?c=Pasta`),
  ]);

  const seaData = seaRes.ok ? await seaRes.json() : { meals: [] };
  const pastaData = pastaRes.ok ? await pastaRes.json() : { meals: [] };

  const combined = [
    ...CURATED_INDIAN_RECIPES,
    ...(Array.isArray(seaData.meals) ? seaData.meals.slice(0, 4) : []),
    ...(Array.isArray(pastaData.meals) ? pastaData.meals.slice(0, 4) : []),
  ];

  const unique = new Map();
  for (const meal of combined) {
    unique.set(meal.idMeal, meal);
  }
  return Array.from(unique.values());
}

export async function fetchFullRecipeById(idMeal) {
  const curated = CURATED_INDIAN_RECIPES.find(
    (item) => String(item.idMeal) === String(idMeal)
  );
  if (curated) return curated;

  const res = await fetch(
    `${API_BASE}/lookup.php?i=${encodeURIComponent(idMeal)}`
  );
  if (!res.ok) throw new Error("Failed to fetch full recipe");
  const data = await res.json();
  return data.meals?.[0] || null;
}

export async function fetchRandomRecipe() {
  const res = await fetch(`${API_BASE}/random.php`);
  if (!res.ok) throw new Error("Failed to fetch random recipe");
  const data = await res.json();
  return data.meals?.[0] || null;
}
