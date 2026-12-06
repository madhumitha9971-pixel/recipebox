import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { usePlanner } from "../context/PlannerContext";

const LOOKUP_URL = "https://www.themealdb.com/api/json/v1/1/lookup.php?i=";

function parseIngredients(meal) {
  if (!meal) return [];
  if (Array.isArray(meal.ingredients) && meal.ingredients.length > 0) {
    return meal.ingredients;
  }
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

export default function RecipePage() {
  const { id } = useParams();
  const location = useLocation();
  const {
    days,
    favourites,
    totalPlannedMeals,
    toggleFavourite,
    addRecipeToDay,
  } = usePlanner();

  const [meal, setMeal] = useState(location.state?.meal || null);
  const [loading, setLoading] = useState(!location.state?.meal);
  const [selectedDay, setSelectedDay] = useState("Mon");
  const [addedBanner, setAddedBanner] = useState("");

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

  const isSaved = meal ? favourites.includes(String(meal.idMeal)) : false;
  const ingredients = parseIngredients(meal);

  function handleAddToPlan(e) {
    e.preventDefault();
    if (!meal) return;

    addRecipeToDay(selectedDay, {
      id: String(meal.idMeal),
      name: meal.strMeal,
      ingredients,
      category: meal.strCategory || "Dish",
      thumb: meal.strMealThumb || "",
    });

    setAddedBanner(`Added "${meal.strMeal}" to ${selectedDay}.`);
  }

  return (
    <div className="app-shell theme-dark">
      <header className="navbar">
        <div className="nav-left-group">
          <Link to="/" className="brand">
            <span className="brand-dot" />
            <span>RecipeBox</span>
          </Link>
          <Link to="/planner" className="nav-link-btn">
            Planner ({totalPlannedMeals})
          </Link>
        </div>

        <div className="nav-actions">
          <span className="pill-badge">♥ {favourites.length} Saved</span>
          {meal && (
            <button
              type="button"
              className="toggle-btn"
              onClick={() => toggleFavourite(meal.idMeal)}
            >
              {isSaved ? "♥ Saved" : "♡ Save"}
            </button>
          )}
        </div>
      </header>

      <main className="main-wrap">
        <div className="subnav-row">
          <Link to="/" className="back-link">
            ← Back to Dishes
          </Link>
          <Link to="/planner" className="back-link">
            Open Weekly Planner →
          </Link>
        </div>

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

              <form className="plan-bar" onSubmit={handleAddToPlan}>
                <label className="plan-select-wrap">
                  <span>Day</span>
                  <select
                    className="select-field"
                    value={selectedDay}
                    onChange={(e) => {
                      setSelectedDay(e.target.value);
                      setAddedBanner("");
                    }}
                  >
                    {days.map((day) => (
                      <option key={day} value={day}>
                        {day}
                      </option>
                    ))}
                  </select>
                </label>

                <button type="submit" className="btn-accent">
                  Add to plan
                </button>

                <Link to="/planner" className="btn-muted link-as-btn">
                  View Planner
                </Link>
              </form>

              {addedBanner && <p className="plan-confirm">{addedBanner}</p>}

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
