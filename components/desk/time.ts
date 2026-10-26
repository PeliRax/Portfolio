// The window and wall clock follow the real time in Texas (America/Chicago).
// The UTC offset is re-checked once a minute, so daylight saving just works.

let offsetMs = 0;
let checkedAt = -Infinity;

function refreshOffset(now: number) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(now));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)!.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  offsetMs = asUtc - Math.floor(now / 1000) * 1000;
  checkedAt = now;
}

/** Hours since midnight in Texas, as a fraction (21.5 = 9:30 pm). */
export function texasHours(now = Date.now()) {
  if (now - checkedAt > 60_000) refreshOffset(now);
  const local = new Date(now + offsetMs);
  return (
    local.getUTCHours() +
    local.getUTCMinutes() / 60 +
    local.getUTCSeconds() / 3600 +
    local.getUTCMilliseconds() / 3_600_000
  );
}
