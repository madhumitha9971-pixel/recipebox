import { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import DishStage3D from "./components/DishStage3D";
import RecipePage from "./pages/RecipePage";
import "./App.css";

const SEARCH_URL = "https://www.themealdb.com/api/json/v1/1/search.php?s=";
const RANDOM_URL = "https://www.themealdb.com/api/json/v1/1/random.php";
const STARTER_QUERIES = ["chicken", "paneer", "pasta", "cake"];

const UI_TEXT = {
  en: {
    eyebrow: "RECIPEBOX • SMART KITCHEN PLATFORM",
    titleStart: "Cook Smarter From ",
    titleAccent: "Your Kitchen",
    subtitle:
      "Search real recipes from TheMealDB, match fridge ingredients, filter by category or diet, save favourites, and open full cooking guides.",
    searchPlaceholder: "Search dishes (e.g., paneer, chicken, pasta)...",
    search: "Search",
    surprise: "Surprise me",
    fridgePlaceholder: "Fridge ingredients (comma-separated: paneer, garlic, tomato)...",
    maxTime: "Max time",
    sortBy: "Sort",
    favouritesOnly: "Favourites only",
    shoppingList: "Grocery List",
    clearFilters: "Reset filters",
    noResults: "No recipes found matching your current search or filters.",
    viewRecipe: "Open Recipe Guide →",
    missingPrefix: "Missing:",
    addMissing: "+ Add missing to list",
    matchedLabel: "fridge match",
  },
  ta: {
    eyebrow: "ரெசிபிபாக்ஸ் • ஸ்மார்ட் சமையலறை",
    titleStart: "உங்கள் சமையலறையிலிருந்தே ",
    titleAccent: "சிறப்பாகச் சமையுங்கள்",
    subtitle:
      "TheMealDB சமையல் குறிப்புகளைத் தேடுங்கள், பொருட்களைப் பொருத்துங்கள், பிடித்தவற்றைச் சேமியுங்கள், மற்றும் முழு செய்முறையைப் பாருங்கள்.",
    searchPlaceholder: "உணவைத் தேடுங்கள் (எ.கா. paneer, chicken, pasta)...",
    search: "தேடு",
    surprise: "ஆச்சரியம்",
    fridgePlaceholder: "உங்களிடம் உள்ள பொருட்கள் (எ.கா. paneer, garlic, tomato)...",
    maxTime: "அதிகபட்ச நேரம்",
    sortBy: "வரிசை",
    favouritesOnly: "பிடித்தவை மட்டும்",
    shoppingList: "மளிகை பட்டியல்",
    clearFilters: "வடிப்பான்களை நீக்கு",
    noResults: "உங்கள் தேடல் அல்லது வடிப்பான்களுக்கு ஏற்ற உணவுகள் இல்லை.",
    viewRecipe: "முழு செய்முறை →",
    missingPrefix: "குறைவானவை:",
    addMissing: "+ பட்டியலில் சேர்",
    matchedLabel: "பொருத்தம்",
  },
};

export function cleanIngredients(meal) {
  if (!meal) return [];
  const items = [];
  for (let i = 1; i <= 20; i += 1) {
    const ingredient = meal[`strIngredient${i}`]?.trim();
    const measure = meal[`strMeasure${i}`]?.trim();
    if (ingredient) {
      items.push({
        id: `${meal.idMeal}-ing-${i}`,
        name: ingredient,
        measure: measure || "",
        label: measure ? `${measure} ${ingredient}` : ingredient,
      });
    }
  }
  return items;
}

function estimatePrepMinutes(meal, ingredientCount, seedIndex = 0) {
  const instructionsLen = (meal.strInstructions || "").length;
  const base = 15 + ((ingredientCount * 3 + seedIndex * 4 + Math.floor(instructionsLen / 180)) % 45);
  return Math.min(75, Math.max(15, base));
}

function inferDiet(meal, ingredients) {
  const text = `${meal.strMeal || ""} ${meal.strCategory || ""} ${ingredients
    .map((i) => i.name)
    .join(" ")}`.toLowerCase();
  const nonVegKeywords = [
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
  const isNonVeg = nonVegKeywords.some((word) => text.includes(word));
  return isNonVeg ? "Non-Veg" : "Veg";
}

async function fetchMealsFromTerms(terms) {
  const responses = await Promise.all(
    terms.map(async (term) => {
      const res = await fetch(`${SEARCH_URL}${encodeURIComponent(term.trim())}`);
      if (!res.ok) {
        throw new Error("Network error while fetching recipes");
      }
      const data = await res.json();
      return Array.isArray(data.meals) ? data.meals : [];
    })
  );

  const uniqueMap = new Map();
  for (const list of responses) {
    for (const meal of list) {
      if (meal?.idMeal) {
        uniqueMap.set(meal.idMeal, meal);
      }
    }
  }
  return Array.from(uniqueMap.values());
}

function HomeDashboard({
  savedIds,
  onToggleSave,
  groceryItems,
  onAddGroceryItems,
  onToggleGroceryItem,
  onClearGrocery,
}) {
  const [theme, setTheme] = useState("dark");
  const [lang, setLang] = useState("en");
  const [searchText, setSearchText] = useState("");
  const [fridgeText, setFridgeText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedDiet, setSelectedDiet] = useState("All");
  const [maxMinutes, setMaxMinutes] = useState(75);
  const [sortBy, setSortBy] = useState("match");
  const [onlyFavourites, setOnlyFavourites] = useState(false);
  const [showGroceryDrawer, setShowGroceryDrawer] = useState(false);

  const [meals, setMeals] = useState([]);
  const [activeMeal, setActiveMeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const t = UI_TEXT[lang] || UI_TEXT.en;

  useEffect(() => {
    let mounted = true;
    async function loadStarter() {
      setLoading(true);
      setErrorMsg("");
      try {
        const list = await fetchMealsFromTerms(STARTER_QUERIES);
        if (!mounted) return;
        setMeals(list);
        setActiveMeal(list[0] || null);
      } catch {
        if (!mounted) return;
        setErrorMsg("Unable to load recipes from TheMealDB right now.");
        setMeals([]);
        setActiveMeal(null);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadStarter();
    return () => {
      mounted = false;
    };
  }, []);

  async function handleSearchSubmit(e) {
    e.preventDefault();
    const trimmed = searchText.trim();
    setLoading(true);
    setErrorMsg("");
    try {
      const list = await fetchMealsFromTerms(
        trimmed ? [trimmed] : STARTER_QUERIES
      );
      setMeals(list);
      setActiveMeal(list[0] || null);
    } catch {
      setErrorMsg("Could not complete recipe search. Check your connection.");
      setMeals([]);
      setActiveMeal(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleSurpriseMe() {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(RANDOM_URL);
      if (!res.ok) throw new Error("Random fetch failed");
      const data = await res.json();
      const randomDish = data.meals?.[0] || null;
      if (randomDish) {
        setSearchText(randomDish.strMeal);
        setMeals([randomDish]);
        setActiveMeal(randomDish);
      }
    } catch {
      setErrorMsg("Could not fetch a random recipe right now.");
    } finally {
      setLoading(false);
    }
  }

  const categories = useMemo(() => {
    const set = new Set(["All"]);
    for (const m of meals) {
      if (m.strCategory) set.add(m.strCategory);
    }
    return Array.from(set);
  }, [meals]);

  const processedMeals = useMemo(() => {
    const fridgeTokens = fridgeText
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);

    const enriched = meals.map((meal, index) => {
      const ingredients = cleanIngredients(meal);
      const estMinutes = estimatePrepMinutes(meal, ingredients.length, index);
      const diet = inferDiet(meal, ingredients);

      const matchedIngredients =
        fridgeTokens.length === 0
          ? []
          : ingredients.filter((ing) =>
              fridgeTokens.some((token) =>
                ing.name.toLowerCase().includes(token)
              )
            );

      const missingIngredients =
        fridgeTokens.length === 0
          ? []
          : ingredients.filter(
              (ing) =>
                !fridgeTokens.some((token) =>
                  ing.name.toLowerCase().includes(token)
                )
            );

      const matchRatio =
        fridgeTokens.length === 0 || ingredients.length === 0
          ? 0
          : matchedIngredients.length / ingredients.length;

      return {
        ...meal,
        ingredients,
        estMinutes,
        diet,
        matchedCount: matchedIngredients.length,
        matchPercent: Math.round(matchRatio * 100),
        missingIngredients,
      };
    });

    const filtered = enriched.filter((meal) => {
      if (onlyFavourites && !savedIds.includes(meal.idMeal)) return false;
      if (selectedCategory !== "All" && meal.strCategory !== selectedCategory) {
        return false;
      }
      if (selectedDiet !== "All" && meal.diet !== selectedDiet) return false;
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
    fridgeText,
    onlyFavourites,
    savedIds,
    selectedCategory,
    selectedDiet,
    maxMinutes,
    sortBy,
  ]);

  function handleResetFilters() {
    setFridgeText("");
    setSelectedCategory("All");
    setSelectedDiet("All");
    setMaxMinutes(75);
    setSortBy("match");
    setOnlyFavourites(false);
  }

  return (
    <div className={`rb-shell mode-${theme}`}>
      <header className="rb-header">
        <div className="rb-header-inner">
          <Link to="/" className="rb-brand">
            <span className="rb-brand-mark" />
            <span>RecipeBox</span>
          </Link>

          <form className="rb-sticky-search" onSubmit={handleSearchSubmit}>
            <input
              type="text"
              className="rb-input"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label="Search recipes"
            />
            <button type="submit" className="rb-btn rb-btn-primary">
              {t.search}
            </button>
            <button
              type="button"
              className="rb-btn rb-btn-secondary"
              onClick={handleSurpriseMe}
            >
              {t.surprise}
            </button>
          </form>

          <div className="rb-header-actions">
            <button
              type="button"
              className="rb-chip-btn"
              onClick={() => setShowGroceryDrawer((prev) => !prev)}
            >
              🛒 {t.shoppingList} ({groceryItems.length})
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
                <strong>{processedMeals.length}</strong>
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
            <DishStage3D activeDish={activeMeal} theme={theme} />
          </div>
        </section>

        {showGroceryDrawer && (
          <section className="rb-panel rb-grocery-panel">
            <div className="rb-panel-head">
              <div>
                <span className="rb-eyebrow">SMART PANTRY &amp; LIST</span>
                <h2 className="rb-panel-title">
                  {t.shoppingList} ({groceryItems.length})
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
                  onClick={() => setShowGroceryDrawer(false)}
                >
                  Close
                </button>
              </div>
            </div>

            {groceryItems.length === 0 ? (
              <p className="rb-muted-text">
                No grocery items yet. Enter fridge ingredients below to see
                missing items on cards and add them with one tap.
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
              <span className="rb-eyebrow">FRIDGE RESCUE &amp; FILTERS</span>
              <h2 className="rb-panel-title">Smart Kitchen Controls</h2>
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
              value={fridgeText}
              onChange={(e) => setFridgeText(e.target.value)}
              placeholder={t.fridgePlaceholder}
            />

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
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`rb-pill ${
                    selectedCategory === cat ? "is-selected" : ""
                  }`}
                  onClick={() => setSelectedCategory(cat)}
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
                  className={`rb-pill ${
                    selectedDiet === dietOption ? "is-selected" : ""
                  }`}
                  onClick={() => setSelectedDiet(dietOption)}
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
                onClick={handleResetFilters}
              >
                {t.clearFilters}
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

        {!loading && !errorMsg && processedMeals.length === 0 && (
          <div className="rb-empty-box">
            <p>{t.noResults}</p>
            <button
              type="button"
              className="rb-btn rb-btn-primary"
              onClick={handleResetFilters}
            >
              {t.clearFilters}
            </button>
          </div>
        )}

        {!loading && processedMeals.length > 0 && (
          <section className="rb-grid">
            {processedMeals.map((meal) => {
              const isFav = savedIds.includes(meal.idMeal);
              const isFocused = activeMeal?.idMeal === meal.idMeal;
              const missingPreview = meal.missingIngredients
                .slice(0, 3)
                .map((m) => m.name);

              return (
                <article
                  key={meal.idMeal}
                  className={`rb-card ${isFocused ? "is-focused" : ""}`}
                  onClick={() => setActiveMeal(meal)}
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
                      aria-label={`Save ${meal.strMeal}`}
                    >
                      {isFav ? "♥ Saved" : "♡ Save"}
                    </button>
                  </div>

                  <div className="rb-card-body">
                    <div className="rb-card-meta">
                      <span className="rb-card-cat">
                        {meal.strCategory || "Dish"}
                      </span>
                      <span className="rb-card-time">
                        ~{meal.estMinutes} min • {meal.ingredients.length} ing.
                      </span>
                    </div>

                    <h3 className="rb-card-title">{meal.strMeal}</h3>

                    <p className="rb-card-ing">
                      {meal.ingredients
                        .slice(0, 4)
                        .map((i) => i.label)
                        .join(" • ")}
                      {meal.ingredients.length > 4
                        ? ` • +${meal.ingredients.length - 4} more`
                        : ""}
                    </p>

                    {fridgeText.trim() !== "" && (
                      <div className="rb-match-box">
                        <div className="rb-match-top">
                          <span>
                            {meal.matchedCount}/{meal.ingredients.length}{" "}
                            {t.matchedLabel} ({meal.matchPercent}%)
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
                            {t.missingPrefix} {missingPreview.join(", ")}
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
      const existingNames = new Set(prev.map((i) => i.name.toLowerCase()));
      const additions = newIngs
        .filter((item) => !existingNames.has(item.name.toLowerCase()))
        .map((item) => ({
          id: `${item.name.toLowerCase()}-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 6)}`,
          name: item.name,
          label: item.label,
          checked: false,
        }));
      const merged = [...prev, ...additions];
      try {
        localStorage.setItem("recipebox_grocery_v3", JSON.stringify(merged));
      } catch {
        // Ignore storage errors
      }
      return merged;
    });
  }

  function handleToggleGroceryItem(itemId) {
    setGroceryItems((prev) => {
      const updated = prev.map((item) =>
        item.id === itemId ? { ...item, checked: !item.checked } : item
      );
      try {
        localStorage.setItem("recipebox_grocery_v3", JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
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
            <HomeDashboard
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
