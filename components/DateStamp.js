import { getStatus } from "@/lib/dates";

const TONES = {
  fresh: "border-leaf text-leaf",
  soon: "border-sun text-sun",
  expired: "border-stamp text-stamp -rotate-2",
};

// The "use by" stamp: the one element every item card is built around.
export default function DateStamp({ days }) {
  const status = getStatus(days);
  let big;
  let small;
  if (days < 0) {
    big = Math.abs(days) > 99 ? "99+" : String(Math.abs(days));
    small = Math.abs(days) === 1 ? "day over" : "days over";
  } else if (days === 0) {
    big = "Today";
    small = "use now";
  } else {
    big = days > 99 ? "99+" : String(days);
    small = days === 1 ? "day left" : "days left";
  }
  return (
    <div
      className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-sm border-2 border-dashed bg-white ${TONES[status]}`}
      aria-label={`${big} ${small}`}
    >
      <span className={`font-stamp font-semibold leading-none ${big === "Today" ? "text-sm" : "text-2xl"}`}>{big}</span>
      <span className="mt-1 text-[11px] leading-none">{small}</span>
    </div>
  );
}
