const API_BASE = "https://www.themealdb.com/api/json/v1/1";

export function cleanIngredients(meal) {
  if (!meal) return [];

  const items = [];
  for (let i = 1; i <= 20; i += 1) {
    const ingredient = meal[`strIngredient${i}`]?.trim();
    const measure = meal[`strMeasure${i}`]?.trim();
    if (ingredient) {
      items.push({
        id: `${meal.idMeal || "dish"}-ing-${i}`,
        name: ingredient,
        measure: measure || "",
        label: measure ? `${measure} ${ingredient}` : ingredient,
      });
    }
  }
  return items;
}

export function extractNormalizedIngredients(meal) {
  return cleanIngredients(meal);
}

export function inferMealDiet(meal) {
  const text = `${meal?.strCategory || ""} ${meal?.strArea || ""} ${
    meal?.strMeal || ""
  } ${meal?.strInstructions || ""}`.toLowerCase();

  const nonVegKeywords = [
    "chicken",
    "beef",
    "pork",
    "lamb",
    "mutton",
    "fish",
    "salmon",
    "tuna",
    "prawn",
    "shrimp",
    "crab",
    "bacon",
    "ham",
    "egg",
    "anchovy",
  ];

  return nonVegKeywords.some((word) => text.includes(word))
    ? "Non-Veg"
    : "Veg";
}

export async function fetchMealDetailsById(idMeal) {
  if (!idMeal) return null;
  const res = await fetch(
    `${API_BASE}/lookup.php?i=${encodeURIComponent(String(idMeal))}`
  );
  if (!res.ok) {
    throw new Error("Failed to load recipe details");
  }
  const data = await res.json();
  return Array.isArray(data.meals) ? data.meals[0] || null : null;
}

export async function fetchSurpriseMeal() {
  const res = await fetch(`${API_BASE}/random.php`);
  if (!res.ok) {
    throw new Error("Failed to fetch surprise recipe");
  }
  const data = await res.json();
  return Array.isArray(data.meals) ? data.meals[0] || null : null;
}

export async function fetchRandomRecipe() {
  return fetchSurpriseMeal();
}

export async function fetchMealsByQueryOrFilter({
  searchQuery = "",
  collection = "All",
}) {
  const cleanSearch = searchQuery.trim();

  if (cleanSearch) {
    const res = await fetch(
      `${API_BASE}/search.php?s=${encodeURIComponent(cleanSearch)}`
    );
    if (!res.ok) {
      throw new Error("Failed to search recipes");
    }
    const data = await res.json();
    return Array.isArray(data.meals) ? data.meals : [];
  }

  if (collection && collection !== "All") {
    const res = await fetch(
      `${API_BASE}/filter.php?c=${encodeURIComponent(collection)}`
    );
    if (!res.ok) {
      throw new Error("Failed to filter category");
    }
    const data = await res.json();
    return Array.isArray(data.meals) ? data.meals : [];
  }

  const starterCategories = ["Chicken", "Vegetarian", "Pasta", "Breakfast"];
  const responses = await Promise.all(
    starterCategories.map((category) =>
      fetch(`${API_BASE}/filter.php?c=${encodeURIComponent(category)}`)
        .then((r) => (r.ok ? r.json() : { meals: [] }))
        .catch(() => ({ meals: [] }))
    )
  );

  const uniqueMeals = new Map();
  for (const group of responses) {
    const list = Array.isArray(group?.meals) ? group.meals : [];
    for (const meal of list) {
      if (meal?.idMeal) {
        uniqueMeals.set(meal.idMeal, meal);
      }
    }
  }
  return Array.from(uniqueMeals.values());
}

export async function fetchDiscoveryRecipes(options = {}) {
  return fetchMealsByQueryOrFilter(options);
}
