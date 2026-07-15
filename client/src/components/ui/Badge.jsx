const roleStyles = {
  owner: "bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300",
  admin: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  member: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

export default function Badge({ children, variant = "member", className = "" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize
        ${roleStyles[variant] || roleStyles.member} ${className}`}
    >
      {children}
    </span>
  );
}
