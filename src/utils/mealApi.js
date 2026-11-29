const API_BASE = "https://www.themealdb.com/api/json/v1/1";

export function cleanMealData(raw) {
  if (!raw) return null;

  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const name = raw[`strIngredient${i}`]?.trim();
    const measure = raw[`strMeasure${i}`]?.trim();

    if (name) {
      ingredients.push({
        id: `${raw.idMeal}-ing-${i}`,
        name,
        measure: measure || "As needed",
        thumb: `https://www.themealdb.com/images/ingredients/${encodeURIComponent(name)}-Small.png`,
      });
    }
  }

  const steps = (raw.strInstructions || "")
    .split(/\r?\n+/)
    .map((line) => line.replace(/^step\s*\d+[:.-]?\s*/i, "").trim())
    .filter((line) => line.length > 2);

  return {
    id: raw.idMeal,
    name: raw.strMeal,
    category: raw.strCategory || "General",
    area: raw.strArea || "International",
    image: raw.strMealThumb,
    youtube: raw.strYoutube || "",
    ingredients,
    steps,
  };
}

export async function fetchRecipesBySearch(query) {
  const response = await fetch(`${API_BASE}/search.php?s=${encodeURIComponent(query)}`);
  if (!response.ok) {
    throw new Error("Could not connect to TheMealDB. Please check your internet and try again.");
  }
  const data = await response.json();
  if (!data.meals) {
    return [];
  }
  return data.meals.map(cleanMealData);
}

export async function fetchRecipeById(id) {
  const response = await fetch(`${API_BASE}/lookup.php?i=${encodeURIComponent(id)}`);
  if (!response.ok) {
    throw new Error("Could not load recipe details.");
  }
  const data = await response.json();
  if (!data.meals || !data.meals[0]) {
    return null;
  }
  return cleanMealData(data.meals[0]);
}

export async function fetchRandomRecipe() {
  const response = await fetch(`${API_BASE}/random.php`);
  if (!response.ok) {
    throw new Error("Could not pick a surprise recipe right now.");
  }
  const data = await response.json();
  if (!data.meals || !data.meals[0]) {
    return null;
  }
  return cleanMealData(data.meals[0]);
}
