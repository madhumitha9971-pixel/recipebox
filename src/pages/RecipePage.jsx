import { Component, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import DishStage3D from "../components/DishStage3D";

class Stage3DErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="stage-box">
          <div className="stage-bar">
            <span>Dish Preview</span>
          </div>
          <div style={{ padding: "1.25rem", textAlign: "center" }}>
            <p style={{ margin: 0, fontSize: "0.9rem" }}>
              3D preview isn&apos;t supported on this screen, showing dish photo instead.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function formatMeal(raw) {
  if (!raw) return null;

  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const name = raw[`strIngredient${i}`]?.trim();
    const measure = raw[`strMeasure${i}`]?.trim();
    if (name) {
      ingredients.push({
        id: `${raw.idMeal}-ing-${i}`,
        name,
        measure: measure || "As needed",
        thumb: `https://www.themealdb.com/images/ingredients/${encodeURIComponent(name)}-Small.png`,
      });
    }
  }

  const steps = (raw.strInstructions || "")
    .split(/\r?\n+/)
    .map((line) => line.replace(/^step\s*\d+[:.-]?\s*/i, "").trim())
    .filter((line) => line.length > 2);

  return {
    id: raw.idMeal,
    name: raw.strMeal,
    category: raw.strCategory || "General",
    area: raw.strArea || "International",
    image: raw.strMealThumb,
    youtube: raw.strYoutube || "",
    ingredients,
    steps,
  };
}

export default function RecipePage({ savedIds = [], onToggleSave = () => {} }) {
  const { id } = useParams();
  const [meal, setMeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [doneIngredients, setDoneIngredients] = useState({});

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setDoneIngredients({});

    fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(id)}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load recipe details.");
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        const rawMeal = data?.meals?.[0];
        if (!rawMeal) {
          setError("We couldn't find that recipe.");
          setMeal(null);
        } else {
          setMeal(formatMeal(rawMeal));
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Network error while loading recipe.");
          setMeal(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const toggleIng = (ingId) => {
    setDoneIngredients((prev) => ({ ...prev, [ingId]: !prev[ingId] }));
  };

  if (loading) {
    return (
      <div className="center-msg">
        <p>Loading recipe details...</p>
      </div>
    );
  }

  if (error || !meal) {
    return (
      <div className="center-msg error-card">
        <h2>Oops!</h2>
        <p>{error || "Recipe not found."}</p>
        <Link to="/" className="btn-primary">
          ← Back to Recipes
        </Link>
      </div>
    );
  }

  const isSaved = Array.isArray(savedIds) && savedIds.includes(meal.id);

  return (
    <section className="detail-page">
      <div className="detail-nav">
        <Link to="/" className="back-btn">
          ← Back to Search
        </Link>
        <button
          type="button"
          className={`save-pill ${isSaved ? "saved" : ""}`}
          onClick={() => onToggleSave(meal.id)}
        >
          {isSaved ? "♥ Saved" : "♡ Save Recipe"}
        </button>
      </div>

      <div className="detail-top-grid">
        <div className="detail-info">
          <div className="detail-badges">
            <span className="badge-green">{meal.category}</span>
            <span className="badge-cream">{meal.area}</span>
          </div>
          <h1>{meal.name}</h1>
          <img src={meal.image} alt={meal.name} className="detail-thumb" />
        </div>

        <Stage3DErrorBoundary>
          <DishStage3D
            imageUrl={meal.image}
            title={meal.name}
            ingredientCount={meal.ingredients.length}
          />
        </Stage3DErrorBoundary>
      </div>

      <div className="detail-bottom-grid">
        <div className="panel">
          <h2>Ingredients</h2>
          <p className="hint">Tap an ingredient to check it off</p>
          <ul className="ing-list">
            {meal.ingredients.map((ing) => (
              <li
                key={ing.id}
                className={doneIngredients[ing.id] ? "done" : ""}
                onClick={() => toggleIng(ing.id)}
              >
                <img
                  src={ing.thumb}
                  alt={ing.name}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
                <span className="ing-title">{ing.name}</span>
                <span className="ing-amt">{ing.measure}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel">
          <h2>Instructions</h2>
          <ol className="step-list">
            {meal.steps.map((step, index) => (
              <li key={index}>
                <span className="step-badge">{index + 1}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
          {meal.youtube && (
            <a
              href={meal.youtube}
              target="_blank"
              rel="noreferrer"
              className="yt-btn"
            >
              Watch on YouTube ↗
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
