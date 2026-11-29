# 🍳 RecipeBox

**Curated Kitchen Cards, built with React + Vite**

A clean, responsive recipe showcase with prop-driven components, dietary filtering and an editorial culinary UI.

React

Vite

CSS3

SkillMe

Live Demo

RecipeBox Preview

---

## 📑 Table of Contents

- [About](#-about)
- [Features](#-features)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Roadmap](#-roadmap)
- [What I Learned](#-what-i-learned)
- [Author](#-author)

---

## 📖 About

RecipeBox is my Week 1 project for the SkillMe Frontend Engineer Virtual Internship. It focuses on the fundamentals of modern React:

- **Component-based design:** small, reusable, single-purpose components.
- **Unidirectional data flow:** no hardcoded recipe text in the UI; everything arrives via props from a single data file.
- **Dynamic list rendering:** `.map()` with stable `id` keys, with zero console warnings.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🥦 Dietary badges | Veg / Non-Veg indicator on every card, driven by `veg: true \| false` |
| 🔍 Diet filter | Instantly switch between All, Pure Veg and Non-Veg |
| 📐 Uniform cards | Ingredient lists are capped at 4 items with a `+X more...` note, so every row stays aligned |
| 📱 Responsive grid | CSS Grid with `auto-fill, minmax(290px, 1fr)` adapts across mobile, tablet and desktop |
| ⚡ Easily extensible | Add one object to `recipes.js` and a new card appears automatically |

---

## ✨ Key Features

### Week 1 Foundation

- **Component Architecture:** Modular `Header`, `RecipeCard`, and `IngredientList` components with clean props flow.
- **Dynamic Rendering:** Recipes rendered via `.map()` with unique `id` keys and dietary 🟢 Veg / 🔴 Non-veg badges.
- **Interactive 3D Dish Showcase:** WebGL turntable viewer in the hero header + 3D flip cards revealing macronutrients and preparation previews.

### Week 2 State & Interactivity

- **Live Case-Insensitive Search:** Controlled `useState` search input filtering across English dish names, Tamil dish names, and ingredients in real time.
- **Multi-Category Filtering:** Interactive All, Breakfast, Lunch, Dinner, and Dessert category pills that work simultaneously with search and dietary filters.
- **Favourites Management & Persistence:** Toggle heart (❤️ / 🤍) icons on any recipe card, filter strictly with the Show Favourites Only switch, and persist saved favourites via `localStorage`.
- **Max Cooking Time & Budget Sliders (Stretch Goal):** Dynamically hide recipes exceeding your chosen cooking time (15m–60m) or per-serving cost (₹45–₹200).
- **Derived State & Empty State UX:** Computes `visibleRecipes` directly during render via `.filter(...)` and displays a friendly *No recipes found* card with a one-click reset button when filters match nothing.
- **Guided Cooking Studio:** Includes a live countdown timer, Recipe Remix Engine (Classic, Healthy, High-Protein, Quick), Serving Scaler (1x, 2x, 4x), Fridge-to-Recipe Matcher, Grocery List Builder, and 🎲 Surprise Me random dish selector.

### Week 3 Real Recipes & Routing

**Real Recipes from TheMealDB, Client-Side Routing & Interactive 3D Dish Preview**

Week 3 expands on Weeks 1 & 2 with live API integration, multi-page routing, and an interactive 3D plate viewer.

- **Live TheMealDB Search:** Searches real recipes via `search.php?s=<query>`, loading a default `paneer` search on startup and handling **loading**, **"No recipes found"** (`meals: null`), and **network error** states cleanly.
- **Clean Ingredient & Step Parsing:** Transforms TheMealDB's `strIngredient1..20` and `strMeasure1..20` fields into a clean list with ingredient thumbnails and zero empty rows, plus formatted cooking instructions.
- **Client-Side Routing (`react-router-dom`):** Navigates between `/` and `/recipe/:id` using `useParams()` and `lookup.php?i=<id>` without full page reloads, backed by `vercel.json` rewrite support.
- **Interactive 3D Dish View:** Renders a Three.js turntable plate textured with the recipe image and orbiting ingredient markers, with drag-to-rotate and spin toggle support.
- **Surprise Me & Saved Favorites:** Includes a **Surprise me** button (`random.php`) that opens a random recipe page, plus `idMeal`-based saved favorites persisted in `localStorage`.

---

## 🧰 Tech Stack

- **Framework:** React 18
- **Build tool:** Vite 5
- **Styling:** Custom CSS (Grid, custom properties)
- **Typography:** Fraunces + Plus Jakarta Sans (Google Fonts)
- **Data:** Local JS module (`src/data/recipes.js`)

**Added in Week 3**

- **Routing:** `react-router-dom`
- **3D Graphics:** `three` (Three.js)
- **API:** TheMealDB (`https://www.themealdb.com/api/json/v1/1/`)
- **Deployment:** GitHub and Vercel

---

## 🧩 Architecture

```mermaid
flowchart TD
    D[(recipes.js)] --> A[App.jsx<br/>filter state + grid]
    A -->|totalCount, showingCount| H[Header]
    A -->|recipe| R[RecipeCard]
    R -->|ingredients| I[IngredientList]
```

| Component | Props | Responsibility |
|---|---|---|
| Header | `totalCount`, `showingCount` | Branding, tagline and live recipe counter |
| RecipeCard | `recipe` (object) | Image, category, cook time, diet badge and ingredients |
| IngredientList | `ingredients` (array) | Semantic `<ul>` capped at 4 items with overflow count |

**Recipe data shape**

```js
{
  id: 1,
  title: "Paneer Butter Masala",
  category: "Main Course",
  time: "40 min",
  veg: true,
  image: "https://...",
  ingredients: ["Paneer", "Tomato", "Butter", "Cream", "Spices"]
}
```

---

## 📂 Project Structure

```text
PIXEL-FLAVOR-MATRIX/
├── index.html                # Fonts + root mount
├── package.json
├── vite.config.js
├── vercel.json               # Week 3: SPA rewrite for client-side routing
└── src/
    ├── main.jsx              # React DOM entry
    ├── App.jsx               # Layout, filter state, responsive grid
    ├── App.css               # Theme, badges, grid styles
    ├── data/
    │   └── recipes.js        # 8 curated recipes
    ├── pages/
    │   └── RecipePage.jsx    # Week 3: /recipe/:id detail page
    ├── utils/
    │   └── mealApi.js        # Week 3: TheMealDB fetch + ingredient parsing
    └── components/
        ├── Header.jsx
        ├── RecipeCard.jsx
        ├── IngredientList.jsx
        └── DishStage3D.jsx   # Week 3: Three.js 3D dish view
```

---

## 🚀 Getting Started

**Prerequisites:** Node.js 18+ and npm

```bash
# 1. Clone the repository
git clone https://github.com/MADHUMITHA9971/PIXEL-FLAVOR-MATRIX.git
cd PIXEL-FLAVOR-MATRIX

# 2. Install dependencies (includes react-router-dom and three)
npm install

# 3. Start the dev server
npm run dev
```

Other scripts:

```bash
npm run build     # Production build
npm run preview   # Preview the production build
```

---

## 🗺️ Roadmap

- [x] Vite + React setup, cleaned of starter code
- [x] 8-recipe local dataset
- [x] Modular Header, RecipeCard, IngredientList components
- [x] `.map()` rendering with unique keys
- [x] Responsive equal-height grid
- [x] Veg / Non-Veg badges and dietary filter
- [x] Search by recipe name or ingredient
- [x] Recipe detail view / modal
- [ ] Dark mode
- [x] Favorites saved in localStorage

---

## 💡 What I Learned

- Structuring a React app into small, reusable components
- Passing data down through props instead of hardcoding content
- Managing UI state (`useState`) for filtering
- Building responsive layouts with CSS Grid, without a framework

**In Week 3**

- Fetching external API data in React with `useEffect` and form submissions while handling loading, empty, and error states.
- Normalizing inconsistent API fields (`strIngredient1..20` and `strMeasure1..20`) into clean UI data.
- Setting up client-side routes (`/`, `/recipe/:id`) with `react-router-dom` and `useParams()`.
- Integrating a Three.js 3D view into a React component with proper cleanup and touch/pointer interaction.

---

## 👩‍💻 Author

**Madhu Mitha**
Frontend Engineer Intern @ SkillMe

[GitHub](https://github.com/MADHUMITHA9971)

⭐ If you like this project, give it a star!
