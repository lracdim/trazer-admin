import { useEffect, useState } from "react";
import api from "../../api/client";

const WEEK_DAYS = [1, 2, 3, 4, 5, 6, 0]; // Monday (1) to Sunday (0)
const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const getWeekDates = () => {
  const today = new Date();
  const day = today.getDay();
  const diff = today.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is sunday
  const monday = new Date(today.setDate(diff));

  return WEEK_DAYS.map((d, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    return {
      dayOfWeek: d,
      name: DAY_NAMES[d],
      dateString: date.toISOString().split("T")[0],
    };
  });
};

export default function SchedulePage() {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [guards, setGuards] = useState<any[]>([]);
  const [sites, setSites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    guardId: "",
    siteId: "",
    dayOfWeek: 1,
    startTime: "08:00",
    endTime: "17:00",
  });

  const load = async () => {
    try {
      const [s, g, st] = await Promise.all([
        api.get("/supervisor/schedules"),
        api.get("/supervisor/guards"),
        api.get("/supervisor/sites"),
      ]);
      setSchedules(s.data.data);
      setGuards(g.data.data);
      setSites(st.data.data);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async () => {
    if (!form.guardId || !form.siteId) return;
    try {
      const r = await api.post("/supervisor/schedules", form);
      setSchedules([r.data.data, ...schedules]);
      setShowForm(false);
      setForm({
        guardId: "",
        siteId: "",
        dayOfWeek: 1,
        startTime: "08:00",
        endTime: "17:00",
      });
    } catch (e: any) {
      alert(e.response?.data?.message || "Error creating schedule");
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent opening form
    if (!confirm("Delete this schedule?")) return;
    try {
      await api.delete(`/supervisor/schedules/${id}`);
      setSchedules(schedules.filter((s) => s.id !== id));
    } catch { }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center py-20">
        <span className="h-8 w-8 animate-spin rounded-full border-3 border-electric-500/30 border-t-electric-400" />
      </div>
    );

  const weekDates = getWeekDates();

  // Group schedules by site
  const schedulesBySite = sites.map((site) => {
    return {
      site,
      schedules: schedules.filter((s) => s.siteId === site.id),
    };
  });

  return (
    <div className="px-8 py-6 pb-20 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Schedule Calendar</h1>
          <p className="text-sm text-slate-400">
            Assign guards to sites with weekly shift times
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary shadow-lg shadow-electric-500/20"
        >
          {showForm ? "Close Form" : "+ Add Schedule"}
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="glass-card p-6 mb-8 border border-electric-500/20 animate-fade-in">
          <h3 className="text-lg font-bold mb-4 text-electric-400">
            New Schedule Assignment
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Guard
              </label>
              <select
                className="w-full mt-1.5 rounded-lg bg-navy-800 border border-navy-600 px-4 py-2.5 text-sm focus:border-electric-500 focus:outline-none focus:ring-1 focus:ring-electric-500 transition-all"
                value={form.guardId}
                onChange={(e) => setForm({ ...form, guardId: e.target.value })}
              >
                <option value="">Select Guard</option>
                {guards.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.badgeId})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Site
              </label>
              <select
                className="w-full mt-1.5 rounded-lg bg-navy-800 border border-navy-600 px-4 py-2.5 text-sm focus:border-electric-500 focus:outline-none focus:ring-1 focus:ring-electric-500 transition-all"
                value={form.siteId}
                onChange={(e) => setForm({ ...form, siteId: e.target.value })}
              >
                <option value="">Select Site</option>
                {sites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Day
              </label>
              <select
                className="w-full mt-1.5 rounded-lg bg-navy-800 border border-navy-600 px-4 py-2.5 text-sm focus:border-electric-500 focus:outline-none focus:ring-1 focus:ring-electric-500 transition-all"
                value={form.dayOfWeek}
                onChange={(e) =>
                  setForm({ ...form, dayOfWeek: parseInt(e.target.value) })
                }
              >
                {WEEK_DAYS.map((d, i) => (
                  <option key={i} value={d}>
                    {DAY_NAMES[d]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Start Time
              </label>
              <input
                type="time"
                className="w-full mt-1.5 rounded-lg bg-navy-800 border border-navy-600 px-4 py-2.5 text-sm focus:border-electric-500 focus:outline-none focus:ring-1 focus:ring-electric-500 transition-all"
                value={form.startTime}
                onChange={(e) =>
                  setForm({ ...form, startTime: e.target.value })
                }
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                End Time
              </label>
              <input
                type="time"
                className="w-full mt-1.5 rounded-lg bg-navy-800 border border-navy-600 px-4 py-2.5 text-sm focus:border-electric-500 focus:outline-none focus:ring-1 focus:ring-electric-500 transition-all"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              />
            </div>
          </div>
          <div className="flex justify-end mt-5">
            <button onClick={handleCreate} className="btn btn-primary px-6">
              Confirm Schedule
            </button>
          </div>
        </div>
      )}

      {/* Calendar Grid */}
      <div className="overflow-x-auto rounded-xl border border-navy-700 bg-navy-900 shadow-xl scrollbar-thin scrollbar-thumb-navy-600">
        <table className="w-full min-w-[1200px] border-collapse text-sm">
          <thead>
            <tr>
              {weekDates.map((dateObj, i) => (
                <th
                  key={i}
                  className="bg-[#004e8a] text-white py-4 px-3 text-center border-l border-r border-[#003b6d] w-1/7 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                >
                  <div className="font-bold text-sm tracking-wide">
                    {dateObj.dateString}
                  </div>
                  <div className="font-medium text-[11px] text-blue-200 mt-1 uppercase tracking-widest">
                    {dateObj.name}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {schedulesBySite.map((siteGroup) => (
              <tr key={siteGroup.site.id}>
                {weekDates.map((dateObj, colIndex) => {
                  const daySchedules = siteGroup.schedules.filter(
                    (s) => s.dayOfWeek === dateObj.dayOfWeek,
                  );

                  return (
                    <td
                      key={colIndex}
                      className={`align-top border border-navy-700 p-3 min-w-[180px] bg-navy-800/30 hover:bg-navy-800/50 transition-colors cursor-pointer relative group/cell`}
                      onClick={() => {
                        setForm({
                          ...form,
                          siteId: siteGroup.site.id,
                          dayOfWeek: dateObj.dayOfWeek,
                        });
                        setShowForm(true);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      <div className="font-bold text-xs uppercase text-slate-300 mb-3 tracking-wider flex items-center gap-2">
                        {siteGroup.site.name}
                      </div>
                      {daySchedules.length > 0 ? (
                        <div className="space-y-2">
                          {daySchedules.map((schedule) => {
                            // Calculate hours
                            const start = new Date(
                              `1970-01-01T${schedule.startTime}`,
                            );
                            const end = new Date(
                              `1970-01-01T${schedule.endTime}`,
                            );
                            let diff =
                              (end.getTime() - start.getTime()) / 3600000;
                            if (diff < 0) diff += 24; // Handle overnight shifts

                            return (
                              <div
                                key={schedule.id}
                                className="bg-navy-900 rounded-lg p-3 shadow-lg border border-navy-600 flex justify-between items-start group relative overflow-hidden transition-all hover:border-electric-500 border-l-2 border-l-electric-500"
                              >
                                <div className="pl-1">
                                  <div className="font-medium text-slate-200 text-[13px] whitespace-nowrap">
                                    {schedule.guardName}
                                  </div>
                                  <div className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest">
                                    Static Guard
                                  </div>
                                </div>
                                <div className="text-right flex flex-col items-end justify-between h-full pl-2">
                                  <div className="font-mono text-[11px] text-electric-300 font-bold tracking-tight mb-1 whitespace-nowrap">
                                    {schedule.startTime} - {schedule.endTime}
                                  </div>
                                  <div className="text-[10px] text-slate-500 mb-2">
                                    {diff.toFixed(2)} Hours
                                  </div>
                                  <div
                                    className="text-[10px] uppercase tracking-widest text-slate-400 truncate w-[60px] text-right"
                                    title={siteGroup.site.name}
                                  >
                                    {siteGroup.site.name}
                                  </div>
                                  <button
                                    onClick={(e) =>
                                      handleDelete(schedule.id, e)
                                    }
                                    className="absolute bottom-2 right-2 text-slate-500 hover:text-danger-400 opacity-0 group-hover:opacity-100 transition-all p-1 bg-navy-800 rounded-full"
                                    title="Delete Schedule"
                                  >
                                    <svg
                                      width="12"
                                      height="12"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    >
                                      <path d="M3 6h18"></path>
                                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                    </svg>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="h-full flex items-center justify-center py-4 opacity-0 group-hover/cell:opacity-100 transition-opacity">
                          <span className="text-[10px] text-electric-400 uppercase tracking-widest font-bold">
                            + Assign
                          </span>
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
            {schedulesBySite.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="text-center p-12 bg-navy-800/30 border border-navy-700"
                >
                  <p className="text-lg font-semibold text-slate-300">
                    No schedules yet
                  </p>
                  <p className="text-sm text-slate-500 mt-1">
                    Add sites and assign guards to see the calendar.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex gap-2 justify-end">
        <span className="text-[10px] text-slate-500 uppercase tracking-wider flex items-center gap-1">
          <span className="w-2 h-2 rounded bg-electric-500"></span>
          Static Guard Shift
        </span>
      </div>
    </div>
  );
}
