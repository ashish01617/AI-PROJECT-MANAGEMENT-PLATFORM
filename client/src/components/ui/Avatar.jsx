const SIZES = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-9 w-9 text-sm",
};

const COLORS = [
  "bg-rose-500", "bg-orange-500", "bg-amber-500", "bg-emerald-500",
  "bg-teal-500", "bg-sky-500", "bg-indigo-500", "bg-violet-500", "bg-pink-500",
];

/** Deterministic color per user id so the same person always gets the same avatar color. */
const colorForId = (id = "") => {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
  return COLORS[Math.abs(hash) % COLORS.length];
};

export default function Avatar({ user, size = "sm", className = "" }) {
  if (!user) return null;
  const initials = user.name
    ?.split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  if (user.avatar?.url) {
    return (
      <img
        src={user.avatar.url}
        alt={user.name}
        title={user.name}
        className={`rounded-full object-cover ring-2 ring-white dark:ring-slate-900 ${SIZES[size]} ${className}`}
      />
    );
  }

  return (
    <div
      title={user.name}
      className={`flex items-center justify-center rounded-full font-semibold text-white ring-2 ring-white dark:ring-slate-900
        ${SIZES[size]} ${colorForId(user._id || user.email)} ${className}`}
    >
      {initials}
    </div>
  );
}
