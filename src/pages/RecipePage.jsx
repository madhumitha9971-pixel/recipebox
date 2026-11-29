import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchRecipeById } from "../utils/mealApi";
import DishStage3D from "../components/DishStage3D";

export default function RecipePage({ savedIds, onToggleSave }) {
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

    fetchRecipeById(id)
      .then((data) => {
        if (!active) return;
        if (!data) {
          setError("We couldn't find that recipe.");
        } else {
          setMeal(data);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Network error while loading recipe.");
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
        <Link to="/" className="btn-primary">← Back to Recipes</Link>
      </div>
    );
  }

  const isSaved = savedIds.includes(meal.id);

  return (
    <section className="detail-page">
      <div className="detail-nav">
        <Link to="/" className="back-btn">← Back to Search</Link>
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

        <DishStage3D
          imageUrl={meal.image}
          title={meal.name}
          ingredientCount={meal.ingredients.length}
        />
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
