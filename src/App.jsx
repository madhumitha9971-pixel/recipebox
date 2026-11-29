import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";
import { fetchRecipesBySearch, fetchRandomRecipe } from "./utils/mealApi";
import RecipeCard from "./components/RecipeCard";
import RecipePage from "./pages/RecipePage";
import "./App.css";

function HomeView({ savedIds, onToggleSave }) {
  const [searchInput, setSearchInput] = useState("paneer");
  const [currentQuery, setCurrentQuery] = useState("paneer");
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pickingRandom, setPickingRandom] = useState(false);
  const navigate = useNavigate();

  const loadRecipes = async (term) => {
    const cleanTerm = term.trim();
    if (!cleanTerm) return;
    setLoading(true);
    setError("");
    setCurrentQuery(cleanTerm);

    try {
      const data = await fetchRecipesBySearch(cleanTerm);
      setMeals(data);
    } catch (err) {
      setError(err.message || "Something went wrong while fetching recipes.");
      setMeals([]);
    } finally {
      setLoading(false);
    }
  };

  // Default search on initial load
  useEffect(() => {
    loadRecipes("paneer");
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadRecipes(searchInput);
  };

  const handleSurpriseMe = async () => {
    setPickingRandom(true);
    setError("");
    try {
      const randomMeal = await fetchRandomRecipe();
      if (randomMeal?.id) {
        navigate(`/recipe/${randomMeal.id}`);
      }
    } catch (err) {
      setError(err.message || "Could not load a surprise recipe.");
    } finally {
      setPickingRandom(false);
    }
  };

  return (
    <main className="home-main">
      <section className="search-hero">
        <h1>RecipeBox</h1>
        <p className="subtitle">
          Search real recipes from TheMealDB, open full step-by-step guides, and preview dishes in 3D.
        </p>

        <form onSubmit={handleSearchSubmit} className="search-form">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search a dish (e.g., paneer, chicken, pasta)..."
          />
          <button type="submit" className="btn-primary">
            Search
          </button>
          <button
            type="button"
            className="btn-surprise"
            onClick={handleSurpriseMe}
            disabled={pickingRandom}
          >
            {pickingRandom ? "Finding..." : "Surprise me"}
          </button>
        </form>
      </section>

      {loading && <p className="status-text">Loading recipes from TheMealDB...</p>}

      {!loading && error && (
        <div className="center-msg error-card">
          <p>{error}</p>
          <button type="button" className="btn-primary" onClick={() => loadRecipes(currentQuery)}>
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && meals.length === 0 && (
        <div className="center-msg">
          <p>No recipes found for "{currentQuery}".</p>
        </div>
      )}

      {!loading && !error && meals.length > 0 && (
        <section className="grid-layout">
          {meals.map((meal) => (
            <RecipeCard
              key={meal.id}
              meal={meal}
              isSaved={savedIds.includes(meal.id)}
              onToggleSave={onToggleSave}
            />
          ))}
        </section>
      )}
    </main>
  );
}

export default function App() {
  const [savedIds, setSavedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("recipebox_saved_meals") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("recipebox_saved_meals", JSON.stringify(savedIds));
  }, [savedIds]);

  const handleToggleSave = (idMeal) => {
    setSavedIds((prev) =>
      prev.includes(idMeal) ? prev.filter((item) => item !== idMeal) : [...prev, idMeal]
    );
  };

  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="top-bar">
          <Link to="/" className="brand-link">RecipeBox</Link>
          <span className="saved-counter">Saved: {savedIds.length}</span>
        </header>

        <Routes>
          <Route
            path="/"
            element={<HomeView savedIds={savedIds} onToggleSave={handleToggleSave} />}
          />
          <Route
            path="/recipe/:id"
            element={<RecipePage savedIds={savedIds} onToggleSave={handleToggleSave} />}
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
