const BASE_V1 = "https://www.themealdb.com/api/json/v1/1";

const CATEGORY_ENDPOINT_MAP = {
  "All recipes": null,
  Vegetarian: "Vegetarian",
  Vegan: "Vegan",
  Chicken: "Chicken",
  Seafood: "Seafood",
  Breakfast: "Breakfast",
  Desserts: "Dessert",
  Pasta: "Pasta",
  Starter: "Starter",
  Side: "Side",
  Miscellaneous: "Miscellaneous",
};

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

export async function fetchMealsByQueryOrFilter({
  query = "",
  category = "All recipes",
  area = "All",
}) {
  const cleanQuery = query.trim();

  if (cleanQuery) {
    const res = await fetch(
      `${BASE_V1}/search.php?s=${encodeURIComponent(cleanQuery)}`
    );
    if (!res.ok) throw new Error("Failed to search meals");
    const data = await res.json();
    return Array.isArray(data.meals) ? data.meals : [];
  }

  if (area && area !== "All") {
    const res = await fetch(
      `${BASE_V1}/filter.php?a=${encodeURIComponent(area)}`
    );
    if (!res.ok) throw new Error("Failed to filter by cuisine");
    const data = await res.json();
    return Array.isArray(data.meals) ? data.meals : [];
  }

  const mappedCategory = CATEGORY_ENDPOINT_MAP[category];
  if (mappedCategory) {
    const res = await fetch(
      `${BASE_V1}/filter.php?c=${encodeURIComponent(mappedCategory)}`
    );
    if (!res.ok) throw new Error("Failed to filter by category");
    const data = await res.json();
    return Array.isArray(data.meals) ? data.meals : [];
  }

  // Default "All recipes" view with no search term: pull varied categories
  const [vegData, seaData, desData, brkData] = await Promise.all([
    fetch(`${BASE_V1}/filter.php?c=Vegetarian`).then((r) => r.json()),
    fetch(`${BASE_V1}/filter.php?c=Seafood`).then((r) => r.json()),
    fetch(`${BASE_V1}/filter.php?c=Dessert`).then((r) => r.json()),
    fetch(`${BASE_V1}/filter.php?c=Breakfast`).then((r) => r.json()),
  ]);

  const combined = [
    ...(Array.isArray(vegData.meals) ? vegData.meals.slice(0, 3) : []),
    ...(Array.isArray(seaData.meals) ? seaData.meals.slice(0, 3) : []),
    ...(Array.isArray(desData.meals) ? desData.meals.slice(0, 3) : []),
    ...(Array.isArray(brkData.meals) ? brkData.meals.slice(0, 3) : []),
  ];

  const uniqueById = new Map();
  for (const meal of combined) {
    if (meal?.idMeal) uniqueById.set(meal.idMeal, meal);
  }
  return Array.from(uniqueById.values());
}

export async function fetchMealDetailsById(idMeal) {
  const res = await fetch(
    `${BASE_V1}/lookup.php?i=${encodeURIComponent(idMeal)}`
  );
  if (!res.ok) throw new Error("Failed to load recipe details");
  const data = await res.json();
  return data.meals?.[0] || null;
}

export async function fetchSurpriseMeal() {
  const res = await fetch(`${BASE_V1}/random.php`);
  if (!res.ok) throw new Error("Failed to fetch random recipe");
  const data = await res.json();
  return data.meals?.[0] || null;
}
