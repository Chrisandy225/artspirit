import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import clsx from "clsx";
import { fetchAvailability, fetchMonthAvailability } from "../../lib/bookingApi";
// Note: chemin relatif "../../lib" volontairement identique à celui utilisé
// depuis n'importe quel dossier situé à 2 niveaux sous src/ (pages/X/Y ou
// components/booking) — ce composant est partagé entre /reserver et /creer-pack.

const WEEKDAY_LABELS = ["D", "L", "M", "M", "J", "V", "S"];
const MONTH_LABELS = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

function toDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Calendrier de sélection date + créneau.
 * - Grille mensuelle à gauche/haut pour choisir un jour
 * - Une fois un jour choisi, on interroge /api/availability et on affiche les créneaux libres
 *
 * Callback `onSelect({ date, start, end })` déclenché quand l'utilisateur choisit un créneau.
 */
export default function SlotCalendar({ onSelect, selected }) {
  const today = useMemo(() => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return t;
  }, []);

  const [viewMonth, setViewMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dayInfo, setDayInfo] = useState(null);
  const [monthDays, setMonthDays] = useState({}); // { 'YYYY-MM-DD': { open, full } }
  const [monthLoading, setMonthLoading] = useState(false);

  const daysGrid = useMemo(() => buildMonthGrid(viewMonth), [viewMonth]);

  // Charge la disponibilité globale du mois (jours pleins/fermés) à chaque changement de mois,
  // pour griser directement les journées complètes dans la grille — sans attendre un clic.
  useEffect(() => {
    let cancelled = false;
    setMonthLoading(true);
    fetchMonthAvailability(viewMonth.getFullYear(), viewMonth.getMonth() + 1)
      .then((data) => {
        if (!cancelled) setMonthDays(data.days || {});
      })
      .catch(() => {
        if (!cancelled) setMonthDays({});
      })
      .finally(() => {
        if (!cancelled) setMonthLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [viewMonth]);

  useEffect(() => {
    if (!selectedDate) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setSlots([]);

    fetchAvailability(toDateStr(selectedDate))
      .then((data) => {
        if (cancelled) return;
        setSlots(data.slots || []);
        setDayInfo(data);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedDate]);

  const canGoPrevMonth =
    viewMonth.getFullYear() > today.getFullYear() ||
    (viewMonth.getFullYear() === today.getFullYear() && viewMonth.getMonth() > today.getMonth());

  return (
    <div className="grid md:grid-cols-2 gap-8">
      {/* Colonne calendrier */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={() => canGoPrevMonth && setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1))}
            disabled={!canGoPrevMonth}
            className={clsx(
              "p-2 rounded-full border border-surface-border transition-colors",
              canGoPrevMonth ? "hover:bg-surface-cardHover text-paper" : "text-grey-300 cursor-not-allowed"
            )}
            aria-label="Mois précédent"
          >
            <ChevronLeft size={18} />
          </button>
          <p className="font-display font-semibold text-lg">
            {MONTH_LABELS[viewMonth.getMonth()]} {viewMonth.getFullYear()}
          </p>
          <button
            type="button"
            onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1))}
            className="p-2 rounded-full border border-surface-border hover:bg-surface-cardHover text-paper transition-colors"
            aria-label="Mois suivant"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs text-grey-400 mb-2">
          {WEEKDAY_LABELS.map((d, i) => (
            <div key={i}>{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {daysGrid.map((cell, i) => {
            if (!cell) return <div key={i} />;
            const cellDateStr = toDateStr(cell);
            const dayMeta = monthDays[cellDateStr];
            const isPast = cell < today;
            const isFull = dayMeta && (dayMeta.full || !dayMeta.open);
            const isDisabled = isPast || isFull;
            const isSelected = selectedDate && cellDateStr === toDateStr(selectedDate);
            return (
              <button
                key={i}
                type="button"
                disabled={isDisabled}
                title={isFull && !isPast ? "Complet" : undefined}
                onClick={() => setSelectedDate(cell)}
                className={clsx(
                  "aspect-square rounded-lg text-sm font-medium transition-colors duration-200",
                  isDisabled && "text-grey-300 cursor-not-allowed line-through decoration-grey-300/60",
                  !isDisabled && !isSelected && "text-paper hover:bg-surface-cardHover",
                  isSelected && "bg-brand-red text-white"
                )}
              >
                {cell.getDate()}
              </button>
            );
          })}
        </div>
        {monthLoading && (
          <p className="mt-2 text-xs text-grey-500 flex items-center gap-1.5">
            <Loader2 size={12} className="animate-spin" /> Mise à jour des disponibilités…
          </p>
        )}
      </div>

      {/* Colonne créneaux */}
      <div>
        <p className="font-display font-semibold text-lg mb-4">
          {selectedDate
            ? `Créneaux du ${selectedDate.getDate()} ${MONTH_LABELS[selectedDate.getMonth()]}`
            : "Choisissez d'abord une date"}
        </p>

        {!selectedDate && (
          <p className="text-sm text-grey-400">Les créneaux disponibles s'affichent ici une fois une date sélectionnée.</p>
        )}

        {selectedDate && loading && (
          <div className="flex items-center gap-2 text-grey-400 text-sm">
            <Loader2 size={16} className="animate-spin" />
            Chargement des créneaux…
          </div>
        )}

        {selectedDate && !loading && error && (
          <p className="text-sm text-brand-red">{error}</p>
        )}

        {selectedDate && !loading && !error && dayInfo && !dayInfo.open && (
          <p className="text-sm text-grey-400">
            {dayInfo.reason || "Le studio est fermé ce jour-là."} Choisissez une autre date.
          </p>
        )}

        {selectedDate && !loading && !error && dayInfo?.open && slots.length === 0 && (
          <p className="text-sm text-grey-400">Plus aucun créneau disponible ce jour-là. Essayez un autre jour.</p>
        )}

        {selectedDate && !loading && !error && slots.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {slots.map((slot) => {
              const isSelected =
                selected && toDateStr(selectedDate) === selected.date && slot.start === selected.start;
              return (
                <button
                  key={slot.start}
                  type="button"
                  onClick={() =>
                    onSelect({ date: toDateStr(selectedDate), start: slot.start, end: slot.end })
                  }
                  className={clsx(
                    "py-2 rounded-lg text-sm font-medium border transition-colors duration-200",
                    isSelected
                      ? "bg-brand-red text-white border-brand-red"
                      : "border-surface-border text-paper hover:border-brand-red"
                  )}
                >
                  {slot.start}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// Construit la grille du mois avec des cases vides avant le 1er jour (aligné sur dimanche = colonne 0).
function buildMonthGrid(monthDate) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = firstDay.getDay(); // 0 = dimanche

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  return cells;
}
