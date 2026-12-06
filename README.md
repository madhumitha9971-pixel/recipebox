<div align="center">

# 🍳 RecipeBox

### Curated Kitchen Cards, built with React + Vite

A clean, responsive recipe showcase with prop-driven components, dietary filtering, live TheMealDB recipes, client-side routing, an interactive 3D dish viewer and a persistent weekly meal planner.

<br/>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/CSS3-Custom-1572B6?style=flat-square&logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/Three.js-3D-000000?style=flat-square&logo=threedotjs&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/Vercel-Deployed-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
  <img src="https://img.shields.io/badge/SkillMe-Internship-F97316?style=flat-square" alt="SkillMe" />
  <img src="https://img.shields.io/badge/License-MIT-22C55E?style=flat-square" alt="License" />
</p>

[**🚀 Live Demo**](https://recipebox-psi-black.vercel.app/) &nbsp;•&nbsp; [**📂 Repository**](https://github.com/madhumitha9971-pixel/recipebox) &nbsp;•&nbsp; [**📜 License**](./LICENSE)

<br/>

<img src="preview.png" alt="RecipeBox Preview" width="900" />

</div>

---

## 📑 Table of Contents

- [About](#-about)
- [Features](#-features)
- [Key Features](#-key-features)
- [Screenshots](#-screenshots)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Roadmap](#%EF%B8%8F-roadmap)
- [What I Learned](#-what-i-learned)
- [License](#-license)
- [Author](#-author)

---

## 📖 About

RecipeBox is my project for the **SkillMe Frontend Engineer Virtual Internship**, built week by week. It started with the fundamentals of modern React and grew into a live, routed, 3D-enabled recipe app with a weekly meal planner:

- **Component-based design:** small, reusable, single-purpose components.
- **Unidirectional data flow:** no hardcoded recipe text in the UI; everything arrives via props.
- **Dynamic list rendering:** `.map()` with stable `id` keys, with zero console warnings.
- **Live data & routing (Week 3):** real recipes from TheMealDB with `react-router-dom` detail pages.
- **Shared state & deployment (Week 4):** a weekly meal planner powered by React Context, persisted in `localStorage` and deployed on Vercel.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🥦 Dietary badges | Veg / Non-Veg indicator on every card, driven by `veg: true \| false` |
| 🔍 Diet filter | Instantly switch between All, Pure Veg and Non-Veg |
| 📐 Uniform cards | Ingredient lists are capped at 4 items with a `+X more...` note, so every row stays aligned |
| 📱 Responsive grid | CSS Grid with `auto-fill, minmax(290px, 1fr)` adapts across mobile, tablet and desktop |
| 📅 Weekly planner | Assign recipes to Mon–Sun and review them on a dedicated `/planner` page |
| 🛒 Shopping list | Deduplicated ingredient list built automatically from the whole week's plan |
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

> **Real Recipes from TheMealDB, Client-Side Routing & Interactive 3D Dish Preview**

- **Live TheMealDB Search:** Searches real recipes via `search.php?s=<query>`, loading a default `paneer` search on startup and handling **loading**, **"No recipes found"** (`meals: null`), and **network error** states cleanly.
- **Clean Ingredient & Step Parsing:** Transforms TheMealDB's `strIngredient1..20` and `strMeasure1..20` fields into a clean list with ingredient thumbnails and zero empty rows, plus formatted cooking instructions.
- **Client-Side Routing (`react-router-dom`):** Navigates between `/` and `/recipe/:id` using `useParams()` and `lookup.php?i=<id>` without full page reloads, backed by `vercel.json` rewrite support.
- **Interactive 3D Dish View:** Renders a Three.js turntable plate textured with the recipe image and orbiting ingredient markers, with drag-to-rotate and spin toggle support.
- **Surprise Me & Saved Favorites:** A **Surprise me** button (`random.php`) opens a random recipe page, plus `idMeal`-based saved favorites persisted in `localStorage`.

### Week 4 Meal Planner with Context & Deploy

> **Weekly Meal Planner, React Context, Automatic Shopping List & Live Deployment**

- **React Context & Persistence (`PlannerContext`):** Manages `favourites` and the weekly `plan` (`Mon`–`Sun`) across pages without long prop chains, syncing changes to `localStorage` and restoring them on reload.
- **Add to Plan on Recipe Page (`/recipe/:id`):** Includes a day dropdown (`Mon`–`Sun`) and an **Add to plan** button that saves the recipe's `id`, `name`, and `ingredients` to the chosen day.
- **Weekly Planner Page (`/planner`):** Displays all 7 days with their scheduled recipes and a **Remove** button on each entry.
- **Automatic Shopping List:** Combines ingredients from all planned recipes across the week, removes duplicates using a `Set`, and lets you tick items off with saved check states.
- **Responsive Deployment:** Built with Vite and deployed on Vercel for both desktop and mobile screens.

---

## 🖼️ Screenshots

> Week 4 screenshots live in the `screenshots/` folder of the repository.

| Recipe Detail & Add to Plan | 7-Day Planner & Shopping List |
|---|---|
| ![Recipe Detail and Add to Plan](./screenshots/week4-recipe-plan.png) | ![Weekly Planner and Shopping List](./screenshots/week4-planner-list.png) |

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | React 18 |
| **Build tool** | Vite 5 |
| **Routing** | `react-router-dom` |
| **State management** | React Context API (`PlannerContext`) |
| **Persistence** | Browser `localStorage` |
| **3D Graphics** | `three` (Three.js) |
| **API** | TheMealDB (`https://www.themealdb.com/api/json/v1/1/`) |
| **Styling** | Custom CSS (Grid, custom properties) |
| **Typography** | Fraunces + Plus Jakarta Sans (Google Fonts) |
| **Data** | Local JS module (`src/data/recipes.js`) + TheMealDB |
| **Deployment** | GitHub + Vercel |

---

## 🧩 Architecture

```mermaid
flowchart TD
    D[(recipes.js)] --> A[App.jsx<br/>filter state + grid]
    A -->|totalCount, showingCount| H[Header]
    A -->|recipe| R[RecipeCard]
    R -->|ingredients| I[IngredientList]

    P[PlannerContext<br/>favourites + weekly plan] --> A
    P --> RP[RecipePage<br/>Add to plan]
    P --> PP[PlannerPage<br/>7-day plan + shopping list]
    P <-->|sync| LS[(localStorage)]
```

| Component | Props / Source | Responsibility |
|---|---|---|
| `Header` | `totalCount`, `showingCount` | Branding, tagline and live recipe counter |
| `RecipeCard` | `recipe` (object) | Image, category, cook time, diet badge and ingredients |
| `IngredientList` | `ingredients` (array) | Semantic `<ul>` capped at 4 items with overflow count |
| `PlannerContext` | Context provider | Holds `favourites` and `plan`, persists to `localStorage` |
| `PlannerPage` | `PlannerContext` | Shows the 7-day plan, Remove buttons and the shopping list |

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

**Planner data shape**

```js
{
  Mon: [{ id: "52772", name: "Teriyaki Chicken Casserole", ingredients: ["Soy Sauce", "Water", "..."] }],
  Tue: [],
  Wed: [],
  Thu: [],
  Fri: [],
  Sat: [],
  Sun: []
}
```

---

## 📂 Project Structure

```text
recipebox/
├── index.html                # Fonts + root mount
├── package.json
├── vite.config.js
├── vercel.json               # SPA rewrite for client-side routing
├── LICENSE
├── preview.png               # README preview image
├── screenshots/              # Week 4 screenshots
└── src/
    ├── main.jsx              # React DOM entry (Router + PlannerProvider)
    ├── App.jsx               # Layout, filter state, responsive grid
    ├── App.css               # Theme, badges, grid styles
    ├── context/
    │   └── PlannerContext.jsx  # favourites + weekly plan, localStorage sync
    ├── data/
    │   └── recipes.js        # 8 curated recipes
    ├── pages/
    │   ├── RecipePage.jsx    # /recipe/:id detail page + Add to plan
    │   └── PlannerPage.jsx   # /planner weekly plan + shopping list
    ├── utils/
    │   └── mealApi.js        # TheMealDB fetch + ingredient parsing
    └── components/
        ├── Header.jsx
        ├── RecipeCard.jsx
        ├── IngredientList.jsx
        └── DishStage3D.jsx   # Three.js 3D dish view
```

---

## 🚀 Getting Started

**Prerequisites:** Node.js 18+ and npm

```bash
# 1. Clone the repository
git clone https://github.com/madhumitha9971-pixel/recipebox.git
cd recipebox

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
- [x] Favorites saved in localStorage
- [x] Live TheMealDB integration with loading / empty / error states
- [x] Client-side routing with `react-router-dom`
- [x] 3D dish view with Three.js
- [x] React Context (`PlannerContext`) for favourites and weekly plan
- [x] Add to plan from the recipe page
- [x] `/planner` page with 7-day view and Remove buttons
- [x] Deduplicated shopping list with saved check states
- [x] Responsive deployment on Vercel
- [ ] Recipe detail modal
- [ ] Dark mode

---

## 💡 What I Learned

- Structuring a React app into small, reusable components.
- Passing data down through props instead of hardcoding content.
- Managing UI state (`useState`) for filtering.
- Building responsive layouts with CSS Grid, without a framework.

**In Week 3**

- Fetching external API data in React with `useEffect` and form submissions while handling loading, empty, and error states.
- Normalizing inconsistent API fields (`strIngredient1..20` and `strMeasure1..20`) into clean UI data.
- Setting up client-side routes (`/`, `/recipe/:id`) with `react-router-dom` and `useParams()`.
- Integrating a Three.js 3D view into a React component with proper cleanup and touch/pointer interaction.

**In Week 4**

- Sharing state across pages with React Context instead of long prop chains.
- Persisting and restoring app state with `localStorage` so the plan survives a reload.
- Deduplicating data with a `Set` to build a clean shopping list from many recipes.
- Deploying a Vite app on Vercel and making it work on both desktop and mobile.

---

## 📜 License

This project is licensed under the **MIT License**. See the [LICENSE](./LICENSE) file for details.

---

## 👩‍💻 Author

<div align="center">

**Madhu Mitha**
Frontend Engineer Intern @ SkillMe

[![GitHub](https://img.shields.io/badge/GitHub-madhumitha9971--pixel-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/madhumitha9971-pixel)

<br/>

⭐ If you like this project, give it a star!

</div>
