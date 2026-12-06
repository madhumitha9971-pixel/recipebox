import { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "recipebox_week4_planner_v1";

const EMPTY_PLAN = {
  Mon: [],
  Tue: [],
  Wed: [],
  Thu: [],
  Fri: [],
  Sat: [],
  Sun: [],
};

export const DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function readInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { favourites: [], plan: { ...EMPTY_PLAN }, checkedItems: [] };
    }
    const parsed = JSON.parse(raw);
    const normalizedPlan = { ...EMPTY_PLAN };
    for (const day of DAYS_OF_WEEK) {
      normalizedPlan[day] = Array.isArray(parsed?.plan?.[day])
        ? parsed.plan[day]
        : [];
    }
    return {
      favourites: Array.isArray(parsed?.favourites) ? parsed.favourites : [],
      plan: normalizedPlan,
      checkedItems: Array.isArray(parsed?.checkedItems)
        ? parsed.checkedItems
        : [],
    };
  } catch {
    return { favourites: [], plan: { ...EMPTY_PLAN }, checkedItems: [] };
  }
}

const PlannerContext = createContext(null);

export function PlannerProvider({ children }) {
  const initial = readInitialState();
  const [favourites, setFavourites] = useState(initial.favourites);
  const [plan, setPlan] = useState(initial.plan);
  const [checkedItems, setCheckedItems] = useState(initial.checkedItems);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ favourites, plan, checkedItems })
      );
    } catch {
      // Ignore storage quota errors on mobile browsers
    }
  }, [favourites, plan, checkedItems]);

  function toggleFavourite(id) {
    const strId = String(id);
    setFavourites((prev) =>
      prev.includes(strId)
        ? prev.filter((item) => item !== strId)
        : [...prev, strId]
    );
  }

  function addRecipeToDay(day, recipeItem) {
    if (!DAYS_OF_WEEK.includes(day) || !recipeItem?.id) return;
    setPlan((prev) => ({
      ...prev,
      [day]: [...prev[day], recipeItem],
    }));
  }

  function removeRecipeFromDay(day, entryIndex) {
    if (!DAYS_OF_WEEK.includes(day)) return;
    setPlan((prev) => ({
      ...prev,
      [day]: prev[day].filter((_, idx) => idx !== entryIndex),
    }));
  }

  function toggleShoppingItem(ingredientName) {
    setCheckedItems((prev) =>
      prev.includes(ingredientName)
        ? prev.filter((item) => item !== ingredientName)
        : [...prev, ingredientName]
    );
  }

  const totalPlannedMeals = DAYS_OF_WEEK.reduce(
    (sum, day) => sum + plan[day].length,
    0
  );

  return (
    <PlannerContext.Provider
      value={{
        days: DAYS_OF_WEEK,
        favourites,
        plan,
        checkedItems,
        totalPlannedMeals,
        toggleFavourite,
        addRecipeToDay,
        removeRecipeFromDay,
        toggleShoppingItem,
      }}
    >
      {children}
    </PlannerContext.Provider>
  );
}

export function usePlanner() {
  const ctx = useContext(PlannerContext);
  if (!ctx) {
    throw new Error("usePlanner must be used inside a PlannerProvider");
  }
  return ctx;
}
