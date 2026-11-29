const API_BASE = "https://www.themealdb.com/api/json/v1/1";

export const CURATED_INDIAN_RECIPES = [
  {
    idMeal: "rb-ind-101",
    strMeal: "Crispy Masala Dosa & Sambar",
    strCategory: "Breakfast",
    strArea: "South Indian",
    diet: "Veg",
    strMealThumb:
      "https://www.themealdb.com/images/media/meals/wyxwsp1486979827.jpg",
    strInstructions:
      "Soak rice, urad dal, and fenugreek seeds, grind into a smooth batter, and ferment.\nPrepare spiced potato masala with onion, green chilli, mustard seeds, and curry leaves.\nSpread batter thin on a hot tawa, add potato filling, fold, and serve hot.",
    ingredients: [
      { name: "Rice", measure: "2 cups" },
      { name: "Urad Dal", measure: "1/2 cup" },
      { name: "Potato", measure: "3 medium" },
      { name: "Onion", measure: "1 large" },
      { name: "Green Chilli", measure: "2" },
      { name: "Curry Leaves", measure: "1 sprig" },
      { name: "Oil", measure: "2 tbsp" },
    ],
  },
  {
    idMeal: "rb-ind-102",
    strMeal: "Soft Idli with Tiffin Sambar",
    strCategory: "Breakfast",
    strArea: "Tamil Nadu",
    diet: "Veg",
    strMealThumb:
      "https://www.themealdb.com/images/media/meals/urqppr1486979942.jpg",
    strInstructions:
      "Pour fermented idli batter into greased idli moulds and steam for 10 to 12 minutes.\nSimmer toor dal with tomato, carrot, sambar masala, and curry leaves.\nServe warm idlis with sambar.",
    ingredients: [
      { name: "Rice", measure: "2 cups" },
      { name: "Urad Dal", measure: "1/2 cup" },
      { name: "Tomato", measure: "2 medium" },
      { name: "Carrot", measure: "1 medium" },
      { name: "Curry Leaves", measure: "1 sprig" },
      { name: "Salt", measure: "to taste" },
    ],
  },
  {
    idMeal: "rb-ind-103",
    strMeal: "Paneer Tomato Masala",
    strCategory: "Lunch",
    strArea: "North Indian",
    diet: "Veg",
    strMealThumb:
      "https://www.themealdb.com/images/media/meals/1550440197.jpg",
    strInstructions:
      "Saute onion, ginger, and garlic, then cook tomato puree with spices.\nAdd milk or curd for creaminess, fold in paneer cubes, and simmer gently.",
    ingredients: [
      { name: "Paneer", measure: "200g" },
      { name: "Tomato", measure: "3 medium" },
      { name: "Onion", measure: "1 medium" },
      { name: "Garlic", measure: "4 cloves" },
      { name: "Ginger", measure: "1 inch" },
      { name: "Milk", measure: "1/4 cup" },
    ],
  },
];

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

export function cleanIngredients(meal) {
  if (!meal) return [];

  if (Array.isArray(meal.ingredients) && meal.ingredients.length > 0) {
    return meal.ingredients.map((item, idx) => ({
      id: `${meal.idMeal || "dish"}-ing-${idx}`,
      name: item.name,
      normalized: normalizeIngredientName(item.name),
      measure: item.measure || "",
      label: item.measure ? `${item.measure} ${item.name}` : item.name,
    }));
  }

  const items = [];
  for (let i = 1; i <= 20; i += 1) {
    const ingredient = meal[`strIngredient${i}`]?.trim();
    const measure = meal[`strMeasure${i}`]?.trim();
    if (ingredient) {
      items.push({
        id: `${meal.idMeal || "dish"}-ing-${i}`,
        name: ingredient,
        normalized: normalizeIngredientName(ingredient),
        measure: measure || "",
        label: measure ? `${measure} ${ingredient}` : ingredient,
      });
    }
  }
  return items;
}

export function inferMealDiet(meal, ingredients = []) {
  if (meal?.diet === "Veg" || meal?.diet === "Non-Veg") {
    return meal.diet;
  }

  const list = ingredients.length > 0 ? ingredients : cleanIngredients(meal);
  const text = `${meal?.strMeal || ""} ${meal?.strCategory || ""} ${list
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
  const recipeIngredients = cleanIngredients(meal);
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

export async function fetchMealDetailsById(idMeal) {
  const curated = CURATED_INDIAN_RECIPES.find(
    (item) => String(item.idMeal) === String(idMeal)
  );
  if (curated) return curated;

  const res = await fetch(
    `${API_BASE}/lookup.php?i=${encodeURIComponent(idMeal || "")}`
  );
  if (!res.ok) throw new Error("Failed to load recipe details");
  const data = await res.json();
  return data.meals?.[0] || null;
}

export async function fetchSurpriseMeal() {
  const res = await fetch(`${API_BASE}/random.php`);
  if (!res.ok) throw new Error("Failed to fetch surprise recipe");
  const data = await res.json();
  return data.meals?.[0] || null;
}

export async function fetchMealsByQueryOrFilter({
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
      const inIng = cleanIngredients(meal).some((ing) =>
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
      if (item?.idMeal) merged.set(item.idMeal, item);
    }
    return Array.from(merged.values());
  }

  if (collection === "Indian & Regional") {
    const res = await fetch(`${API_BASE}/filter.php?a=Indian`);
    const data = res.ok ? await res.json() : { meals: [] };
    const apiIndian = Array.isArray(data.meals) ? data.meals : [];

    const merged = new Map();
    for (const item of [...CURATED_INDIAN_RECIPES, ...apiIndian]) {
      if (item?.idMeal) merged.set(item.idMeal, item);
    }
    return Array.from(merged.values());
  }

  if (collection === "Vegetarian") {
    const res = await fetch(`${API_BASE}/filter.php?c=Vegetarian`);
    const data = res.ok ? await res.json() : { meals: [] };
    const apiVeg = Array.isArray(data.meals) ? data.meals : [];
    const curVeg = CURATED_INDIAN_RECIPES.filter((m) => m.diet === "Veg");

    const merged = new Map();
    for (const item of [...curVeg, ...apiVeg]) {
      if (item?.idMeal) merged.set(item.idMeal, item);
    }
    return Array.from(merged.values());
  }

  if (collection === "Breakfast") {
    const res = await fetch(`${API_BASE}/filter.php?c=Breakfast`);
    const data = res.ok ? await res.json() : { meals: [] };
    const apiBrk = Array.isArray(data.meals) ? data.meals : [];
    const curBrk = CURATED_INDIAN_RECIPES.filter(
      (m) => m.strCategory === "Breakfast"
    );

    const merged = new Map();
    for (const item of [...curBrk, ...apiBrk]) {
      if (item?.idMeal) merged.set(item.idMeal, item);
    }
    return Array.from(merged.values());
  }

  const [seaRes, pastaRes] = await Promise.all([
    fetch(`${API_BASE}/filter.php?c=Seafood`).catch(() => null),
    fetch(`${API_BASE}/filter.php?c=Pasta`).catch(() => null),
  ]);

  const seaData = seaRes?.ok ? await seaRes.json() : { meals: [] };
  const pastaData = pastaRes?.ok ? await pastaRes.json() : { meals: [] };

  const combined = [
    ...CURATED_INDIAN_RECIPES,
    ...(Array.isArray(seaData.meals) ? seaData.meals.slice(0, 4) : []),
    ...(Array.isArray(pastaData.meals) ? pastaData.meals.slice(0, 4) : []),
  ];

  const unique = new Map();
  for (const meal of combined) {
    if (meal?.idMeal) unique.set(meal.idMeal, meal);
  }
  return Array.from(unique.values());
}
