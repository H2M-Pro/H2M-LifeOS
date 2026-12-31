
import { useEffect, useMemo, useState } from "react";
import { loadPlanning, savePlanning } from "./utils/planningStorage";
import "./Planning.css";

const GOALS = [
  "Strengthen Relationship with God",
  "Academic Excellence",
  "Become a Competent Software Developer",
  "Build and Deploy Practical Software Projects",
  "Financial Discipline",
  "Leadership and Communication",
  "Health and Well-being",
  "Meaningful Relationships and Impact",
];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const today = () => {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

const createId = () =>
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const createActivity = () => ({
  id: createId(),
  activity: "",
  locked: false,
  startTime: "",
  endTime: "",
  completed: false,
});

function createEmptyDailyPlan() {
  return {
    intention: "",
    notes: "",
    activities: [],
  };
}

function normalizeActivities(activities) {
  if (!Array.isArray(activities)) return [];

  return activities.map((item) => ({
    id: item.id || createId(),
    activity: item.activity || "",
    locked:
      typeof item.locked === "boolean"
        ? item.locked
        : Boolean(item.activity?.trim()),
    startTime: item.startTime || "",
    endTime: item.endTime || "",
    completed: Boolean(item.completed),
  }));
}

function normalizeDailyPlan(plan = {}) {
  return {
    intention: plan.intention || "",
    notes: plan.notes || "",
    activities: normalizeActivities(plan.activities),
  };
}

function durationBetween(start, end) {
  if (!start || !end) return 0;

  const [startHour, startMinute] = start.split(":").map(Number);
  const [endHour, endMinute] = end.split(":").map(Number);

  let difference =
    endHour * 60 + endMinute - (startHour * 60 + startMinute);

  if (difference < 0) difference += 24 * 60;

  return difference;
}

function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours && remainingMinutes) {
    return `${hours} hr ${remainingMinutes} min`;
  }

  if (hours) return `${hours} hr`;

  return `${remainingMinutes} min`;
}

function formatDate(dateString) {
  if (!dateString) return "";

  return new Date(`${dateString}T00:00:00`).toLocaleDateString(
    "en-GB",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );
}

function getPerformance(activities = []) {
  const namedActivities = activities.filter(
    (item) => item.activity.trim()
  );

  const completed = namedActivities.filter(
    (item) => item.completed
  ).length;

  const plannedMinutes = activities.reduce(
    (total, item) =>
      total + durationBetween(item.startTime, item.endTime),
    0
  );

  const completedMinutes = activities.reduce(
    (total, item) =>
      total +
      (item.completed
        ? durationBetween(item.startTime, item.endTime)
        : 0),
    0
  );

  const percentage = namedActivities.length
    ? Math.round((completed / namedActivities.length) * 100)
    : 0;

  return {
    total: namedActivities.length,
    completed,
    plannedMinutes,
    completedMinutes,
    percentage,
  };
}

function getRemark(percentage, total) {
  if (!total) return "No activities recorded yet";
  if (percentage >= 90) return "Excellent performance";
  if (percentage >= 75) return "Good performance";
  if (percentage >= 50) return "Fair performance";

  return "Needs improvement";
}

/* =====================================================
   REUSABLE ACTIVITY PLANNER
===================================================== */

function ActivityPlanner({
  title,
  description,
  activities,
  onChange,
  onAdd,
  periodLabel,
}) {
  const updateActivity = (id, field, value) => {
    onChange(
      activities.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  const removeActivity = (id) => {
    onChange(activities.filter((item) => item.id !== id));
  };

  const performance = getPerformance(activities);

  return (
    <section className="planning-activity-section">
      <div className="daily-schedule-heading">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>

        <button
          type="button"
          className="add-activity-button"
          onClick={onAdd}
        >
          + Add activity
        </button>
      </div>

      <div className="daily-schedule">
        <div className="schedule-table-header">
          <span>ACTIVITY</span>
          <span>START TIME</span>
          <span>END TIME</span>
          <span>DURATION</span>
          <span>STATUS</span>
          <span>ACTION</span>
        </div>

        {activities.length === 0 && (
          <div className="daily-empty-state">
            <h3>No activities added yet</h3>
            <p>
              Add activities to build your {periodLabel} timetable.
            </p>
          </div>
        )}

        {activities.map((item, index) => {
          const validActivity = item.activity.trim().length > 0;

          const duration = durationBetween(
            item.startTime,
            item.endTime
          );

          return (
            <div className="schedule-row" key={item.id}>
              <div className="schedule-activity-cell">
                <input
                  className="schedule-activity-input"
                  type="text"
                  value={item.activity}
                  disabled={item.locked}
                  placeholder={`Activity ${index + 1}`}
                  aria-label={`Activity ${index + 1} description`}
                  onChange={(event) =>
                    updateActivity(
                      item.id,
                      "activity",
                      event.target.value
                    )
                  }
                />

                {!item.locked ? (
                  <button
                    type="button"
                    className="activity-lock-button"
                    disabled={!validActivity}
                    onClick={() =>
                      updateActivity(item.id, "locked", true)
                    }
                  >
                    Lock description
                  </button>
                ) : (
                  <span className="activity-locked-label">
                    Description locked
                  </span>
                )}
              </div>

              <input
                type="time"
                className="schedule-time-input"
                value={item.startTime}
                aria-label={`Activity ${index + 1} start time`}
                onChange={(event) =>
                  updateActivity(
                    item.id,
                    "startTime",
                    event.target.value
                  )
                }
              />

              <input
                type="time"
                className="schedule-time-input"
                value={item.endTime}
                aria-label={`Activity ${index + 1} end time`}
                onChange={(event) =>
                  updateActivity(
                    item.id,
                    "endTime",
                    event.target.value
                  )
                }
              />

              <span className="schedule-duration">
                {duration ? formatDuration(duration) : "—"}
              </span>

              <label className="activity-completion">
                <input
                  type="checkbox"
                  checked={item.completed}
                  disabled={!validActivity || !item.locked}
                  onChange={(event) =>
                    updateActivity(
                      item.id,
                      "completed",
                      event.target.checked
                    )
                  }
                />

                <span>
                  {item.completed ? "Completed" : "Pending"}
                </span>
              </label>

              <button
                type="button"
                className="remove-activity-button"
                onClick={() => removeActivity(item.id)}
                aria-label="Remove activity"
                title="Remove activity"
              >
                ×
              </button>
            </div>
          );
        })}
      </div>

      <div className="daily-summary">
        <div>
          <span>Total planned activities</span>
          <strong>{performance.total}</strong>
        </div>

        <div>
          <span>Completed activities</span>
          <strong>{performance.completed}</strong>
        </div>

        <div>
          <span>Total planned time</span>
          <strong>{formatDuration(performance.plannedMinutes)}</strong>
        </div>

        <div>
          <span>Completed time</span>
          <strong>{formatDuration(performance.completedMinutes)}</strong>
        </div>
      </div>

      <div className="performance-panel">
        <div className="performance-heading">
          <span>Performance</span>
          <strong>{performance.percentage}%</strong>
        </div>

        <div className="performance-track">
          <div
            className="performance-progress"
            style={{ width: `${performance.percentage}%` }}
          />
        </div>

        <p>
          Current remark:{" "}
          <strong>
            {getRemark(performance.percentage, performance.total)}
          </strong>
        </p>
      </div>
    </section>
  );
}

/* =====================================================
   MAIN PLANNING COMPONENT
===================================================== */

function Planning() {
  const [activeTab, setActiveTab] = useState("daily");

  /* ---------------- YEARLY PLAN ---------------- */

  const [annual, setAnnual] = useState(() =>
    loadPlanning("annual", {
      year: 2027,
      vision: "",
      goals: {},
    })
  );

  /* ---------------- MONTHLY PLAN ---------------- */

  const [monthly, setMonthly] = useState(() => {
    const saved = loadPlanning("monthly", {
      month: MONTHS[new Date().getMonth()],
      year: 2027,
      objectives: "",
      expectedResults: "",
      notes: "",
      activities: [],
    });

    return {
      ...saved,
      activities: normalizeActivities(saved.activities),
    };
  });

  /* ---------------- WEEKLY PLAN ---------------- */

  const [weekly, setWeekly] = useState(() => {
    const saved = loadPlanning("weekly", {
      startDate: today(),
      endDate: "",
      objectives: "",
      priorities: "",
      expectedResults: "",
      notes: "",
      activities: [],
    });

    return {
      ...saved,
      activities: normalizeActivities(saved.activities),
    };
  });

  /* ---------------- DAILY PLANS BY DATE ---------------- */

  const [dailyDate, setDailyDate] = useState(today());

  const [dailyPlans, setDailyPlans] = useState(() => {
    const saved = loadPlanning("daily", {
      date: today(),
      intention: "",
      notes: "",
      activities: [],
    });

    // Load the new date-based format.
    if (
      saved.plansByDate &&
      typeof saved.plansByDate === "object"
    ) {
      return Object.fromEntries(
        Object.entries(saved.plansByDate).map(([date, plan]) => [
          date,
          normalizeDailyPlan(plan),
        ])
      );
    }

    // Migrate the previous single daily plan.
    // This prevents previously saved information from being lost.
    if (saved.date) {
      return {
        [saved.date]: normalizeDailyPlan(saved),
      };
    }

    return {};
  });

  // Get the saved plan for the currently selected date.
  // A date without a plan receives empty fields.
  const daily = dailyPlans[dailyDate] || createEmptyDailyPlan();

  /* ---------------- AUTOMATIC SAVING ---------------- */

  useEffect(() => {
    savePlanning("annual", annual);
  }, [annual]);

  useEffect(() => {
    savePlanning("monthly", monthly);
  }, [monthly]);

  useEffect(() => {
    savePlanning("weekly", weekly);
  }, [weekly]);

  useEffect(() => {
    savePlanning("daily", {
      date: dailyDate,
      plansByDate: dailyPlans,
    });
  }, [dailyDate, dailyPlans]);

  /* ---------------- NAVIGATION ---------------- */

  const tabs = [
    { id: "annual", number: "01", label: "Yearly" },
    { id: "monthly", number: "02", label: "Monthly" },
    { id: "weekly", number: "03", label: "Weekly" },
    { id: "daily", number: "04", label: "Daily" },
  ];

  /* ---------------- GENERAL UPDATE FUNCTIONS ---------------- */

  const updatePlan = (setter, field, value) => {
    setter((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const addActivity = (setter) => {
    setter((previous) => ({
      ...previous,
      activities: [
        ...previous.activities,
        createActivity(),
      ],
    }));
  };

  const updateActivities = (setter, activities) => {
    setter((previous) => ({
      ...previous,
      activities,
    }));
  };

  /* ---------------- DAILY UPDATE FUNCTIONS ---------------- */

  const updateDaily = (field, value) => {
    setDailyPlans((previous) => ({
      ...previous,
      [dailyDate]: {
        ...(previous[dailyDate] || createEmptyDailyPlan()),
        [field]: value,
      },
    }));
  };

  const updateDailyActivities = (activities) => {
    setDailyPlans((previous) => ({
      ...previous,
      [dailyDate]: {
        ...(previous[dailyDate] || createEmptyDailyPlan()),
        activities,
      },
    }));
  };

  const addDailyActivity = () => {
    setDailyPlans((previous) => ({
      ...previous,
      [dailyDate]: {
        ...(previous[dailyDate] || createEmptyDailyPlan()),
        activities: [
          ...(previous[dailyDate]?.activities || []),
          createActivity(),
        ],
      },
    }));
  };

  /* ---------------- PRINT FUNCTION ---------------- */

  const printPlan = async (period) => {
    document.body.dataset.printPeriod = period;

    try {
      const logo = document.querySelector(
        ".planning-print-brand img"
      );

      if (logo && !logo.complete) {
        await new Promise((resolve) => {
          logo.addEventListener("load", resolve, { once: true });
          logo.addEventListener("error", resolve, { once: true });
        });
      }

      if (logo?.decode) {
        await logo.decode().catch(() => {});
      }

      window.print();
    } finally {
      delete document.body.dataset.printPeriod;
    }
  };

  /* ---------------- REUSABLE ACTIVITY PLANNER ---------------- */

  const renderActivityPlanner = (
    title,
    description,
    period,
    data,
    setter
  ) => (
    <ActivityPlanner
      title={title}
      description={description}
      periodLabel={period}
      activities={data.activities}
      onChange={(items) => updateActivities(setter, items)}
      onAdd={() => addActivity(setter)}
    />
  );

  const dailyPerformance = useMemo(
    () => getPerformance(daily.activities),
    [daily.activities]
  );

  return (
    <main className="planning-page">

      {/* H2M BRANDING: PRINT ONLY */}

      <div className="planning-print-brand">
        <img
          src="/logos/h2mlogo_b.jpeg"
          alt="H2M logo"
        />

        <div>
          <h2>H2M LIFEOS</h2>
          <p>Personal Planning</p>
          <p>
            Rooted in God. Disciplined in Growth.
            Established for Impact.
          </p>
        </div>
      </div>

      {/* PAGE HEADER */}

      <header className="planning-header">
        <div>
          <span className="planning-eyebrow">
            H2M LIFEOS / PERSONAL ORGANISATION
          </span>

          <h1>My Planning</h1>

          <p>
            Be intentional about your time, priorities and direction.
          </p>
        </div>

        <div className="planning-save-status">
          <span className="save-indicator" />
          All changes are saved automatically
        </div>
      </header>

      {/* PLANNING NAVIGATION */}

      <nav className="planning-navigation">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={
              activeTab === tab.id
                ? "planning-nav-item active"
                : "planning-nav-item"
            }
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="planning-nav-number">
              {tab.number}
            </span>

            <span>{tab.label}</span>
          </button>
        ))}
      </nav>

      {/* =================================================
          YEARLY PLANNING
      ================================================= */}

      {activeTab === "annual" && (
        <section className="planning-workspace">

          <div className="planning-introduction">
            <span className="planning-eyebrow">
              2027 / YEARLY PLAN
            </span>

            <h2>My direction for the year.</h2>

            <p>
              Write your vision and the actions you intend to take
              towards each of your eight goals.
            </p>
          </div>

          <div className="writing-section">
            <label htmlFor="annual-vision">
              My overall vision for 2027
            </label>

            <textarea
              id="annual-vision"
              className="large-writing-area"
              value={annual.vision}
              onChange={(event) =>
                updatePlan(
                  setAnnual,
                  "vision",
                  event.target.value
                )
              }
              placeholder="What do I want 2027 to look like?"
            />
          </div>

          <div className="planning-divider-heading">
            <h3>My eight goals</h3>
            <span>Write your plans under each goal.</span>
          </div>

          <div className="annual-writing-list">
            {GOALS.map((goal, index) => (
              <article
                className="annual-writing-card"
                key={goal}
              >
                <div className="annual-writing-title">
                  <span>
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <h3>{goal}</h3>
                </div>

                <textarea
                  value={annual.goals?.[index + 1] || ""}
                  onChange={(event) =>
                    setAnnual((previous) => ({
                      ...previous,
                      goals: {
                        ...previous.goals,
                        [index + 1]: event.target.value,
                      },
                    }))
                  }
                  placeholder="Write what you plan to do..."
                />
              </article>
            ))}
          </div>

          <div className="planning-print-actions">
            <button
              type="button"
              onClick={() => printPlan("annual")}
            >
              Print yearly plan / Save as PDF
            </button>
          </div>

        </section>
      )}

      {/* =================================================
          MONTHLY PLANNING
      ================================================= */}

      {activeTab === "monthly" && (
        <section className="planning-workspace">

          <div className="planning-introduction">
            <span className="planning-eyebrow">
              2027 / MONTHLY PLAN
            </span>

            <h2>Plan your month.</h2>

            <p>
              Decide what deserves your attention and what you want
              to accomplish before the month ends.
            </p>
          </div>

          <div className="planning-date-fields">

            <div className="planning-period-selector">
              <label htmlFor="planning-month">
                Planning month
              </label>

              <select
                id="planning-month"
                value={monthly.month}
                onChange={(event) =>
                  updatePlan(
                    setMonthly,
                    "month",
                    event.target.value
                  )
                }
              >
                {MONTHS.map((month) => (
                  <option key={month} value={month}>
                    {month}
                  </option>
                ))}
              </select>
            </div>

            <div className="planning-period-selector">
              <label htmlFor="monthly-year">Year</label>

              <input
                id="monthly-year"
                type="number"
                min="2027"
                value={monthly.year}
                onChange={(event) =>
                  updatePlan(
                    setMonthly,
                    "year",
                    Number(event.target.value)
                  )
                }
              />
            </div>

          </div>

          <div className="writing-section">
            <label>What do I want to accomplish?</label>

            <textarea
              className="large-writing-area"
              value={monthly.objectives}
              onChange={(event) =>
                updatePlan(
                  setMonthly,
                  "objectives",
                  event.target.value
                )
              }
              placeholder="Write your main objectives for this month..."
            />
          </div>

          {renderActivityPlanner(
            "Monthly activity timetable",
            "Break your monthly objectives into activities.",
            "monthly",
            monthly,
            setMonthly
          )}

          <div className="writing-section">
            <label>What results do I expect?</label>

            <textarea
              value={monthly.expectedResults}
              onChange={(event) =>
                updatePlan(
                  setMonthly,
                  "expectedResults",
                  event.target.value
                )
              }
              placeholder="Describe the results you expect..."
            />
          </div>

          <div className="writing-section">
            <label>Additional thoughts</label>

            <textarea
              value={monthly.notes}
              onChange={(event) =>
                updatePlan(
                  setMonthly,
                  "notes",
                  event.target.value
                )
              }
              placeholder="Anything else you want to remember..."
            />
          </div>

          <div className="planning-print-actions">
            <button
              type="button"
              onClick={() => printPlan("monthly")}
            >
              Print monthly plan / Save as PDF
            </button>
          </div>

        </section>
      )}

      {/* =================================================
          WEEKLY PLANNING
      ================================================= */}

      {activeTab === "weekly" && (
        <section className="planning-workspace">

          <div className="planning-introduction">
            <span className="planning-eyebrow">
              2027 / WEEKLY PLAN
            </span>

            <h2>Make this week count.</h2>

            <p>
              Identify your priorities and the activities that
              deserve your attention this week.
            </p>
          </div>

          <div className="planning-date-fields">

            <div className="planning-period-selector">
              <label htmlFor="week-start">
                Week starting
              </label>

              <input
                id="week-start"
                type="date"
                value={weekly.startDate}
                onChange={(event) =>
                  updatePlan(
                    setWeekly,
                    "startDate",
                    event.target.value
                  )
                }
              />
            </div>

            <div className="planning-period-selector">
              <label htmlFor="week-end">
                Week ending
              </label>

              <input
                id="week-end"
                type="date"
                value={weekly.endDate}
                min={weekly.startDate}
                onChange={(event) =>
                  updatePlan(
                    setWeekly,
                    "endDate",
                    event.target.value
                  )
                }
              />
            </div>

          </div>

          <div className="writing-section">
            <label>
              What do I want to achieve this week?
            </label>

            <textarea
              className="large-writing-area"
              value={weekly.objectives}
              onChange={(event) =>
                updatePlan(
                  setWeekly,
                  "objectives",
                  event.target.value
                )
              }
              placeholder="Write your weekly objectives..."
            />
          </div>

          <div className="writing-section">
            <label>My main priorities</label>

            <textarea
              value={weekly.priorities}
              onChange={(event) =>
                updatePlan(
                  setWeekly,
                  "priorities",
                  event.target.value
                )
              }
              placeholder="What are the most important things I need to focus on?"
            />
          </div>

          {renderActivityPlanner(
            "Weekly activity timetable",
            "Break your priorities into activities.",
            "weekly",
            weekly,
            setWeekly
          )}

          <div className="writing-section">
            <label>Expected achievements</label>

            <textarea
              value={weekly.expectedResults}
              onChange={(event) =>
                updatePlan(
                  setWeekly,
                  "expectedResults",
                  event.target.value
                )
              }
              placeholder="What should be accomplished by the end of the week?"
            />
          </div>

          <div className="writing-section">
            <label>Additional thoughts</label>

            <textarea
              value={weekly.notes}
              onChange={(event) =>
                updatePlan(
                  setWeekly,
                  "notes",
                  event.target.value
                )
              }
              placeholder="Additional notes..."
            />
          </div>

          <div className="planning-print-actions">
            <button
              type="button"
              onClick={() => printPlan("weekly")}
            >
              Print weekly plan / Save as PDF
            </button>
          </div>

        </section>
      )}

      {/* =================================================
          DAILY PLANNING
          Each date has its own independent saved plan.
      ================================================= */}

      {activeTab === "daily" && (
        <section className="planning-workspace">

          <div className="planning-introduction">
            <span className="planning-eyebrow">
              DAILY / PERSONAL TIMETABLE
            </span>

            <h2>Plan tomorrow, today.</h2>

            <p>
              Before you sleep, decide how you intend to spend
              the next day.
            </p>
          </div>

          {/* SELECT DAILY DATE */}

          <div className="planning-period-selector daily-date-selector">

            <label htmlFor="daily-date">
              I am planning for
            </label>

            <input
              id="daily-date"
              type="date"
              value={dailyDate}
              onChange={(event) =>
                setDailyDate(event.target.value)
              }
            />

            {dailyDate && (
              <span>{formatDate(dailyDate)}</span>
            )}

          </div>

          {/* DAILY INTENTION */}

          <div className="writing-section">
            <label htmlFor="daily-intention">
              My intention for this day
            </label>

            <textarea
              id="daily-intention"
              className="daily-intention"
              value={daily.intention}
              onChange={(event) =>
                updateDaily("intention", event.target.value)
              }
              placeholder="What is the most important thing I want to achieve?"
            />
          </div>

          {/* DAILY ACTIVITY TIMETABLE */}

          <ActivityPlanner
            title="Daily activity timetable"
            description="Allocate time to each activity and mark it completed when finished."
            periodLabel="daily"
            activities={daily.activities}
            onChange={updateDailyActivities}
            onAdd={addDailyActivity}
          />

          {/* DAILY NOTES */}

          <div className="writing-section daily-notes">
            <label>Notes for this day</label>

            <textarea
              value={daily.notes}
              onChange={(event) =>
                updateDaily("notes", event.target.value)
              }
              placeholder="Anything you need to prepare, remember or consider..."
            />
          </div>

          {/* DAILY PRINT */}

          <div className="planning-print-actions">
            <button
              type="button"
              onClick={() => printPlan("daily")}
            >
              Print daily plan / Save as PDF
            </button>
          </div>

        </section>
      )}

      {/* FOOTER */}

      <footer className="planning-footer">
        <span>
          <span className="save-indicator" />
          Your planning is saved automatically on this device.
        </span>

        <span>H2M LIFEOS · 2027</span>
      </footer>

    </main>
  );
}

export default Planning;
