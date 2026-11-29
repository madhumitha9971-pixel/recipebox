import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import DishStage3D from "./components/DishStage3D";
import RecipePage from "./pages/RecipePage";
import "./App.css";

const SEARCH_URL = "https://www.themealdb.com/api/json/v1/1/search.php?s=";
const RANDOM_URL = "https://www.themealdb.com/api/json/v1/1/random.php";

function getIngredients(meal) {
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

function HomeView({ savedIds, onToggleSave }) {
  const [query, setQuery] = useState("paneer");
  const [meals, setMeals] = useState([]);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchMeals(searchTerm) {
    const cleanTerm = searchTerm.trim();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${SEARCH_URL}${encodeURIComponent(cleanTerm)}`);
      const data = await res.json();
      const results = Array.isArray(data.meals) ? data.meals : [];
      setMeals(results);
      if (results.length > 0) {
        setSelectedMeal(results[0]);
      } else {
        setSelectedMeal(null);
      }
    } catch {
      setError("Could not load recipes from TheMealDB right now.");
      setMeals([]);
      setSelectedMeal(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleSurprise() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(RANDOM_URL);
      const data = await res.json();
      const randomMeal = data.meals?.[0] || null;
      if (randomMeal) {
        setQuery(randomMeal.strMeal);
        setMeals([randomMeal]);
        setSelectedMeal(randomMeal);
      }
    } catch {
      setError("Could not fetch a surprise dish.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMeals("paneer");
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    fetchMeals(query);
  }

  return (
    <main className="page-container">
      <header className="top-bar">
        <Link to="/" className="brand-link">
          RecipeBox
        </Link>
        <span className="saved-pill">Saved: {savedIds.length}</span>
      </header>

      <section className="hero-panel">
        <div className="hero-copy">
          <h1>RecipeBox</h1>
          <p>
            Search real recipes from TheMealDB, open full step-by-step guides,
            and preview dishes in 3D.
          </p>

          <form className="search-row" onSubmit={handleSubmit}>
            <input
              type="text"
              className="search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dishes (e.g., paneer, chicken, pasta)..."
              aria-label="Search dishes"
            />
            <button type="submit" className="btn btn-primary">
              Search
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleSurprise}
            >
              Surprise me
            </button>
          </form>
        </div>

        <div className="stage-box">
          <DishStage3D activeDish={selectedMeal} />
        </div>
      </section>

      {error && <p className="status-msg error-msg">{error}</p>}
      {loading && <p className="status-msg">Loading recipes...</p>}

      {!loading && meals.length === 0 && !error && (
        <p className="status-msg">No meals found for &ldquo;{query}&rdquo;.</p>
      )}

      <section className="recipe-grid">
        {meals.map((meal) => {
          const ingredients = getIngredients(meal);
          const isSaved = savedIds.includes(meal.idMeal);

          return (
            <article
              key={meal.idMeal}
              className={`recipe-card ${
                selectedMeal?.idMeal === meal.idMeal ? "is-selected" : ""
              }`}
              onClick={() => setSelectedMeal(meal)}
            >
              <div className="card-media">
                <img
                  src={meal.strMealThumb}
                  alt={meal.strMeal}
                  className="card-img"
                  loading="lazy"
                />
                {meal.strArea && (
                  <span className="badge-area">{meal.strArea}</span>
                )}
                <button
                  type="button"
                  className={`btn-save ${isSaved ? "saved" : ""}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSave(meal.idMeal);
                  }}
                >
                  {isSaved ? "Saved" : "Save"}
                </button>
              </div>

              <div className="card-body">
                <div className="card-meta">
                  <span className="card-category">
                    {meal.strCategory || "Dish"}
                  </span>
                  <span className="card-ing-count">
                    {ingredients.length} ingredients
                  </span>
                </div>

                <h2 className="card-title">{meal.strMeal}</h2>

                <p className="card-ingredients">
                  {ingredients.slice(0, 5).join(", ")}
                  {ingredients.length > 5
                    ? ` +${ingredients.length - 5} more`
                    : ""}
                </p>

                <Link
                  to={`/recipe/${meal.idMeal}`}
                  state={{ meal }}
                  className="card-link"
                  onClick={(e) => e.stopPropagation()}
                >
                  View Recipe &amp; 3D Plate →
                </Link>
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}

export default function App() {
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const raw = localStorage.getItem("recipebox_saved_ids");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  function handleToggleSave(id) {
    setSavedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        localStorage.setItem("recipebox_saved_ids", JSON.stringify(next));
      } catch {
        // Ignore storage quota issues on mobile browsers
      }
      return next;
    });
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <HomeView savedIds={savedIds} onToggleSave={handleToggleSave} />
          }
        />
        <Route
          path="/recipe/:id"
          element={
            <RecipePage savedIds={savedIds} onToggleSave={handleToggleSave} />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
