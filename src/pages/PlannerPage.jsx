import { useMemo } from "react";
import { Link } from "react-router-dom";
import { usePlanner } from "../context/PlannerContext";

export default function PlannerPage() {
  const {
    days,
    plan,
    favourites,
    checkedItems,
    totalPlannedMeals,
    removeRecipeFromDay,
    toggleShoppingItem,
  } = usePlanner();

  const shoppingList = useMemo(() => {
    const rawList = [];
    for (const day of days) {
      for (const entry of plan[day]) {
        if (Array.isArray(entry.ingredients)) {
          for (const ing of entry.ingredients) {
            const clean = String(ing).trim();
            if (clean) rawList.push(clean);
          }
        }
      }
    }
    return [...new Set(rawList)];
  }, [days, plan]);

  return (
    <div className="app-shell theme-dark">
      <header className="navbar">
        <div className="nav-left-group">
          <Link to="/" className="brand">
            <span className="brand-dot" />
            <span>RecipeBox</span>
          </Link>
          <Link to="/planner" className="nav-link-btn active-nav">
            Planner ({totalPlannedMeals})
          </Link>
        </div>

        <div className="nav-actions">
          <span className="pill-badge">♥ {favourites.length} Saved</span>
          <Link to="/" className="toggle-btn link-as-btn">
            Explore
          </Link>
        </div>
      </header>

      <main className="main-wrap">
        <section className="planner-header-card">
          <div>
            <span className="eyebrow">WEEKLY MEAL PLANNER</span>
            <h1 className="hero-title">7-Day Plan &amp; Shopping List</h1>
            <p className="hero-sub">
              {totalPlannedMeals} planned{" "}
              {totalPlannedMeals === 1 ? "dish" : "dishes"} across the week •{" "}
              {shoppingList.length} unique ingredients
            </p>
          </div>
          <Link to="/" className="btn-accent link-as-btn">
            + Browse Recipes
          </Link>
        </section>

        <div className="planner-workspace">
          <section className="days-grid" aria-label="Days of the week">
            {days.map((day) => {
              const dayRecipes = plan[day];
              return (
                <article key={day} className="day-column">
                  <div className="day-column-head">
                    <h2>{day}</h2>
                    <span className="day-count">{dayRecipes.length}</span>
                  </div>

                  {dayRecipes.length === 0 ? (
                    <p className="day-empty">No recipe scheduled</p>
                  ) : (
                    <ul className="day-recipe-list">
                      {dayRecipes.map((item, index) => (
                        <li
                          key={`${day}-${item.id}-${index}`}
                          className="day-recipe-item"
                        >
                          <div className="day-recipe-info">
                            <Link
                              to={`/recipe/${item.id}`}
                              className="day-recipe-title"
                            >
                              {item.name}
                            </Link>
                            <span className="day-recipe-meta">
                              {item.ingredients?.length || 0} ingredients
                            </span>
                          </div>
                          <button
                            type="button"
                            className="remove-btn"
                            onClick={() => removeRecipeFromDay(day, index)}
                            aria-label={`Remove ${item.name} from ${day}`}
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
          </section>

          <aside className="shopping-card" aria-label="Shopping list">
            <div className="shopping-head">
              <span className="eyebrow">AUTO-GENERATED</span>
              <h2>Shopping List</h2>
              <p className="shopping-sub">
                Combined from your weekly plan with duplicates removed. Tap an
                item to tick it off.
              </p>
            </div>

            {shoppingList.length === 0 ? (
              <p className="day-empty">
                Add recipes to any day to generate your shopping list.
              </p>
            ) : (
              <ul className="shopping-list">
                {shoppingList.map((item) => {
                  const isChecked = checkedItems.includes(item);
                  return (
                    <li key={item} className="shopping-item">
                      <label className="shopping-label">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleShoppingItem(item)}
                        />
                        <span className={isChecked ? "checked-text" : ""}>
                          {item}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}
