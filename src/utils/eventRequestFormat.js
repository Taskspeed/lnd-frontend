// Shared formatters for event request pages (admin list + details)

export const STATUS_COLORS = { Pending: "orange", Approved: "green", Disapproved: "negative" };

export const formatSource = (source) => {
  const value = (source || "").toLowerCase().trim();
  if (value === "in-house" || value === "inhouse") return "In-house";
  if (value === "external") return "External";
  return source || "—";
};

// "Pending" / "Disapprove" / "disapproved" -> matches STATUS_COLORS keys
export const formatStatus = (status) => {
  const value = (status || "pending").toLowerCase().trim();
  if (value === "approved" || value === "approve") return "Approved";
  if (value === "disapproved" || value === "disapprove") return "Disapproved";
  return "Pending";
};

// "08:00:00.0000000" -> "08:00 AM"
export const formatTime = (time) => {
  const match = String(time || "").match(/^(\d{1,2}):(\d{2})/);
  if (!match) return "";
  const hour = parseInt(match[1], 10);
  const period = hour >= 12 ? "PM" : "AM";
  return `${String(hour % 12 || 12).padStart(2, "0")}:${match[2]} ${period}`;
};

export const formatScheduleTimes = (schedule) =>
  [formatTime(schedule?.time_in), formatTime(schedule?.time_out)].filter(Boolean).join(" - ");

export const formatSchedules = (schedules, fallback) => {
  if (!Array.isArray(schedules) || !schedules.length) return fallback || "—";

  return schedules
    .map((s) => {
      const times = formatScheduleTimes(s);
      return times ? `${s.schedule_date} (${times})` : s.schedule_date;
    })
    .filter(Boolean)
    .join(", ");
};
