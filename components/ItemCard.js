import DateStamp from "./DateStamp";
import { daysUntil, describeDays, formatDate } from "@/lib/dates";

export default function ItemCard({ item, onEdit, onDelete }) {
  const { name, quantity, unit, category, expiryDate, notes } = item;
  const days = daysUntil(expiryDate);

  return (
    <li className="flex gap-4 rounded-md border border-line bg-white p-4">
      <DateStamp days={days} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <h3 className="truncate text-lg font-semibold">{name}</h3>
          <span className="text-sm text-ink-soft">
            {quantity} {unit}
          </span>
        </div>
        <p className="text-sm text-ink-soft">
          {category}, {describeDays(days).toLowerCase()} ({formatDate(expiryDate)})
        </p>
        {notes && <p className="mt-1 text-sm">{notes}</p>}
        {(onEdit || onDelete) && (
          <div className="mt-3 flex gap-2">
            {onEdit && (
              <button onClick={() => onEdit(item)} className="btn btn-ghost !px-4 !py-1.5">
                Edit
              </button>
            )}
            {onDelete && (
              <button onClick={() => onDelete(item)} className="btn btn-danger !px-4 !py-1.5">
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </li>
  );
}
