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

export async function fetchRandomRecipe() {
  return fetchSurpriseMeal();
}

export async function fetchDiscoveryRecipes(options = {}) {
  return fetchMealsByQueryOrFilter(options);
}
