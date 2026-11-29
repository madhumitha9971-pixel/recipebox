import { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import DishStage3D from "./components/DishStage3D";
import RecipePage from "./pages/RecipePage";
import {
  extractNormalizedIngredients,
  fetchDiscoveryRecipes,
  fetchRandomRecipe,
  inferMealDiet,
  scoreFridgeMatch,
} from "./utils/mealService";
import "./App.css";

const QUICK_FRIDGE_ITEMS = [
  "Rice",
  "Tomato",
  "Onion",
  "Potato",
  "Paneer",
  "Curd",
  "Milk",
  "Eggs",
  "Carrot",
  "Spinach",
];

const COLLECTIONS = [
  "All",
  "Indian & Regional",
  "Vegetarian",
  "Breakfast",
  "Seafood",
  "Desserts",
];

function SmartKitchenHome({
  savedIds,
  onToggleSave,
  fridgeList,
  onAddFridgeItem,
  onRemoveFridgeItem,
  groceryList,
  onAddToGrocery,
  onToggleGrocery,
  onClearGrocery,
}) {
  const [theme, setTheme] = useState("dark");
  const [searchTerm, setSearchTerm] = useState("");
  const [fridgeInput, setFridgeInput] = useState("");
  const [collection, setCollection] = useState("Indian & Regional");
  const [dietFilter, setDietFilter] = useState("All");
  const [onlySaved, setOnlySaved] = useState(false);
  const [showGrocery, setShowGrocery] = useState(false);

  const [recipes, setRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const items = await fetchDiscoveryRecipes({
          searchQuery: "",
          collection,
        });
        if (!active) return;
        setRecipes(items);
        setSelectedRecipe((prev) =>
          prev && items.some((r) => r.idMeal === prev.idMeal)
            ? prev
            : items[0] || null
        );
      } catch {
        if (!active) return;
        setError("Could not load recipes right now.");
        setRecipes([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [collection]);

  async function handleSearch(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const items = await fetchDiscoveryRecipes({
        searchQuery: searchTerm,
        collection,
      });
      setRecipes(items);
      setSelectedRecipe(items[0] || null);
    } catch {
      setError("Search request failed.");
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSurprise() {
    setLoading(true);
    setError("");
    try {
      const randomDish = await fetchRandomRecipe();
      if (randomDish) {
        setSearchTerm(randomDish.strMeal);
        setCollection("All");
        setRecipes([randomDish]);
        setSelectedRecipe(randomDish);
      }
    } catch {
      setError("Could not load a surprise recipe.");
    } finally {
      setLoading(false);
    }
  }

  function handleFridgeSubmit(e) {
    e.preventDefault();
    if (!fridgeInput.trim()) return;
    fridgeInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((item) => onAddFridgeItem(item));
    setFridgeInput("");
  }

  const rankedRecipes = useMemo(() => {
    const withScores = recipes.map((meal) => {
      const matchInfo = scoreFridgeMatch(meal, fridgeList);
      const diet = inferMealDiet(meal, matchInfo.ingredients);
      return {
        ...meal,
        ...matchInfo,
        diet,
      };
    });

    const filtered = withScores.filter((meal) => {
      if (onlySaved && !savedIds.includes(meal.idMeal)) return false;
      if (dietFilter !== "All" && meal.diet !== dietFilter) return false;
      if (fridgeList.length > 0 && meal.matchedCount === 0) return false;
      return true;
    });

    if (fridgeList.length > 0) {
      return [...filtered].sort((a, b) => b.matchPercent - a.matchPercent);
    }
    return filtered;
  }, [recipes, fridgeList, onlySaved, savedIds, dietFilter]);

  return (
    <div className={`rb-shell mode-${theme}`}>
      <header className="rb-header">
        <div className="rb-header-inner">
          <Link to="/" className="rb-brand">
            <span className="rb-brand-mark" />
            <span>RecipeBox</span>
          </Link>

          <form className="rb-sticky-search" onSubmit={handleSearch}>
            <input
              type="text"
              className="rb-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search dosa, idli, paneer, curry, pasta..."
            />
            <button type="submit" className="rb-btn rb-btn-primary">
              Search
            </button>
            <button
              type="button"
              className="rb-btn rb-btn-secondary"
              onClick={handleSurprise}
            >
              Surprise me
            </button>
          </form>

          <div className="rb-header-actions">
            <button
              type="button"
              className="rb-chip-btn"
              onClick={() => setShowGrocery((prev) => !prev)}
            >
              🛒 Grocery ({groceryList.length})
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
              SMART FRIDGE • INDIAN &amp; GLOBAL KITCHEN
            </span>
            <h1 className="rb-title">
              Cook From What You Have,{" "}
              <span className="rb-accent">Your Way</span>
            </h1>
            <p className="rb-subtitle">
              Discover South &amp; North Indian meals alongside international
              recipes, match ingredients in your fridge, and build a grocery
              list in one tap.
            </p>

            <div className="rb-metrics">
              <div className="rb-metric">
                <strong>{rankedRecipes.length}</strong>
                <span>Matching Dishes</span>
              </div>
              <div className="rb-metric">
                <strong>{fridgeList.length}</strong>
                <span>Fridge Items</span>
              </div>
              <div className="rb-metric">
                <strong>{savedIds.length}</strong>
                <span>Saved</span>
              </div>
            </div>
          </div>

          <div className="rb-hero-stage">
            <DishStage3D activeDish={selectedRecipe} theme={theme} />
          </div>
        </section>

        {showGrocery && (
          <section className="rb-panel">
            <div className="rb-panel-head">
              <h2 className="rb-panel-title">
                Smart Grocery List ({groceryList.length})
              </h2>
              <div className="rb-inline-actions">
                {groceryList.length > 0 && (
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
            {groceryList.length === 0 ? (
              <p className="rb-muted-text">
                Your grocery list is empty. Add missing ingredients from any
                matched recipe card.
              </p>
            ) : (
              <ul className="rb-grocery-list">
                {groceryList.map((item) => (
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
              <span className="rb-eyebrow">SMART FRIDGE</span>
              <h2 className="rb-panel-title">
                Select Ingredients You Have at Home
              </h2>
            </div>
          </div>

          <form className="rb-search-bar" onSubmit={handleFridgeSubmit}>
            <input
              type="text"
              className="rb-input"
              value={fridgeInput}
              onChange={(e) => setFridgeInput(e.target.value)}
              placeholder="Add ingredients (e.g., tomato, onion, paneer, rice, curd)..."
            />
            <button type="submit" className="rb-btn rb-btn-primary">
              Add to Fridge
            </button>
          </form>

          <div className="rb-filter-pills" style={{ marginTop: "10px" }}>
            {QUICK_FRIDGE_ITEMS.map((chip) => {
              const active = fridgeList.some(
                (i) => i.toLowerCase() === chip.toLowerCase()
              );
              return (
                <button
                  key={chip}
                  type="button"
                  className={`rb-pill ${active ? "is-selected" : ""}`}
                  onClick={() =>
                    active ? onRemoveFridgeItem(chip) : onAddFridgeItem(chip)
                  }
                >
                  {active ? `✓ ${chip}` : `+ ${chip}`}
                </button>
              );
            })}
          </div>

          {fridgeList.length > 0 && (
            <div className="rb-filter-pills" style={{ marginTop: "10px" }}>
              {fridgeList.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="rb-pill is-selected"
                  onClick={() => onRemoveFridgeItem(item)}
                >
                  {item} ✕
                </button>
              ))}
            </div>
          )}

          <div className="rb-filter-row" style={{ marginTop: "14px" }}>
            <div className="rb-filter-pills">
              {COLLECTIONS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`rb-pill ${collection === tab ? "is-selected" : ""}`}
                  onClick={() => {
                    setSearchTerm("");
                    setCollection(tab);
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="rb-filter-pills">
              {["All", "Veg", "Non-Veg"].map((diet) => (
                <button
                  key={diet}
                  type="button"
                  className={`rb-pill ${dietFilter === diet ? "is-selected" : ""}`}
                  onClick={() => setDietFilter(diet)}
                >
                  {diet}
                </button>
              ))}

              <button
                type="button"
                className={`rb-pill ${onlySaved ? "is-selected" : ""}`}
                onClick={() => setOnlySaved((prev) => !prev)}
              >
                ♥ Saved Only
              </button>
            </div>
          </div>
        </section>

        {error && <p className="rb-alert rb-alert-error">{error}</p>}
        {loading && <p className="rb-alert">Loading recipes...</p>}

        {!loading && !error && rankedRecipes.length === 0 && (
          <div className="rb-empty-box">
            <p>
              No recipes matched your current filters. Try removing a fridge
              ingredient or switching to All / Indian &amp; Regional.
            </p>
          </div>
        )}

        {!loading && rankedRecipes.length > 0 && (
          <section className="rb-grid">
            {rankedRecipes.map((meal) => {
              const isSaved = savedIds.includes(meal.idMeal);
              const ingList =
                meal.ingredients.length > 0
                  ? meal.ingredients
                  : extractNormalizedIngredients(meal);

              return (
                <article
                  key={meal.idMeal}
                  className={`rb-card ${
                    selectedRecipe?.idMeal === meal.idMeal ? "is-focused" : ""
                  }`}
                  onClick={() => setSelectedRecipe(meal)}
                >
                  <div className="rb-card-media">
                    <img
                      src={meal.strMealThumb}
                      alt={meal.strMeal}
                      className="rb-card-img"
                      loading="lazy"
                    />
                    <span className="rb-badge-diet">{meal.diet}</span>
                    {meal.strArea && (
                      <span className="rb-badge-area">{meal.strArea}</span>
                    )}
                    <button
                      type="button"
                      className={`rb-fav-btn ${isSaved ? "is-fav" : ""}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSave(meal.idMeal);
                      }}
                    >
                      {isSaved ? "♥ Saved" : "♡ Save"}
                    </button>
                  </div>

                  <div className="rb-card-body">
                    <div className="rb-card-meta">
                      <span className="rb-card-cat">
                        {meal.strCategory || "Dish"}
                      </span>
                      {ingList.length > 0 && (
                        <span className="rb-card-time">
                          {ingList.length} ingredients
                        </span>
                      )}
                    </div>

                    <h3 className="rb-card-title">{meal.strMeal}</h3>

                    {fridgeList.length > 0 && ingList.length > 0 && (
                      <div className="rb-match-box">
                        <div className="rb-match-top">
                          <span>
                            {meal.matchedCount} of {ingList.length} matched (
                            {meal.matchPercent}%)
                          </span>
                          {meal.missingIngredients.length > 0 && (
                            <button
                              type="button"
                              className="rb-mini-add"
                              onClick={(e) => {
                                e.stopPropagation();
                                onAddToGrocery(meal.missingIngredients);
                              }}
                            >
                              + Missing ({meal.missingIngredients.length})
                            </button>
                          )}
                        </div>
                        <div className="rb-progress-track">
                          <div
                            className="rb-progress-fill"
                            style={{ width: `${meal.matchPercent}%` }}
                          />
                        </div>
                        {meal.missingIngredients.length > 0 && (
                          <p className="rb-missing-text">
                            Missing:{" "}
                            {meal.missingIngredients
                              .slice(0, 3)
                              .map((m) => m.name)
                              .join(", ")}
                          </p>
                        )}
                      </div>
                    )}

                    <Link
                      to={`/recipe/${meal.idMeal}`}
                      state={{ meal }}
                      className="rb-card-cta"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Open Full Recipe →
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
      return JSON.parse(localStorage.getItem("rb_saved_v4") || "[]");
    } catch {
      return [];
    }
  });

  const [fridgeList, setFridgeList] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("rb_fridge_v4") || "[]");
    } catch {
      return [];
    }
  });

  const [groceryList, setGroceryList] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("rb_grocery_v4") || "[]");
    } catch {
      return [];
    }
  });

  function handleToggleSave(id) {
    setSavedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      localStorage.setItem("rb_saved_v4", JSON.stringify(next));
      return next;
    });
  }

  function handleAddFridgeItem(name) {
    const clean = name.trim();
    if (!clean) return;
    setFridgeList((prev) => {
      if (prev.some((i) => i.toLowerCase() === clean.toLowerCase())) {
        return prev;
      }
      const next = [...prev, clean];
      localStorage.setItem("rb_fridge_v4", JSON.stringify(next));
      return next;
    });
  }

  function handleRemoveFridgeItem(name) {
    setFridgeList((prev) => {
      const next = prev.filter((i) => i.toLowerCase() !== name.toLowerCase());
      localStorage.setItem("rb_fridge_v4", JSON.stringify(next));
      return next;
    });
  }

  function handleAddToGrocery(items) {
    setGroceryList((prev) => {
      const seen = new Set(prev.map((i) => i.name.toLowerCase()));
      const extra = items
        .filter((i) => !seen.has(i.name.toLowerCase()))
        .map((i, idx) => ({
          id: `${i.name}-${Date.now()}-${idx}`,
          name: i.name,
          label: i.label || i.name,
          checked: false,
        }));
      const next = [...prev, ...extra];
      localStorage.setItem("rb_grocery_v4", JSON.stringify(next));
      return next;
    });
  }

  function handleToggleGrocery(id) {
    setGroceryList((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      );
      localStorage.setItem("rb_grocery_v4", JSON.stringify(next));
      return next;
    });
  }

  function handleClearGrocery() {
    setGroceryList([]);
    localStorage.removeItem("rb_grocery_v4");
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <SmartKitchenHome
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              fridgeList={fridgeList}
              onAddFridgeItem={handleAddFridgeItem}
              onRemoveFridgeItem={handleRemoveFridgeItem}
              groceryList={groceryList}
              onAddToGrocery={handleAddToGrocery}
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
              onAddGroceryItems={handleAddToGrocery}
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
