import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import Input from "../../components/ui/Input.jsx";
import ThemeToggle from "../../components/ui/ThemeToggle.jsx";
import { organizationAPI } from "../../features/organizations/organizationAPI.js";

const DAY_MS = 24 * 60 * 60 * 1000;

const startOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1);
const endOfMonth = (d) => new Date(d.getFullYear(), d.getMonth() + 1, 0);
const sameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** Builds a 6-week grid (42 cells) so every month renders a consistent layout. */
const buildGrid = (monthDate) => {
  const first = startOfMonth(monthDate);
  const gridStart = new Date(first);
  gridStart.setDate(first.getDate() - first.getDay());
  return Array.from({ length: 42 }, (_, i) => new Date(gridStart.getTime() + i * DAY_MS));
};

export default function CalendarPage() {
  const { active } = useSelector((state) => state.organizations);
  const navigate = useNavigate();
  const [monthDate, setMonthDate] = useState(new Date());
  const [tasks, setTasks] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [newEventDate, setNewEventDate] = useState(null);
  const [eventTitle, setEventTitle] = useState("");

  const grid = useMemo(() => buildGrid(monthDate), [monthDate]);

  useEffect(() => {
    if (!active?._id) return;
    setLoading(true);
    const from = grid[0].toISOString();
    const to = grid[grid.length - 1].toISOString();
    organizationAPI
      .getCalendarFeed(active._id, from, to)
      .then(({ data }) => {
        setTasks(data.data.tasks);
        setEvents(data.data.events);
      })
      .catch(() => toast.error("Couldn't load the calendar"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?._id, monthDate]);

  const itemsForDay = (day) => {
    const dayTasks = tasks.filter((t) => t.dueDate && sameDay(new Date(t.dueDate), day));
    const dayEvents = events.filter((e) => sameDay(new Date(e.startDate), day));
    return { dayTasks, dayEvents };
  };

  const submitEvent = async () => {
    const trimmed = eventTitle.trim();
    if (!trimmed || !newEventDate) return;
    try {
      const iso = newEventDate.toISOString();
      const { data } = await organizationAPI.createEvent(active._id, {
        title: trimmed,
        startDate: iso,
        endDate: iso,
        allDay: true,
      });
      setEvents((prev) => [...prev, data.data.event]);
      toast.success("Event added");
    } catch (err) {
      toast.error(err.response?.data?.message || "Couldn't create event");
    }
    setEventTitle("");
    setModalOpen(false);
  };

  if (!active) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-surface-dark">
      <header className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-white">Calendar</h1>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setMonthDate(new Date(monthDate.getFullYear(), monthDate.getMonth() - 1, 1))}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="w-36 text-center text-sm font-medium text-slate-700 dark:text-slate-200">
              {monthDate.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
            </span>
            <button
              onClick={() => setMonthDate(new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 1))}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => {
              setNewEventDate(new Date());
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add event
          </Button>
          <ThemeToggle />
        </div>
      </header>

      <main className="p-6">
        <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 dark:border-slate-800 dark:bg-slate-800">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div
              key={d}
              className="bg-slate-50 py-2 text-center text-xs font-semibold text-slate-500 dark:bg-slate-900 dark:text-slate-400"
            >
              {d}
            </div>
          ))}
          {grid.map((day, i) => {
            const { dayTasks, dayEvents } = itemsForDay(day);
            const isCurrentMonth = day.getMonth() === monthDate.getMonth();
            const isToday = sameDay(day, new Date());
            return (
              <div
                key={i}
                onClick={() => {
                  setNewEventDate(day);
                  setModalOpen(true);
                }}
                className={`min-h-[110px] cursor-pointer bg-white p-1.5 hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800/60
                  ${!isCurrentMonth ? "opacity-40" : ""}`}
              >
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium
                    ${isToday ? "bg-primary-600 text-white" : "text-slate-600 dark:text-slate-300"}`}
                >
                  {day.getDate()}
                </span>
                <div className="mt-1 space-y-1">
                  {dayEvents.map((e) => (
                    <div
                      key={e._id}
                      className="truncate rounded px-1.5 py-0.5 text-[11px] font-medium text-white"
                      style={{ backgroundColor: e.color }}
                    >
                      {e.title}
                    </div>
                  ))}
                  {dayTasks.map((t) => (
                    <button
                      key={t._id}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        navigate(`/projects/${t.project._id}/board`);
                      }}
                      className="flex w-full items-center gap-1 truncate rounded px-1.5 py-0.5 text-left text-[11px] font-medium text-white"
                      style={{ backgroundColor: t.project?.color || "#6366f1" }}
                    >
                      {t.title}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        {loading && <p className="mt-3 text-sm text-slate-400">Loading…</p>}
      </main>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add calendar event">
        <div className="space-y-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {newEventDate?.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <Input
            label="Event title"
            value={eventTitle}
            onChange={(e) => setEventTitle(e.target.value)}
            placeholder="Sprint planning"
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              <X className="h-4 w-4" />
              Cancel
            </Button>
            <Button onClick={submitEvent}>Add event</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
