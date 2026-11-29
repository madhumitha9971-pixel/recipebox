import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { cleanIngredients, fetchMealDetailsById } from "../utils/mealService";

export default function RecipePage({
  savedIds = [],
  onToggleSave,
  onAddGroceryItems,
}) {
  const { id } = useParams();
  const location = useLocation();
  const stateMeal = location.state?.meal || null;
  const hasInstructions = Boolean(stateMeal?.strInstructions);

  const [meal, setMeal] = useState(hasInstructions ? stateMeal : null);
  const [loading, setLoading] = useState(!hasInstructions);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDetail() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchMealDetailsById(id);
        if (!active) return;
        setMeal(data);
        if (!data) {
          setError("Recipe not found.");
        }
      } catch {
        if (!active) return;
        setError("Could not load recipe details.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    if (!hasInstructions || String(stateMeal?.idMeal) !== String(id)) {
      loadDetail();
    } else {
      setMeal(stateMeal);
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [id, hasInstructions, stateMeal]);

  const ingredients = cleanIngredients(meal);
  const isSaved = meal ? savedIds.includes(meal.idMeal) : false;

  return (
    <div className="rb-shell mode-dark">
      <header className="rb-header">
        <div className="rb-header-inner">
          <Link to="/" className="rb-brand">
            <span className="rb-brand-mark" />
            <span>RecipeBox</span>
          </Link>

          {meal && (
            <div className="rb-header-actions">
              <button
                type="button"
                className="rb-chip-btn"
                onClick={() => onAddGroceryItems?.(ingredients)}
              >
                + Grocery
              </button>
              <button
                type="button"
                className="rb-chip-btn"
                onClick={() => onToggleSave?.(meal.idMeal)}
              >
                {isSaved ? "Saved" : "Save"}
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="rb-main">
        {loading && <p className="rb-alert">Loading recipe...</p>}

        {!loading && error && (
          <div className="rb-empty-box">
            <p>{error}</p>
            <Link to="/" className="rb-btn rb-btn-primary">
              Back Home
            </Link>
          </div>
        )}

        {!loading && meal && (
          <article className="rb-detail">
            <img
              src={meal.strMealThumb}
              alt={meal.strMeal}
              className="rb-detail-hero"
            />
            <div className="rb-detail-content">
              <h1 className="rb-title">{meal.strMeal}</h1>
              <h2>Ingredients</h2>
              <ul className="rb-ing-list">
                {ingredients.map((item) => (
                  <li key={item.id}>{item.label}</li>
                ))}
              </ul>
              <h2>Instructions</h2>
              <p className="instructions-text">{meal.strInstructions}</p>
            </div>
          </article>
        )}
      </main>
    </div>
  );
}
