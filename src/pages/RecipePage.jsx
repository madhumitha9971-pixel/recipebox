import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

const LOOKUP_URL = "https://www.themealdb.com/api/json/v1/1/lookup.php?i=";

function parseIngredients(meal) {
  if (!meal) return [];
  const list = [];
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`]?.trim();
    const measure = meal[`strMeasure${i}`]?.trim();
    if (ing) {
      list.push(measure ? `${measure} ${ing}` : ing);
    }
  }
  return list;
}

export default function RecipePage({ savedIds, onToggleSave }) {
  const { id } = useParams();
  const location = useLocation();
  const [meal, setMeal] = useState(location.state?.meal || null);
  const [loading, setLoading] = useState(!location.state?.meal);

  useEffect(() => {
    if (meal && String(meal.idMeal) === String(id)) return;
    let active = true;

    async function loadMeal() {
      setLoading(true);
      try {
        const res = await fetch(`${LOOKUP_URL}${encodeURIComponent(id)}`);
        const data = await res.json();
        if (active) {
          setMeal(data.meals?.[0] || null);
        }
      } catch {
        if (active) setMeal(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadMeal();
    return () => {
      active = false;
    };
  }, [id, meal]);

  const isSaved = meal ? savedIds.includes(meal.idMeal) : false;
  const ingredients = parseIngredients(meal);

  return (
    <div className="app-shell theme-dark">
      <header className="navbar">
        <Link to="/" className="brand">
          <span className="brand-dot" />
          <span>← Back to RecipeBox</span>
        </Link>
        {meal && (
          <button
            type="button"
            className="toggle-btn"
            onClick={() => onToggleSave(meal.idMeal)}
          >
            {isSaved ? "♥ Saved" : "♡ Save Recipe"}
          </button>
        )}
      </header>

      <main className="main-wrap">
        {loading && <p className="feedback">Loading recipe details...</p>}
        {!loading && !meal && (
          <p className="feedback">
            Recipe not found. <Link to="/">Go back home</Link>
          </p>
        )}
        {!loading && meal && (
          <article className="detail-card">
            <img
              src={meal.strMealThumb}
              alt={meal.strMeal}
              className="detail-img"
            />
            <div className="detail-body">
              <span className="eyebrow">
                {meal.strArea || "Kitchen"} • {meal.strCategory || "Dish"}
              </span>
              <h1 className="hero-title">{meal.strMeal}</h1>

              <h2>Ingredients</h2>
              <ul className="ing-list">
                {ingredients.map((item, index) => (
                  <li key={`${item}-${index}`}>{item}</li>
                ))}
              </ul>

              <h2>Cooking Instructions</h2>
              <p className="instructions-text">{meal.strInstructions}</p>
            </div>
          </article>
        )}
      </main>
    </div>
  );
}
