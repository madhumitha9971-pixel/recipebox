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

export async function fetchMealDetailsById(idMeal) {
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

  if (cleanSearch) {
    const res = await fetch(
      `${API_BASE}/search.php?s=${encodeURIComponent(cleanSearch)}`
    );
    if (!res.ok) throw new Error("Failed to search TheMealDB");
    const data = await res.json();
    return Array.isArray(data.meals) ? data.meals : [];
  }

  if (collection && collection !== "All") {
    const res = await fetch(
      `${API_BASE}/filter.php?c=${encodeURIComponent(collection)}`
    );
    if (!res.ok) throw new Error("Failed to filter category");
    const data = await res.json();
    return Array.isArray(data.meals) ? data.meals : [];
  }

  const starterTerms = ["chicken", "vegetarian", "pasta", "breakfast"];
  const responses = await Promise.all(
    starterTerms.map((term) =>
      fetch(`${API_BASE}/filter.php?c=${encodeURIComponent(term)}`)
        .then((r) => (r.ok ? r.json() : { meals: [] }))
        .catch(() => ({ meals: [] }))
    )
  );

  const unique = new Map();
  for (const group of responses) {
    for (const meal of Array.isArray(group.meals) ? group.meals : []) {
      if (meal?.idMeal) unique.set(meal.idMeal, meal);
    }
  }
  return Array.from(unique.values());
}
