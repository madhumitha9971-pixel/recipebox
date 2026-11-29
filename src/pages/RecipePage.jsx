import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { cleanIngredients, fetchMealDetailsById } from "../utils/mealService";

export default function RecipePage({
  savedIds = [],
  onToggleSave,
  onAddGroceryItems,
  onAddGrocery,
}) {
  const { id } = useParams();
  const location = useLocation();
  const initialMeal = location.state?.meal || null;
  const hasFullDetails = Boolean(initialMeal?.strInstructions);

  const [meal, setMeal] = useState(hasFullDetails ? initialMeal : null);
  const [loading, setLoading] = useState(!hasFullDetails);
  const [errorMsg, setErrorMsg] = useState("");
  const [servings, setServings] = useState(2);

  useEffect(() => {
    let active = true;

    async function loadDetail() {
      setLoading(true);
      setErrorMsg("");
      try {
        const fullMeal = await fetchMealDetailsById(id);
        if (!active) return;
        setMeal(fullMeal);
        if (!fullMeal) {
          setErrorMsg("No recipe found for this dish.");
        }
      } catch {
        if (!active) return;
        setErrorMsg("Could not load recipe details from TheMealDB.");
      } finally {
        if (active) setLoading(false);
      }
    }

    if (!hasFullDetails || String(initialMeal?.idMeal) !== String(id)) {
      loadDetail();
    } else {
      setMeal(initialMeal);
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [id, hasFullDetails, initialMeal]);

  const ingredients = cleanIngredients(meal);
  const isSaved = meal ? savedIds.includes(meal.idMeal) : false;

  const steps = (meal?.strInstructions || "")
    .split(/\r?\n|\.\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 6);

  function handleAddIngredients() {
    if (typeof onAddGroceryItems === "function") {
      onAddGroceryItems(ingredients);
    } else if (typeof onAddGrocery === "function") {
      onAddGrocery(ingredients);
    }
  }

  return (
    <div className="rb-shell mode-dark">
      <header className="rb-header">
        <div className="rb-header-inner">
          <Link to="/" className="rb-brand">
            <span className="rb-brand-mark" />
            <span>RecipeBox</span>
          </Link>

          <div className="rb-header-actions">
            {meal && (
              <>
                <button
                  type="button"
                  className="rb-chip-btn"
                  onClick={handleAddIngredients}
                >
                  + Add All to Grocery
                </button>
                <button
                  type="button"
                  className="rb-chip-btn"
                  onClick={() => onToggleSave?.(meal.idMeal)}
                >
                  {isSaved ? "Saved" : "Save"}
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="rb-main">
        {loading && <p className="rb-alert">Loading recipe details...</p>}
        {!loading && errorMsg && (
          <div className="rb-empty-box">
            <p>{errorMsg}</p>
            <Link to="/" className="rb-btn rb-btn-primary">
              Back to Recipes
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
              <span className="rb-eyebrow">
                {meal.strArea || "Global"} • {meal.strCategory || "Recipe"}
              </span>
              <h1 className="rb-title">{meal.strMeal}</h1>

              <div className="rb-servings-bar">
                <span>Servings:</span>
                {[1, 2, 4].map((count) => (
                  <button
                    key={count}
                    type="button"
                    className={`rb-pill ${
                      servings === count ? "is-selected" : ""
                    }`}
                    onClick={() => setServings(count)}
                  >
                    {count}x
                  </button>
                ))}
              </div>

              <h2>Ingredients ({ingredients.length})</h2>
              <ul className="rb-ing-list">
                {ingredients.map((item) => (
                  <li key={item.id}>
                    {item.measure ? `${item.measure} (${servings}x) ` : ""}
                    <strong>{item.name}</strong>
                  </li>
                ))}
              </ul>

              <h2>Step-by-Step Instructions</h2>
              <ol className="rb-steps-list">
                {steps.map((step, idx) => (
                  <li key={`${meal.idMeal}-step-${idx}`}>{step}</li>
                ))}
              </ol>
            </div>
          </article>
        )}
      </main>
    </div>
  );
}
