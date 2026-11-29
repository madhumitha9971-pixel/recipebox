import { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import DishStage3D from "./components/DishStage3D";
import RecipePage from "./pages/RecipePage";
import "./App.css";

const SEARCH_API = "https://www.themealdb.com/api/json/v1/1/search.php?s=";
const RANDOM_API = "https://www.themealdb.com/api/json/v1/1/random.php";

function extractIngredients(meal) {
  const items = [];
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`]?.trim();
    const measure = meal[`strMeasure${i}`]?.trim();
    if (ing) {
      items.push(measure ? `${measure} ${ing}` : ing);
    }
  }
  return items;
}

const COPY = {
  en: {
    eyebrow: "EVERYDAY HOME KITCHEN",
    headlineStart: "Simple, Soulful Recipes for ",
    headlineAccent: "Every Table",
    subhead:
      "Search live recipes from TheMealDB, match ingredients from your fridge, plan meals within your time & budget, and preview dishes in 3D.",
    plannerTitle: "Kitchen Planner",
    plannerSub: "Fridge Rescue, Time & Budget Controls",
    fridgePlaceholder: "Filter by ingredient in your fridge (e.g., paneer, egg, rice)...",
    maxMinutesLabel: "Max Prep/Cook Time",
    budgetLabel: "Budget Tier",
    searchPlaceholder: "Search TheMealDB recipes (e.g., dosa, paneer, chicken, pasta)...",
    searchBtn: "Search",
    surpriseBtn: "Surprise me",
  },
  ta: {
    eyebrow: "தினசரி வீட்டு சமையலறை",
    headlineStart: "ஒவ்வொரு மேசைக்கும் எளிய, சுவையான ",
    headlineAccent: "சமையல் குறிப்புகள்",
    subhead:
      "TheMealDB மூலம் நேரடி சமையல் குறிப்புகளைத் தேடுங்கள், உங்கள் கைவசம் உள்ள பொருட்களைப் பொருத்துங்கள், மற்றும் 3D-யில் பாருங்கள்.",
    plannerTitle: "சமையல் திட்டமிடல்",
    plannerSub: "பொருட்கள், நேரம் & பட்ஜெட் கட்டுப்பாடுகள்",
    fridgePlaceholder: "உங்களிடம் உள்ள பொருளைக் கொண்டு வடிகட்டவும் (எ.கா. paneer, egg)...",
    maxMinutesLabel: "அதிகபட்ச நேரம்",
    budgetLabel: "பட்ஜெட் நிலை",
    searchPlaceholder: "உணவுப் பெயரைத் தேடுங்கள் (எ.கா. dosa, paneer, chicken)...",
    searchBtn: "தேடு",
    surpriseBtn: "ஆச்சரிய உணவு",
  },
};

function HomePage({ savedIds, onToggleSave }) {
  const [theme, setTheme] = useState("dark");
  const [lang, setLang] = useState("en");
  const [query, setQuery] = useState("paneer");
  const [fridgeInput, setFridgeInput] = useState("");
  const [maxTime, setMaxTime] = useState(45);
  const [budget, setBudget] = useState("All");
  const [meals, setMeals] = useState([]);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const t = COPY[lang] || COPY.en;

  async function searchMeals(term) {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(
        `${SEARCH_API}${encodeURIComponent(term.trim())}`
      );
      const data = await response.json();
      const list = Array.isArray(data.meals) ? data.meals : [];
      setMeals(list);
      setSelectedMeal(list[0] || null);
    } catch {
      setError("Could not connect to TheMealDB.");
      setMeals([]);
      setSelectedMeal(null);
    } finally {
      setLoading(false);
    }
  }

  async function fetchRandomMeal() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(RANDOM_API);
      const data = await response.json();
      const randomItem = data.meals?.[0] || null;
      if (randomItem) {
        setQuery(randomItem.strMeal);
        setMeals([randomItem]);
        setSelectedMeal(randomItem);
      }
    } catch {
      setError("Could not load a surprise recipe.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    searchMeals("paneer");
  }, []);

  const enrichedMeals = useMemo(() => {
    return meals
      .map((meal, idx) => {
        const ingredients = extractIngredients(meal);
        const estimatedMins = 15 + ((ingredients.length * 3 + idx * 5) % 45);
        const estimatedCost = ingredients.length <= 7 ? "Budget" : "Standard";
        return {
          ...meal,
          ingredients,
          estimatedMins,
          estimatedCost,
        };
      })
      .filter((meal) => {
        const matchesTime = meal.estimatedMins <= Number(maxTime);
        const matchesBudget =
          budget === "All" || meal.estimatedCost === budget;
        const fridgeTerms = fridgeInput
          .split(",")
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean);
        const matchesFridge =
          fridgeTerms.length === 0 ||
          fridgeTerms.some((term) =>
            meal.ingredients.some((ing) => ing.toLowerCase().includes(term))
          );
        return matchesTime && matchesBudget && matchesFridge;
      });
  }, [meals, maxTime, budget, fridgeInput]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    searchMeals(query);
  }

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
            onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
          >
            {theme === "dark" ? "☀ Light" : "🌙 Dark"}
          </button>
        </div>
      </header>

      <main className="main-wrap">
        <section className="hero-grid">
          <div className="hero-left">
            <span className="eyebrow">{t.eyebrow}</span>
            <h1 className="hero-title">
              {t.headlineStart}
              <span className="accent-text">{t.headlineAccent}</span>
            </h1>
            <p className="hero-sub">{t.subhead}</p>

            <div className="meta-chips">
              <span className="chip">{enrichedMeals.length} Live Dishes</span>
              <span className="chip">♥ {savedIds.length} Saved</span>
              <span className="chip">⏱ Kitchen Planner</span>
            </div>

            <form className="search-bar" onSubmit={handleSearchSubmit}>
              <input
                type="text"
                className="input-field"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
              />
              <button type="submit" className="btn-orange">
                {t.searchBtn}
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={fetchRandomMeal}
              >
                {t.surpriseBtn}
              </button>
            </form>
          </div>

          <div className="hero-right">
            <DishStage3D activeDish={selectedMeal} theme={theme} />
          </div>
        </section>

        <section className="planner-card">
          <div className="planner-top">
            <div>
              <span className="eyebrow">✦ {t.plannerTitle}</span>
              <h2 className="planner-heading">{t.plannerSub}</h2>
            </div>

            <div className="lang-switch">
              <button
                type="button"
                className={`lang-btn ${lang === "en" ? "active" : ""}`}
                onClick={() => setLang("en")}
              >
                English
              </button>
              <button
                type="button"
                className={`lang-btn ${lang === "ta" ? "active" : ""}`}
                onClick={() => setLang("ta")}
              >
                தமிழ் (Tamil)
              </button>
            </div>
          </div>

          <div className="planner-controls">
            <input
              type="text"
              className="input-field"
              value={fridgeInput}
              onChange={(e) => setFridgeInput(e.target.value)}
              placeholder={t.fridgePlaceholder}
            />

            <label className="control-box">
              <span>
                {t.maxMinutesLabel}: <strong>{maxTime}m</strong>
              </span>
              <input
                type="range"
                min="15"
                max="75"
                step="5"
                value={maxTime}
                onChange={(e) => setMaxTime(e.target.value)}
              />
            </label>

            <label className="control-box">
              <span>{t.budgetLabel}</span>
              <select
                className="select-field"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              >
                <option value="All">All Budgets</option>
                <option value="Budget">Budget Friendly</option>
                <option value="Standard">Standard</option>
              </select>
            </label>
          </div>
        </section>

        {error && <p className="feedback error">{error}</p>}
        {loading && <p className="feedback">Fetching recipes from TheMealDB...</p>}
        {!loading && !error && enrichedMeals.length === 0 && (
          <p className="feedback">
            No matching dishes found. Try another search word or widen the time/budget filter.
          </p>
        )}

        <section className="cards-grid">
          {enrichedMeals.map((meal) => {
            const isSaved = savedIds.includes(meal.idMeal);
            const isActive = selectedMeal?.idMeal === meal.idMeal;

            return (
              <article
                key={meal.idMeal}
                className={`meal-card ${isActive ? "active" : ""}`}
                onClick={() => setSelectedMeal(meal)}
              >
                <div className="meal-img-wrap">
                  <img
                    src={meal.strMealThumb}
                    alt={meal.strMeal}
                    className="meal-img"
                    loading="lazy"
                  />
                  {meal.strArea && (
                    <span className="meal-tag">{meal.strArea}</span>
                  )}
                  <button
                    type="button"
                    className={`save-btn ${isSaved ? "is-saved" : ""}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSave(meal.idMeal);
                    }}
                  >
                    {isSaved ? "♥ Saved" : "♡ Save"}
                  </button>
                </div>

                <div className="meal-body">
                  <div className="meal-meta-row">
                    <span className="meal-cat">
                      {meal.strCategory || "Recipe"}
                    </span>
                    <span className="meal-time">
                      ~{meal.estimatedMins}m • {meal.ingredients.length} ing.
                    </span>
                  </div>

                  <h3 className="meal-title">{meal.strMeal}</h3>
                  <p className="meal-ing">
                    {meal.ingredients.slice(0, 5).join(", ")}
                    {meal.ingredients.length > 5
                      ? ` +${meal.ingredients.length - 5} more`
                      : ""}
                  </p>

                  <Link
                    to={`/recipe/${meal.idMeal}`}
                    state={{ meal }}
                    className="meal-link"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Open Full Recipe &amp; 3D View →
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
      const saved = localStorage.getItem("recipebox_saved_meals");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  function handleToggleSave(id) {
    setSavedIds((prev) => {
      const updated = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        localStorage.setItem("recipebox_saved_meals", JSON.stringify(updated));
      } catch {
        // Ignore storage errors on mobile
      }
      return updated;
    });
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <HomePage savedIds={savedIds} onToggleSave={handleToggleSave} />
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
