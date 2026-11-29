import { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import DishStage3D from "./components/DishStage3D";
import RecipePage from "./pages/RecipePage";
import {
  cleanIngredients,
  fetchMealsByQueryOrFilter,
  fetchSurpriseMeal,
} from "./utils/mealService";
import "./App.css";

const CATEGORIES = [
  "All recipes",
  "Vegetarian",
  "Vegan",
  "Chicken",
  "Seafood",
  "Breakfast",
  "Desserts",
  "Pasta",
];

const CUISINES = ["All", "Indian", "Italian", "Mexican", "Chinese", "Japanese"];

const LABELS = {
  en: {
    eyebrow: "RECIPEBOX • SMART KITCHEN PLATFORM",
    titleStart: "Cook Smarter From ",
    titleAccent: "Your Kitchen",
    subtitle:
      "Search real recipes from TheMealDB, filter by category or cuisine, match fridge ingredients, save favourites, and open full guides.",
    searchPlaceholder: "Search dishes (e.g., paneer, pasta, dosa)...",
    search: "Search",
    surprise: "Surprise me",
    fridgePlaceholder:
      "Fridge ingredients (comma-separated: paneer, garlic, tomato)...",
    maxTime: "Max time",
    cuisine: "Cuisine",
    sortBy: "Sort",
    favouritesOnly: "Favourites only",
    groceryList: "Grocery List",
    reset: "Reset filters",
    noResults: "No recipes found for your current search or filters.",
    viewRecipe: "Open Recipe Guide →",
    missing: "Missing:",
    addMissing: "+ Add missing",
    matched: "fridge match",
  },
  ta: {
    eyebrow: "ரெசிபிபாக்ஸ் • ஸ்மார்ட் சமையலறை",
    titleStart: "உங்கள் சமையலறையிலிருந்தே ",
    titleAccent: "சிறப்பாகச் சமையுங்கள்",
    subtitle:
      "TheMealDB சமையல் குறிப்புகளைத் தேடுங்கள், வகை அல்லது நாட்டு உணவாக வடிகட்டுங்கள், பொருட்களைப் பொருத்துங்கள்.",
    searchPlaceholder: "உணவைத் தேடுங்கள் (எ.கா. paneer, pasta, dosa)...",
    search: "தேடு",
    surprise: "ஆச்சரியம்",
    fridgePlaceholder:
      "உங்களிடம் உள்ள பொருட்கள் (எ.கா. paneer, garlic, tomato)...",
    maxTime: "அதிகபட்ச நேரம்",
    cuisine: "நாடு / வகை",
    sortBy: "வரிசை",
    favouritesOnly: "பிடித்தவை மட்டும்",
    groceryList: "மளிகை பட்டியல்",
    reset: "வடிப்பான்களை நீக்கு",
    noResults: "உங்கள் தேடல் அல்லது வடிப்பான்களுக்கு ஏற்ற உணவுகள் இல்லை.",
    viewRecipe: "முழு செய்முறை →",
    missing: "குறைவானவை:",
    addMissing: "+ பட்டியலில் சேர்",
    matched: "பொருத்தம்",
  },
};

function estimateMinutes(meal, ingCount, index) {
  const len = (meal.strInstructions || "").length;
  const raw = 15 + ((ingCount * 3 + index * 4 + Math.floor(len / 180)) % 45);
  return Math.min(75, Math.max(15, raw));
}

function detectDiet(meal, ingredients) {
  const combined = `${meal.strMeal || ""} ${meal.strCategory || ""} ${ingredients
    .map((i) => i.name)
    .join(" ")}`.toLowerCase();

  const nonVegWords = [
    "chicken",
    "beef",
    "pork",
    "lamb",
    "fish",
    "salmon",
    "shrimp",
    "prawn",
    "bacon",
    "mutton",
    "egg",
    "turkey",
    "duck",
  ];

  return nonVegWords.some((w) => combined.includes(w)) ? "Non-Veg" : "Veg";
}

function HomeScreen({
  savedIds,
  onToggleSave,
  groceryItems,
  onAddGroceryItems,
  onToggleGroceryItem,
  onClearGrocery,
}) {
  const [theme, setTheme] = useState("dark");
  const [lang, setLang] = useState("en");
  const [searchInput, setSearchInput] = useState("");
  const [activeCategory, setActiveCategory] = useState("All recipes");
  const [activeCuisine, setActiveCuisine] = useState("All");
  const [activeDiet, setActiveDiet] = useState("All");
  const [fridgeInput, setFridgeInput] = useState("");
  const [maxMinutes, setMaxMinutes] = useState(75);
  const [sortBy, setSortBy] = useState("match");
  const [onlyFavourites, setOnlyFavourites] = useState(false);
  const [groceryOpen, setGroceryOpen] = useState(false);

  const [meals, setMeals] = useState([]);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const t = LABELS[lang] || LABELS.en;

  useEffect(() => {
    let active = true;

    async function runQuery() {
      setLoading(true);
      setErrorMsg("");
      try {
        const list = await fetchMealsByQueryOrFilter({
          query: searchInput,
          category: activeCategory,
          area: activeCuisine,
        });
        if (!active) return;
        setMeals(list);
        setSelectedMeal((prev) => {
          if (prev && list.some((item) => item.idMeal === prev.idMeal)) {
            return prev;
          }
          return list[0] || null;
        });
      } catch {
        if (!active) return;
        setErrorMsg("Unable to load recipes from TheMealDB right now.");
        setMeals([]);
        setSelectedMeal(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    runQuery();
    return () => {
      active = false;
    };
  }, [activeCategory, activeCuisine]);

  async function handleSearchSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    try {
      const list = await fetchMealsByQueryOrFilter({
        query: searchInput,
        category: searchInput.trim() ? "All recipes" : activeCategory,
        area: searchInput.trim() ? "All" : activeCuisine,
      });
      setMeals(list);
      setSelectedMeal(list[0] || null);
    } catch {
      setErrorMsg("Could not search recipes right now.");
      setMeals([]);
      setSelectedMeal(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleSurprise() {
    setLoading(true);
    setErrorMsg("");
    try {
      const dish = await fetchSurpriseMeal();
      if (dish) {
        setSearchInput(dish.strMeal);
        setActiveCategory("All recipes");
        setActiveCuisine("All");
        setMeals([dish]);
        setSelectedMeal(dish);
      }
    } catch {
      setErrorMsg("Could not load a surprise recipe.");
    } finally {
      setLoading(false);
    }
  }

  function handleCategoryClick(cat) {
    setSearchInput("");
    setActiveCuisine("All");
    setActiveCategory(cat);
  }

  function handleCuisineChange(e) {
    setSearchInput("");
    setActiveCategory("All recipes");
    setActiveCuisine(e.target.value);
  }

  function handleResetAll() {
    setSearchInput("");
    setFridgeInput("");
    setActiveCategory("All recipes");
    setActiveCuisine("All");
    setActiveDiet("All");
    setMaxMinutes(75);
    setSortBy("match");
    setOnlyFavourites(false);
  }

  const visibleMeals = useMemo(() => {
    const fridgeTokens = fridgeInput
      .split(",")
      .map((token) => token.trim().toLowerCase())
      .filter(Boolean);

    const enriched = meals.map((meal, idx) => {
      const ingredients = cleanIngredients(meal);
      const estMinutes = estimateMinutes(meal, ingredients.length, idx);
      const diet = detectDiet(meal, ingredients);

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

      const totalCount = ingredients.length;
      const matchPercent =
        fridgeTokens.length === 0 || totalCount === 0
          ? 0
          : Math.round((matched.length / totalCount) * 100);

      return {
        ...meal,
        ingredients,
        estMinutes,
        diet,
        matchedCount: matched.length,
        matchPercent,
        missingIngredients: missing,
      };
    });

    const filtered = enriched.filter((meal) => {
      if (onlyFavourites && !savedIds.includes(meal.idMeal)) return false;
      if (activeDiet !== "All" && meal.diet !== activeDiet) return false;
      if (meal.estMinutes > Number(maxMinutes)) return false;
      if (fridgeTokens.length > 0 && meal.matchedCount === 0) return false;
      return true;
    });

    const sorted = [...filtered];
    if (sortBy === "match") {
      sorted.sort((a, b) => b.matchPercent - a.matchPercent);
    } else if (sortBy === "quickest") {
      sorted.sort((a, b) => a.estMinutes - b.estMinutes);
    } else if (sortBy === "fewest") {
      sorted.sort((a, b) => a.ingredients.length - b.ingredients.length);
    }

    return sorted;
  }, [
    meals,
    fridgeInput,
    onlyFavourites,
    savedIds,
    activeDiet,
    maxMinutes,
    sortBy,
  ]);

  return (
    <div className={`rb-shell mode-${theme}`}>
      <header className="rb-header">
        <div className="rb-header-inner">
          <Link to="/" className="rb-brand" onClick={handleResetAll}>
            <span className="rb-brand-mark" />
            <span>RecipeBox</span>
          </Link>

          <form className="rb-sticky-search" onSubmit={handleSearchSubmit}>
            <input
              type="text"
              className="rb-input"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t.searchPlaceholder}
            />
            <button type="submit" className="rb-btn rb-btn-primary">
              {t.search}
            </button>
            <button
              type="button"
              className="rb-btn rb-btn-secondary"
              onClick={handleSurprise}
            >
              {t.surprise}
            </button>
          </form>

          <div className="rb-header-actions">
            <button
              type="button"
              className="rb-chip-btn"
              onClick={() => setGroceryOpen((prev) => !prev)}
            >
              🛒 {t.groceryList} ({groceryItems.length})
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
            <span className="rb-eyebrow">{t.eyebrow}</span>
            <h1 className="rb-title">
              {t.titleStart}
              <span className="rb-accent">{t.titleAccent}</span>
            </h1>
            <p className="rb-subtitle">{t.subtitle}</p>

            <div className="rb-metrics">
              <div className="rb-metric">
                <strong>{visibleMeals.length}</strong>
                <span>Recipes Shown</span>
              </div>
              <div className="rb-metric">
                <strong>{savedIds.length}</strong>
                <span>Favourites</span>
              </div>
              <div className="rb-metric">
                <strong>{groceryItems.length}</strong>
                <span>Grocery Items</span>
              </div>
            </div>
          </div>

          <div className="rb-hero-stage">
            <DishStage3D activeDish={selectedMeal} theme={theme} />
          </div>
        </section>

        {groceryOpen && (
          <section className="rb-panel rb-grocery-panel">
            <div className="rb-panel-head">
              <div>
                <span className="rb-eyebrow">SMART PANTRY &amp; LIST</span>
                <h2 className="rb-panel-title">
                  {t.groceryList} ({groceryItems.length})
                </h2>
              </div>
              <div className="rb-inline-actions">
                {groceryItems.length > 0 && (
                  <button
                    type="button"
                    className="rb-chip-btn"
                    onClick={onClearGrocery}
                  >
                    Clear list
                  </button>
                )}
                <button
                  type="button"
                  className="rb-chip-btn"
                  onClick={() => setGroceryOpen(false)}
                >
                  Close
                </button>
              </div>
            </div>

            {groceryItems.length === 0 ? (
              <p className="rb-muted-text">
                No grocery items yet. Enter fridge ingredients below to see
                missing items on recipe cards and add them in one tap.
              </p>
            ) : (
              <ul className="rb-grocery-list">
                {groceryItems.map((item) => (
                  <li key={item.id} className="rb-grocery-item">
                    <label>
                      <input
                        type="checkbox"
                        checked={Boolean(item.checked)}
                        onChange={() => onToggleGroceryItem(item.id)}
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
              <span className="rb-eyebrow">CATEGORY, CUISINE &amp; FRIDGE</span>
              <h2 className="rb-panel-title">Smart Kitchen Filters</h2>
            </div>

            <div className="rb-lang-group">
              <button
                type="button"
                className={`rb-lang-btn ${lang === "en" ? "is-active" : ""}`}
                onClick={() => setLang("en")}
              >
                English
              </button>
              <button
                type="button"
                className={`rb-lang-btn ${lang === "ta" ? "is-active" : ""}`}
                onClick={() => setLang("ta")}
              >
                தமிழ்
              </button>
            </div>
          </div>

          <div className="rb-controls-grid">
            <input
              type="text"
              className="rb-input"
              value={fridgeInput}
              onChange={(e) => setFridgeInput(e.target.value)}
              placeholder={t.fridgePlaceholder}
            />

            <label className="rb-select-box">
              <span>{t.cuisine}</span>
              <select
                className="rb-select"
                value={activeCuisine}
                onChange={handleCuisineChange}
              >
                {CUISINES.map((area) => (
                  <option key={area} value={area}>
                    {area === "All" ? "All Cuisines" : area}
                  </option>
                ))}
              </select>
            </label>

            <label className="rb-range-box">
              <span>
                {t.maxTime}: <strong>{maxMinutes} min</strong>
              </span>
              <input
                type="range"
                min="15"
                max="75"
                step="5"
                value={maxMinutes}
                onChange={(e) => setMaxMinutes(e.target.value)}
              />
            </label>

            <label className="rb-select-box">
              <span>{t.sortBy}</span>
              <select
                className="rb-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="match">Best Fridge Match</option>
                <option value="quickest">Quickest Prep</option>
                <option value="fewest">Fewest Ingredients</option>
              </select>
            </label>
          </div>

          <div className="rb-filter-row">
            <div className="rb-filter-pills">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`rb-pill ${
                    activeCategory === category ? "is-selected" : ""
                  }`}
                  onClick={() => handleCategoryClick(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="rb-filter-pills">
              {["All", "Veg", "Non-Veg"].map((dietOption) => (
                <button
                  key={dietOption}
                  type="button"
                  className={`rb-pill ${
                    activeDiet === dietOption ? "is-selected" : ""
                  }`}
                  onClick={() => setActiveDiet(dietOption)}
                >
                  {dietOption}
                </button>
              ))}

              <button
                type="button"
                className={`rb-pill ${onlyFavourites ? "is-selected" : ""}`}
                onClick={() => setOnlyFavourites((prev) => !prev)}
              >
                ♥ {t.favouritesOnly}
              </button>

              <button
                type="button"
                className="rb-pill rb-pill-reset"
                onClick={handleResetAll}
              >
                {t.reset}
              </button>
            </div>
          </div>
        </section>

        {errorMsg && <p className="rb-alert rb-alert-error">{errorMsg}</p>}

        {loading && (
          <section className="rb-grid">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="rb-skeleton-card">
                <div className="rb-skeleton-img" />
                <div className="rb-skeleton-line wide" />
                <div className="rb-skeleton-line" />
              </div>
            ))}
          </section>
        )}

        {!loading && !errorMsg && visibleMeals.length === 0 && (
          <div className="rb-empty-box">
            <p>{t.noResults}</p>
            <button
              type="button"
              className="rb-btn rb-btn-primary"
              onClick={handleResetAll}
            >
              {t.reset}
            </button>
          </div>
        )}

        {!loading && visibleMeals.length > 0 && (
          <section className="rb-grid">
            {visibleMeals.map((meal) => {
              const isFav = savedIds.includes(meal.idMeal);
              const isFocused = selectedMeal?.idMeal === meal.idMeal;
              const missingPreview = meal.missingIngredients
                .slice(0, 3)
                .map((m) => m.name);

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
                    <span className="rb-badge-diet">{meal.diet}</span>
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
                        {meal.strCategory || activeCategory}
                      </span>
                      <span className="rb-card-time">
                        ~{meal.estMinutes} min
                        {meal.ingredients.length > 0
                          ? ` • ${meal.ingredients.length} ing.`
                          : ""}
                      </span>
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

                    {fridgeInput.trim() !== "" && meal.ingredients.length > 0 && (
                      <div className="rb-match-box">
                        <div className="rb-match-top">
                          <span>
                            {meal.matchedCount}/{meal.ingredients.length}{" "}
                            {t.matched} ({meal.matchPercent}%)
                          </span>
                          {meal.missingIngredients.length > 0 && (
                            <button
                              type="button"
                              className="rb-mini-add"
                              onClick={(e) => {
                                e.stopPropagation();
                                onAddGroceryItems(meal.missingIngredients);
                              }}
                            >
                              {t.addMissing}
                            </button>
                          )}
                        </div>
                        <div className="rb-progress-track">
                          <div
                            className="rb-progress-fill"
                            style={{ width: `${meal.matchPercent}%` }}
                          />
                        </div>
                        {missingPreview.length > 0 && (
                          <p className="rb-missing-text">
                            {t.missing} {missingPreview.join(", ")}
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
                      {t.viewRecipe}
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
      const raw = localStorage.getItem("recipebox_fav_ids_v3");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [groceryItems, setGroceryItems] = useState(() => {
    try {
      const raw = localStorage.getItem("recipebox_grocery_v3");
      return raw ? JSON.parse(raw) : [];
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
        localStorage.setItem("recipebox_fav_ids_v3", JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  function handleAddGroceryItems(newIngs) {
    setGroceryItems((prev) => {
      const known = new Set(prev.map((i) => i.name.toLowerCase()));
      const additions = newIngs
        .filter((item) => !known.has(item.name.toLowerCase()))
        .map((item) => ({
          id: `${item.name.toLowerCase()}-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 6)}`,
          name: item.name,
          label: item.label,
          checked: false,
        }));
      const next = [...prev, ...additions];
      try {
        localStorage.setItem("recipebox_grocery_v3", JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  function handleToggleGroceryItem(itemId) {
    setGroceryItems((prev) => {
      const next = prev.map((item) =>
        item.id === itemId ? { ...item, checked: !item.checked } : item
      );
      try {
        localStorage.setItem("recipebox_grocery_v3", JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  function handleClearGrocery() {
    setGroceryItems([]);
    try {
      localStorage.removeItem("recipebox_grocery_v3");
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
              onAddGroceryItems={handleAddGroceryItems}
              onToggleGroceryItem={handleToggleGroceryItem}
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
              onAddGroceryItems={handleAddGroceryItems}
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
