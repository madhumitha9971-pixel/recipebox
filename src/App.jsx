import { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import DishStage3D from "./components/DishStage3D";
import RecipePage from "./pages/RecipePage";
import "./App.css";

const API_BASE = "https://www.themealdb.com/api/json/v1/1";
const STARTER_QUERIES = ["paneer", "chicken", "pasta", "cake"];

const CATEGORIES = [
  "All",
  "Vegetarian",
  "Vegan",
  "Chicken",
  "Seafood",
  "Breakfast",
  "Dessert",
  "Pasta",
];

function parseMealIngredients(meal) {
  if (!meal) return [];
  const items = [];
  for (let i = 1; i <= 20; i += 1) {
    const name = meal[`strIngredient${i}`]?.trim();
    const measure = meal[`strMeasure${i}`]?.trim();
    if (name) {
      items.push({
        id: `${meal.idMeal || "dish"}-ing-${i}`,
        name,
        measure: measure || "",
        label: measure ? `${measure} ${name}` : name,
      });
    }
  }
  return items;
}

function detectDiet(meal, ingredients) {
  const combined = `${meal.strMeal || ""} ${meal.strCategory || ""} ${ingredients
    .map((i) => i.name)
    .join(" ")}`.toLowerCase();

  const nonVegTerms = [
    "chicken",
    "beef",
    "pork",
    "lamb",
    "mutton",
    "fish",
    "salmon",
    "tuna",
    "shrimp",
    "prawn",
    "bacon",
    "ham",
    "egg",
    "turkey",
    "duck",
    "crab",
  ];

  return nonVegTerms.some((term) => new RegExp(`\\b${term}s?\\b`).test(combined))
    ? "Non-Veg"
    : "Veg";
}

async function fetchMealsBySearch(term) {
  const res = await fetch(`${API_BASE}/search.php?s=${encodeURIComponent(term)}`);
  if (!res.ok) throw new Error("Failed to search TheMealDB");
  const data = await res.json();
  return Array.isArray(data.meals) ? data.meals : [];
}

async function fetchMealsByCategory(category) {
  if (!category || category === "All") {
    const results = await Promise.all(
      STARTER_QUERIES.map((q) => fetchMealsBySearch(q).catch(() => []))
    );
    const unique = new Map();
    for (const group of results) {
      for (const meal of group) {
        if (meal?.idMeal) unique.set(meal.idMeal, meal);
      }
    }
    return Array.from(unique.values());
  }

  const res = await fetch(
    `${API_BASE}/filter.php?c=${encodeURIComponent(category)}`
  );
  if (!res.ok) throw new Error("Failed to filter category");
  const data = await res.json();
  return Array.isArray(data.meals) ? data.meals : [];
}

function HomeScreen({
  savedIds,
  onToggleSave,
  groceryItems,
  onAddGrocery,
  onToggleGrocery,
  onClearGrocery,
}) {
  const [theme, setTheme] = useState("dark");
  const [lang, setLang] = useState("en");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [diet, setDiet] = useState("All");
  const [fridgeInput, setFridgeInput] = useState("");
  const [onlySaved, setOnlySaved] = useState(false);
  const [showGrocery, setShowGrocery] = useState(false);

  const [meals, setMeals] = useState([]);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      setLoading(true);
      setErrorMsg("");
      try {
        const list = await fetchMealsByCategory("All");
        if (!active) return;
        setMeals(list);
        setSelectedMeal(list[0] || null);
      } catch {
        if (!active) return;
        setErrorMsg("Could not load recipes from TheMealDB.");
        setMeals([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadInitial();
    return () => {
      active = false;
    };
  }, []);

  async function handleSearch(e) {
    e.preventDefault();
    const trimmed = query.trim();
    setLoading(true);
    setErrorMsg("");
    try {
      const list = trimmed
        ? await fetchMealsBySearch(trimmed)
        : await fetchMealsByCategory(category);
      setMeals(list);
      setSelectedMeal(list[0] || null);
    } catch {
      setErrorMsg("Search failed. Please try again.");
      setMeals([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleCategorySelect(nextCategory) {
    setQuery("");
    setCategory(nextCategory);
    setLoading(true);
    setErrorMsg("");
    try {
      const list = await fetchMealsByCategory(nextCategory);
      setMeals(list);
      setSelectedMeal(list[0] || null);
    } catch {
      setErrorMsg("Could not load recipes for this category.");
      setMeals([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSurprise() {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(`${API_BASE}/random.php`);
      if (!res.ok) throw new Error("Random fetch failed");
      const data = await res.json();
      const dish = data.meals?.[0] || null;
      if (dish) {
        setQuery(dish.strMeal);
        setCategory("All");
        setMeals([dish]);
        setSelectedMeal(dish);
      }
    } catch {
      setErrorMsg("Could not fetch a surprise recipe.");
    } finally {
      setLoading(false);
    }
  }

  const fridgeTokens = useMemo(
    () =>
      fridgeInput
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
    [fridgeInput]
  );

  const visibleMeals = useMemo(() => {
    const mapped = meals.map((meal) => {
      const ingredients = parseMealIngredients(meal);
      const mealDiet = detectDiet(meal, ingredients);

      const matched =
        fridgeTokens.length === 0
          ? []
          : ingredients.filter((ing) =>
              fridgeTokens.some((tok) => ing.name.toLowerCase().includes(tok))
            );

      const missing =
        fridgeTokens.length === 0
          ? []
          : ingredients.filter(
              (ing) =>
                !fridgeTokens.some((tok) =>
                  ing.name.toLowerCase().includes(tok)
                )
            );

      const matchPercent =
        fridgeTokens.length === 0 || ingredients.length === 0
          ? 0
          : Math.round((matched.length / ingredients.length) * 100);

      return {
        ...meal,
        ingredients,
        mealDiet,
        matchedCount: matched.length,
        missingIngredients: missing,
        matchPercent,
      };
    });

    const filtered = mapped.filter((meal) => {
      if (onlySaved && !savedIds.includes(meal.idMeal)) return false;
      if (diet !== "All" && meal.mealDiet !== diet) return false;
      if (fridgeTokens.length > 0 && meal.matchedCount === 0) return false;
      return true;
    });

    if (fridgeTokens.length > 0) {
      return [...filtered].sort((a, b) => b.matchPercent - a.matchPercent);
    }
    return filtered;
  }, [meals, fridgeTokens, onlySaved, savedIds, diet]);

  const isTamil = lang === "ta";

  return (
    <div className={`rb-shell mode-${theme}`}>
      <header className="rb-header">
        <div className="rb-header-inner">
          <Link
            to="/"
            className="rb-brand"
            onClick={() => handleCategorySelect("All")}
          >
            <span className="rb-brand-mark" />
            <span>RecipeBox</span>
          </Link>

          <form className="rb-sticky-search" onSubmit={handleSearch}>
            <input
              type="text"
              className="rb-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isTamil
                  ? "உணவைத் தேடுங்கள் (paneer, chicken, pasta)..."
                  : "Search dishes (paneer, chicken, pasta, dosa)..."
              }
            />
            <button type="submit" className="rb-btn rb-btn-primary">
              {isTamil ? "தேடு" : "Search"}
            </button>
            <button
              type="button"
              className="rb-btn rb-btn-secondary"
              onClick={handleSurprise}
            >
              {isTamil ? "ஆச்சரியம்" : "Surprise me"}
            </button>
          </form>

          <div className="rb-header-actions">
            <button
              type="button"
              className="rb-chip-btn"
              onClick={() => setShowGrocery((prev) => !prev)}
            >
              🛒 {isTamil ? "பட்டியல்" : "Grocery"} ({groceryItems.length})
            </button>
            <span className="rb-stat-pill">♥ {savedIds.length}</span>
            <button
              type="button"
              className="rb-chip-btn"
              onClick={() =>
                setTheme((prev) => (prev === "dark" ? "light" : "dark"))
              }
            >
              {theme === "dark" ? "☀ Light" : "🌙 Dark"}
            </button>
          </div>
        </div>
      </header>

      <main className="rb-main">
        <section className="rb-hero">
          <div className="rb-hero-copy">
            <span className="rb-eyebrow">
              {isTamil ? "தினசரி வீட்டு சமையலறை" : "EVERYDAY HOME KITCHEN"}
            </span>
            <h1 className="rb-title">
              {isTamil ? (
                <>
                  ஒவ்வொரு மேசைக்கும் எளிய, சுவையான{" "}
                  <span className="rb-accent">சமையல் குறிப்புகள்</span>
                </>
              ) : (
                <>
                  Simple, Soulful Recipes for{" "}
                  <span className="rb-accent">Every Table</span>
                </>
              )}
            </h1>
            <p className="rb-subtitle">
              {isTamil
                ? "TheMealDB-இல் உள்ள சமையல் குறிப்புகளைத் தேடுங்கள், பொருட்களைப் பொருத்துங்கள், மற்றும் 3D-யில் பாருங்கள்."
                : "Search live recipes from TheMealDB, match fridge ingredients, filter categories, and open step-by-step guides."}
            </p>

            <div className="rb-metrics">
              <div className="rb-metric">
                <strong>{visibleMeals.length}</strong>
                <span>{isTamil ? "உணவுகள்" : "Recipes Shown"}</span>
              </div>
              <div className="rb-metric">
                <strong>{savedIds.length}</strong>
                <span>{isTamil ? "பிடித்தவை" : "Favourites"}</span>
              </div>
              <div className="rb-metric">
                <strong>{groceryItems.length}</strong>
                <span>{isTamil ? "மளிகை" : "Grocery Items"}</span>
              </div>
            </div>
          </div>

          <div className="rb-hero-stage">
            <DishStage3D activeDish={selectedMeal} theme={theme} />
          </div>
        </section>

        {showGrocery && (
          <section className="rb-panel">
            <div className="rb-panel-head">
              <h2 className="rb-panel-title">
                Grocery List ({groceryItems.length})
              </h2>
              <div className="rb-inline-actions">
                {groceryItems.length > 0 && (
                  <button
                    type="button"
                    className="rb-chip-btn"
                    onClick={onClearGrocery}
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  className="rb-chip-btn"
                  onClick={() => setShowGrocery(false)}
                >
                  Close
                </button>
              </div>
            </div>

            {groceryItems.length === 0 ? (
              <p className="rb-muted-text">
                No grocery items yet. Add missing ingredients from a matched
                recipe card.
              </p>
            ) : (
              <ul className="rb-grocery-list">
                {groceryItems.map((item) => (
                  <li key={item.id} className="rb-grocery-item">
                    <label>
                      <input
                        type="checkbox"
                        checked={Boolean(item.checked)}
                        onChange={() => onToggleGrocery(item.id)}
                      />
                      <span className={item.checked ? "is-checked" : ""}>
                        {item.label}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <section className="rb-panel">
          <div className="rb-panel-head">
            <div>
              <span className="rb-eyebrow">
                {isTamil ? "சமையல் திட்டமிடல்" : "KITCHEN PLANNER & FRIDGE"}
              </span>
              <h2 className="rb-panel-title">
                {isTamil
                  ? "பொருட்கள் & வகை வடிகட்டிகள்"
                  : "Fridge Match & Category Filters"}
              </h2>
            </div>

            <div className="rb-lang-group">
              <button
                type="button"
                className={`rb-lang-btn ${!isTamil ? "is-active" : ""}`}
                onClick={() => setLang("en")}
              >
                English
              </button>
              <button
                type="button"
                className={`rb-lang-btn ${isTamil ? "is-active" : ""}`}
                onClick={() => setLang("ta")}
              >
                தமிழ் (Tamil)
              </button>
            </div>
          </div>

          <input
            type="text"
            className="rb-input"
            value={fridgeInput}
            onChange={(e) => setFridgeInput(e.target.value)}
            placeholder={
              isTamil
                ? "உங்களிடம் உள்ள பொருட்கள் (tomato, onion, paneer, rice)..."
                : "Fridge ingredients (e.g., tomato, onion, paneer, rice)..."
            }
          />

          <div className="rb-filter-row" style={{ marginTop: "12px" }}>
            <div className="rb-filter-pills">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`rb-pill ${category === cat ? "is-selected" : ""}`}
                  onClick={() => handleCategorySelect(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="rb-filter-pills">
              {["All", "Veg", "Non-Veg"].map((dietOption) => (
                <button
                  key={dietOption}
                  type="button"
                  className={`rb-pill ${diet === dietOption ? "is-selected" : ""}`}
                  onClick={() => setDiet(dietOption)}
                >
                  {dietOption}
                </button>
              ))}

              <button
                type="button"
                className={`rb-pill ${onlySaved ? "is-selected" : ""}`}
                onClick={() => setOnlySaved((prev) => !prev)}
              >
                ♥ {isTamil ? "பிடித்தவை மட்டும்" : "Favourites only"}
              </button>
            </div>
          </div>
        </section>

        {errorMsg && <p className="rb-alert rb-alert-error">{errorMsg}</p>}
        {loading && <p className="rb-alert">Loading recipes...</p>}

        {!loading && !errorMsg && visibleMeals.length === 0 && (
          <div className="rb-empty-box">
            <p>
              {isTamil
                ? "பொருத்தமான சமையல் குறிப்புகள் எதுவும் கிடைக்கவில்லை."
                : "No recipes found matching your search or filters."}
            </p>
          </div>
        )}

        {!loading && visibleMeals.length > 0 && (
          <section className="rb-grid">
            {visibleMeals.map((meal) => {
              const isFav = savedIds.includes(meal.idMeal);
              const isFocused = selectedMeal?.idMeal === meal.idMeal;

              return (
                <article
                  key={meal.idMeal}
                  className={`rb-card ${isFocused ? "is-focused" : ""}`}
                  onClick={() => setSelectedMeal(meal)}
                >
                  <div className="rb-card-media">
                    <img
                      src={meal.strMealThumb}
                      alt={meal.strMeal}
                      className="rb-card-img"
                      loading="lazy"
                    />
                    <span className="rb-badge-diet">{meal.mealDiet}</span>
                    {meal.strArea && (
                      <span className="rb-badge-area">{meal.strArea}</span>
                    )}
                    <button
                      type="button"
                      className={`rb-fav-btn ${isFav ? "is-fav" : ""}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSave(meal.idMeal);
                      }}
                    >
                      {isFav ? "♥ Saved" : "♡ Save"}
                    </button>
                  </div>

                  <div className="rb-card-body">
                    <div className="rb-card-meta">
                      <span className="rb-card-cat">
                        {meal.strCategory || category}
                      </span>
                      {meal.ingredients.length > 0 && (
                        <span className="rb-card-time">
                          {meal.ingredients.length} ing.
                        </span>
                      )}
                    </div>

                    <h3 className="rb-card-title">{meal.strMeal}</h3>

                    {meal.ingredients.length > 0 && (
                      <p className="rb-card-ing">
                        {meal.ingredients
                          .slice(0, 4)
                          .map((i) => i.label)
                          .join(" • ")}
                        {meal.ingredients.length > 4
                          ? ` • +${meal.ingredients.length - 4} more`
                          : ""}
                      </p>
                    )}

                    {fridgeTokens.length > 0 && meal.ingredients.length > 0 && (
                      <div className="rb-match-box">
                        <div className="rb-match-top">
                          <span>
                            {meal.matchedCount}/{meal.ingredients.length} match (
                            {meal.matchPercent}%)
                          </span>
                          {meal.missingIngredients.length > 0 && (
                            <button
                              type="button"
                              className="rb-mini-add"
                              onClick={(e) => {
                                e.stopPropagation();
                                onAddGrocery(meal.missingIngredients);
                              }}
                            >
                              + Missing
                            </button>
                          )}
                        </div>
                        <div className="rb-progress-track">
                          <div
                            className="rb-progress-fill"
                            style={{ width: `${meal.matchPercent}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <Link
                      to={`/recipe/${meal.idMeal}`}
                      state={{ meal }}
                      className="rb-card-cta"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {isTamil ? "முழு செய்முறை →" : "Open Recipe Guide →"}
                    </Link>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}

export default function App() {
  const [savedIds, setSavedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("rb_saved_ids") || "[]");
    } catch {
      return [];
    }
  });

  const [groceryItems, setGroceryItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("rb_grocery_items") || "[]");
    } catch {
      return [];
    }
  });

  function handleToggleSave(mealId) {
    setSavedIds((prev) => {
      const next = prev.includes(mealId)
        ? prev.filter((id) => id !== mealId)
        : [...prev, mealId];
      try {
        localStorage.setItem("rb_saved_ids", JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  function handleAddGrocery(newIngs) {
    setGroceryItems((prev) => {
      const seen = new Set(prev.map((i) => i.name.toLowerCase()));
      const extra = newIngs
        .filter((item) => !seen.has(item.name.toLowerCase()))
        .map((item, idx) => ({
          id: `${item.name}-${Date.now()}-${idx}`,
          name: item.name,
          label: item.label || item.name,
          checked: false,
        }));
      const next = [...prev, ...extra];
      try {
        localStorage.setItem("rb_grocery_items", JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  function handleToggleGrocery(itemId) {
    setGroceryItems((prev) => {
      const next = prev.map((item) =>
        item.id === itemId ? { ...item, checked: !item.checked } : item
      );
      try {
        localStorage.setItem("rb_grocery_items", JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  function handleClearGrocery() {
    setGroceryItems([]);
    try {
      localStorage.removeItem("rb_grocery_items");
    } catch {
      // Ignore storage errors
    }
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <HomeScreen
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              groceryItems={groceryItems}
              onAddGrocery={handleAddGrocery}
              onToggleGrocery={handleToggleGrocery}
              onClearGrocery={handleClearGrocery}
            />
          }
        />
        <Route
          path="/recipe/:id"
          element={
            <RecipePage
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              onAddGroceryItems={handleAddGrocery}
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
