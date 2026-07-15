import { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { ChevronDown, Check, Plus } from "lucide-react";
import toast from "react-hot-toast";
import { switchOrganization } from "../../features/organizations/organizationSlice.js";

export default function OrgSwitcher() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { list, active } = useSelector((state) => state.organizations);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const handleSwitch = async (orgId) => {
    if (orgId === active?._id) {
      setOpen(false);
      return;
    }
    const result = await dispatch(switchOrganization(orgId));
    if (switchOrganization.fulfilled.match(result)) {
      toast.success("Switched organization");
    }
    setOpen(false);
  };

  if (!active) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium
          text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary-600 text-xs font-bold text-white">
          {active.name?.[0]?.toUpperCase()}
        </span>
        <span className="max-w-[140px] truncate">{active.name}</span>
        <ChevronDown className="h-4 w-4 text-slate-400" />
      </button>

      {open && (
        <div className="absolute left-0 z-40 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-800 dark:bg-slate-900">
          <p className="px-2.5 py-1.5 text-xs font-medium uppercase tracking-wide text-slate-400">
            Organizations
          </p>
          <div className="max-h-64 overflow-y-auto">
            {list.map((org) => (
              <button
                key={org._id}
                onClick={() => handleSwitch(org._id)}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm text-slate-700
                  hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span className="flex items-center gap-2 truncate">
                  <span className="flex h-5 w-5 items-center justify-center rounded bg-slate-200 text-[10px] font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-200">
                    {org.name?.[0]?.toUpperCase()}
                  </span>
                  <span className="truncate">{org.name}</span>
                </span>
                {org._id === active._id && <Check className="h-4 w-4 text-primary-600" />}
              </button>
            ))}
          </div>
          <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
          <button
            onClick={() => {
              setOpen(false);
              navigate("/organizations/new");
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-primary-600
              hover:bg-primary-50 dark:hover:bg-primary-950/40"
          >
            <Plus className="h-4 w-4" />
            Create organization
          </button>
        </div>
      )}
    </div>
  );
}
