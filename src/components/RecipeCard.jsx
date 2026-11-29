import { Link } from "react-router-dom";

export default function RecipeCard({ meal, isSaved, onToggleSave }) {
  if (!meal) return null;

  return (
    <article className="recipe-card">
      <div className="card-top">
        <Link to={`/recipe/${meal.id}`}>
          <img src={meal.image} alt={meal.name} loading="lazy" />
        </Link>
        <span className="area-badge">{meal.area}</span>
        <button
          type="button"
          className={`save-btn ${isSaved ? "saved" : ""}`}
          onClick={() => onToggleSave(meal.id)}
        >
          {isSaved ? "♥ Saved" : "♡ Save"}
        </button>
      </div>

      <div className="card-body">
        <div className="card-meta">
          <span className="cat-label">{meal.category}</span>
          <span>{meal.ingredients.length} ingredients</span>
        </div>

        <Link to={`/recipe/${meal.id}`} className="card-title">
          <h3>{meal.name}</h3>
        </Link>

        <p className="card-ing-preview">
          {meal.ingredients
            .slice(0, 4)
            .map((ing) => ing.name)
            .join(", ")}
          {meal.ingredients.length > 4 ? ` +${meal.ingredients.length - 4} more` : ""}
        </p>

        <Link to={`/recipe/${meal.id}`} className="open-btn">
          View Recipe & 3D Plate →
        </Link>
      </div>
    </article>
  );
}
