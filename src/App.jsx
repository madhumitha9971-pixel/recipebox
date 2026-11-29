import { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import DishStage3D from "./components/DishStage3D";
import RecipePage from "./pages/RecipePage";
import "./App.css";

const SEARCH_API = "https://www.themealdb.com/api/json/v1/1/search.php?s=";
const RANDOM_API = "https://www.themealdb.com/api/json/v1/1/random.php";
const STARTER_TERMS = ["chicken", "paneer", "pasta", "cake"];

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

async function fetchMealsForTerms(terms) {
  const results = await Promise.all(
    terms.map(async (term) => {
      const res = await fetch(`${SEARCH_API}${encodeURIComponent(term.trim())}`);
      const data = await res.json();
      return Array.isArray(data.meals) ? data.meals : [];
    })
  );

  const unique = new Map();
  for (const group of results) {
    for (const meal of group) {
      unique.set(meal.idMeal, meal);
    }
  }
  return Array.from(unique.values());
}

function HomePrototype({ savedIds, onToggleSave }) {
  const [theme, setTheme] = useState("dark");
  const [lang, setLang] = useState("en");
  const [searchInput, setSearchInput] = useState("");
  const [fridgeFilter, setFridgeFilter] = useState("");
  const [maxMinutes, setMaxMinutes] = useState(90);
  const [meals, setMeals] = useState([]);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function boot() {
      setLoading(true);
      setError("");
      try {
        const list = await fetchMealsForTerms(STARTER_TERMS);
        if (!active) return;
        setMeals(list);
        setSelectedMeal(list[0] || null);
      } catch {
        if (!active) return;
        setError("Could not load recipes from TheMealDB.");
        setMeals([]);
        setSelectedMeal(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    boot();
    return () => {
      active = false;
    };
  }, []);

  async function handleSearch(e) {
    e.preventDefault();
    const clean = searchInput.trim();
    setLoading(true);
    setError("");
    try {
      const list = await fetchMealsForTerms(clean ? [clean] : STARTER_TERMS);
      setMeals(list);
      setSelectedMeal(list[0] || null);
    } catch {
      setError("Search failed. Please try again.");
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
      const res = await fetch(RANDOM_API);
      const data = await res.json();
      const dish = data.meals?.[0] || null;
      if (dish) {
        setSearchInput(dish.strMeal);
        setMeals([dish]);
        setSelectedMeal(dish);
      }
    } catch {
      setError("Could not fetch a surprise dish.");
    } finally {
      setLoading(false);
    }
  }

  const visibleMeals = useMemo(() => {
    const terms = fridgeFilter
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    return meals
      .map((meal, index) => {
        const ingredients = getIngredients(meal);
        const estMins = 20 + ((ingredients.length * 4 + index * 3) % 50);
        return { ...meal, ingredients, estMins };
      })
      .filter((meal) => {
        const withinTime = meal.estMins <= Number(maxMinutes);
        const matchesFridge =
          terms.length === 0 ||
          terms.some((term) =>
            meal.ingredients.some((ing) => ing.toLowerCase().includes(term))
          );
        return withinTime && matchesFridge;
      });
  }, [meals, fridgeFilter, maxMinutes]);

  const isTamil = lang === "ta";

  return (
    <div className={`app-shell theme-${theme}`}>
      <header className="navbar">
        <Link to="/" className="brand">
          <span className="brand-dot" />
          <span>RecipeBox</span>
        </Link>

        <div className="nav-actions">
          <span className="pill-badge">♥ {savedIds.length} Saved</span>
          <button
            type="button"
            className="toggle-btn"
            onClick={() =>
              setTheme((prev) => (prev === "dark" ? "light" : "dark"))
            }
          >
            {theme === "dark" ? "☀ Light" : "🌙 Dark"}
          </button>
        </div>
      </header>

      <main className="main-wrap">
        <section className="hero-panel">
          <div className="hero-copy">
            <span className="eyebrow">
              {isTamil ? "தினசரி வீட்டு சமையலறை" : "EVERYDAY HOME KITCHEN"}
            </span>
            <h1 className="hero-title">
              {isTamil ? (
                <>
                  ஒவ்வொரு மேசைக்கும் எளிய, சுவையான{" "}
                  <span className="accent">சமையல் குறிப்புகள்</span>
                </>
              ) : (
                <>
                  Simple, Soulful Recipes for{" "}
                  <span className="accent">Every Table</span>
                </>
              )}
            </h1>
            <p className="hero-sub">
              {isTamil
                ? "TheMealDB-இல் உள்ள உணவுகளைத் தேடுங்கள், பொருட்களைப் பொருத்துங்கள், மற்றும் 3D-யில் பாருங்கள்."
                : "Match ingredients from your fridge, explore dishes from TheMealDB, and preview plates in 3D."}
            </p>

            <div className="chips">
              <span className="chip">{visibleMeals.length} Dishes Shown</span>
              <span className="chip">♥ {savedIds.length} Saved</span>
              <span className="chip">⏱ Kitchen Planner</span>
            </div>

            <form className="search-form" onSubmit={handleSearch}>
              <input
                type="text"
                className="input-box"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={
                  isTamil
                    ? "உணவுப் பெயரைத் தேடுங்கள் (chicken, dosa)..."
                    : "Search dish name (chicken, pasta, dosa)..."
                }
              />
              <button type="submit" className="btn-accent">
                {isTamil ? "தேடு" : "Search"}
              </button>
              <button
                type="button"
                className="btn-muted"
                onClick={handleSurprise}
              >
                {isTamil ? "ஆச்சரியம்" : "Surprise me"}
              </button>
            </form>
          </div>

          <div className="hero-stage">
            <DishStage3D activeDish={selectedMeal} theme={theme} />
          </div>
        </section>

        <section className="planner-panel">
          <div className="planner-head">
            <div>
              <span className="eyebrow">
                {isTamil ? "✦ சமையல் திட்டமிடல்" : "✦ KITCHEN PLANNER"}
              </span>
              <h2 className="planner-title">
                {isTamil
                  ? "பொருட்கள் & நேரக் கட்டுப்பாடுகள்"
                  : "Fridge Rescue & Time Controls"}
              </h2>
            </div>

            <div className="lang-toggle">
              <button
                type="button"
                className={`lang-btn ${!isTamil ? "active" : ""}`}
                onClick={() => setLang("en")}
              >
                English
              </button>
              <button
                type="button"
                className={`lang-btn ${isTamil ? "active" : ""}`}
                onClick={() => setLang("ta")}
              >
                தமிழ் (Tamil)
              </button>
            </div>
          </div>

          <div className="planner-row">
            <input
              type="text"
              className="input-box"
              value={fridgeFilter}
              onChange={(e) => setFridgeFilter(e.target.value)}
              placeholder={
                isTamil
                  ? "உங்களிடம் உள்ள பொருள் (எ.கா. egg, cheese, rice)..."
                  : "Ingredients you have (e.g., egg, cheese, garlic)..."
              }
            />

            <label className="time-control">
              <span>
                {isTamil ? "அதிகபட்ச நேரம்" : "Max Time"}: <strong>{maxMinutes}m</strong>
              </span>
              <input
                type="range"
                min="20"
                max="90"
                step="5"
                value={maxMinutes}
                onChange={(e) => setMaxMinutes(e.target.value)}
              />
            </label>
          </div>
        </section>

        {error && <p className="feedback error">{error}</p>}
        {loading && <p className="feedback">Loading recipes...</p>}
        {!loading && !error && visibleMeals.length === 0 && (
          <p className="feedback">
            No dishes match right now. Try clearing the fridge filter or moving the time slider up.
          </p>
        )}

        <section className="recipe-grid">
          {visibleMeals.map((meal) => {
            const isSaved = savedIds.includes(meal.idMeal);
            const isSelected = selectedMeal?.idMeal === meal.idMeal;

            return (
              <article
                key={meal.idMeal}
                className={`recipe-card ${isSelected ? "selected" : ""}`}
                onClick={() => setSelectedMeal(meal)}
              >
                <div className="card-img-box">
                  <img
                    src={meal.strMealThumb}
                    alt={meal.strMeal}
                    className="card-img"
                    loading="lazy"
                  />
                  {meal.strArea && (
                    <span className="card-area">{meal.strArea}</span>
                  )}
                  <button
                    type="button"
                    className={`card-save ${isSaved ? "saved" : ""}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSave(meal.idMeal);
                    }}
                  >
                    {isSaved ? "♥ Saved" : "♡ Save"}
                  </button>
                </div>

                <div className="card-content">
                  <div className="card-top-meta">
                    <span className="card-cat">
                      {meal.strCategory || "Recipe"}
                    </span>
                    <span className="card-mins">
                      ~{meal.estMins}m • {meal.ingredients.length} ing.
                    </span>
                  </div>

                  <h3 className="card-title">{meal.strMeal}</h3>
                  <p className="card-ing">
                    {meal.ingredients.slice(0, 5).join(", ")}
                    {meal.ingredients.length > 5
                      ? ` +${meal.ingredients.length - 5} more`
                      : ""}
                  </p>

                  <Link
                    to={`/recipe/${meal.idMeal}`}
                    state={{ meal }}
                    className="card-open"
                    onClick={(e) => e.stopPropagation()}
                  >
                    View Recipe →
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}

export default function App() {
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const raw = localStorage.getItem("recipebox_saved_v3");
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
        localStorage.setItem("recipebox_saved_v3", JSON.stringify(next));
      } catch {
        // Ignore storage errors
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
            <HomePrototype
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
            />
          }
        />
        <Route
          path="/recipe/:id"
          element={
            <RecipePage
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
