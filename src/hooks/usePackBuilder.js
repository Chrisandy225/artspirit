import { useEffect, useReducer } from "react";
import { CATEGORIES, PACKS, OPTIONS_CATALOG, formatFCFA } from "../data/pricing";

const STORAGE_KEY = "artspirit_pack_builder";

// 6 étapes : Type -> Formule -> Options -> Créneau -> Récap -> Contact.
// Le pack est une prestation comme une autre : il doit lui aussi être adossé
// à un créneau réservé (même logique que /reserver), d'où l'étape Créneau
// intercalée avant le récapitulatif.
export const TOTAL_STEPS = 6;
export const STEP = { TYPE: 1, FORMULA: 2, OPTIONS: 3, SLOT: 4, SUMMARY: 5, CONTACT: 6 };

const initialState = {
  step: 1,
  sessionType: null, // id de catégorie (studio / exterieur / evenementiel)
  formulaId: null, // id du pack de base choisi
  optionCounters: {}, // { [optionId]: number } pour les options de type "counter"
  optionToggles: {}, // { [optionId]: boolean } pour les options de type "toggle"
  slot: null, // { date, start, end } — créneau réservé, obligatoire comme pour /reserver
  contact: { fullName: "", email: "", phone: "", message: "" },
};

function loadInitialState() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw);
    return { ...initialState, ...parsed };
  } catch {
    return initialState;
  }
}

function reducer(state, action) {
  switch (action.type) {
    case "SET_SESSION_TYPE":
      return { ...state, sessionType: action.payload, formulaId: null };
    case "SET_FORMULA":
      return { ...state, formulaId: action.payload };
    case "SET_TOGGLE":
      return {
        ...state,
        optionToggles: { ...state.optionToggles, [action.payload.id]: action.payload.value },
      };
    case "SET_COUNTER":
      return {
        ...state,
        optionCounters: {
          ...state.optionCounters,
          [action.payload.id]: Math.max(0, action.payload.value),
        },
      };
    case "SET_SLOT":
      return { ...state, slot: action.payload };
    case "SET_CONTACT_FIELD":
      return {
        ...state,
        contact: { ...state.contact, [action.payload.field]: action.payload.value },
      };
    case "GO_TO_STEP":
      return { ...state, step: action.payload };
    case "NEXT_STEP":
      return { ...state, step: Math.min(TOTAL_STEPS, state.step + 1) };
    case "PREV_STEP":
      return { ...state, step: Math.max(1, state.step - 1) };
    case "RESET":
      return initialState;
    default:
      return state;
  }
}

export function usePackBuilder() {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitialState);

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const category = CATEGORIES.find((c) => c.id === state.sessionType) || null;
  const formulas = state.sessionType ? PACKS[state.sessionType] || [] : [];
  const selectedFormula = formulas.find((f) => f.id === state.formulaId) || null;

  const selectedOptions = OPTIONS_CATALOG.map((opt) => {
    if (opt.type === "toggle") {
      const active = Boolean(state.optionToggles[opt.id]);
      return { ...opt, active, quantity: active ? 1 : 0, subtotal: active ? opt.price : 0 };
    }
    const quantity = state.optionCounters[opt.id] || 0;
    return { ...opt, active: quantity > 0, quantity, subtotal: quantity * opt.price };
  });

  const optionsTotal = selectedOptions.reduce((sum, o) => sum + o.subtotal, 0);
  const basePrice = selectedFormula ? selectedFormula.price : 0;
  const total = basePrice + optionsTotal;

  const activeOptionsLabels = selectedOptions
    .filter((o) => o.active)
    .map((o) => (o.type === "counter" ? `${o.label} x${o.quantity}` : o.label));

  const canGoNext = (() => {
    switch (state.step) {
      case STEP.TYPE:
        return Boolean(state.sessionType);
      case STEP.FORMULA:
        return Boolean(state.formulaId);
      case STEP.OPTIONS:
        return true;
      case STEP.SLOT:
        return Boolean(state.slot);
      case STEP.SUMMARY:
        return true;
      default:
        return false;
    }
  })();

  return {
    state,
    dispatch,
    category,
    formulas,
    selectedFormula,
    selectedOptions,
    activeOptionsLabels,
    basePrice,
    optionsTotal,
    total,
    formattedTotal: formatFCFA(total),
    canGoNext,
  };
}
