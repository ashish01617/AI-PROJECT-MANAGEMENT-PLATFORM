import { forwardRef } from "react";

const Select = forwardRef(({ label, error, id, children, className = "", ...props }, ref) => {
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
          {label}
        </label>
      )}
      <select
        id={id}
        ref={ref}
        className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none
          transition-colors focus:border-primary-500 focus:ring-2 focus:ring-primary-100
          dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-primary-900/40
          ${error ? "border-red-400" : "border-slate-300 dark:border-slate-700"}
          ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
    </div>
  );
});

Select.displayName = "Select";
export default Select;
