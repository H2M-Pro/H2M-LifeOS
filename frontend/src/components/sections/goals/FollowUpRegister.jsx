
import { useEffect, useState } from "react";

const STORAGE_KEY = "lifeos-2027-follow-ups";

const emptyActivity = {
  title: "",
  goalId: "",
  date: new Date().toISOString().slice(0, 10),
  description: "",
  status: "Planned",
  challenges: "",
  evidence: ""
};

function FollowUpRegister({ goals }) {
  const [activities, setActivities] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState(emptyActivity);
  const [editingId, setEditingId] = useState(null);
  const [filterGoal, setFilterGoal] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(activities));
  }, [activities]);

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value
    }));
  };

  const resetForm = () => {
    setForm(emptyActivity);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (
      !form.title.trim() ||
      !form.goalId ||
      !form.date ||
      !form.description.trim()
    ) {
      return;
    }

    if (editingId !== null) {
      setActivities((previous) =>
        previous.map((activity) =>
          activity.id === editingId
            ? {
                ...activity,
                ...form,
                title: form.title.trim(),
                description: form.description.trim()
              }
            : activity
        )
      );
    } else {
      const newActivity = {
        id: Date.now(),
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        createdAt: new Date().toISOString()
      };

      setActivities((previous) => [
        newActivity,
        ...previous
      ]);
    }

    resetForm();
  };

  const editActivity = (activity) => {
    setForm({
      title: activity.title,
      goalId: String(activity.goalId),
      date: activity.date,
      description: activity.description,
      status: activity.status,
      challenges: activity.challenges || "",
      evidence: activity.evidence || ""
    });

    setEditingId(activity.id);
    setShowForm(true);

    document.getElementById("follow-up-form")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  };

  const deleteActivity = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this activity record?"
    );

    if (!confirmed) return;

    setActivities((previous) =>
      previous.filter((activity) => activity.id !== id)
    );
  };

  const filteredActivities = activities.filter((activity) => {
    const matchesGoal =
      filterGoal === "all" ||
      String(activity.goalId) === filterGoal;

    const matchesStatus =
      filterStatus === "all" ||
      activity.status === filterStatus;

    return matchesGoal && matchesStatus;
  });

  const completedCount = activities.filter(
    (activity) => activity.status === "Completed"
  ).length;

  const inProgressCount = activities.filter(
    (activity) => activity.status === "In Progress"
  ).length;

  const plannedCount = activities.filter(
    (activity) => activity.status === "Planned"
  ).length;

  const getGoalTitle = (goalId) => {
    const goal = goals.find(
      (item) => item.id === Number(goalId)
    );

    return goal ? goal.title : "Unknown goal";
  };

  return (
    <section className="follow-up-section">

      {/* SECTION HEADER */}

      <div className="follow-up-heading">
        <div>
          <span className="follow-up-eyebrow">
            PERSONAL ACCOUNTABILITY / 2027
          </span>

          <h2>Follow-up Register</h2>

          <p>
            Record your actions, monitor your progress and
            remain accountable to your annual objectives.
          </p>
        </div>

        <button
          className="follow-up-add-button"
          onClick={() => {
            if (showForm && editingId === null) {
              resetForm();
            } else {
              setForm(emptyActivity);
              setEditingId(null);
              setShowForm(true);
            }
          }}
        >
          {showForm && editingId === null
            ? "Cancel"
            : "+ Add Activity"}
        </button>
      </div>

      {/* ACTIVITY STATISTICS */}

      <div className="follow-up-stats">

        <div className="follow-up-stat-card">
          <span>Total Activities</span>
          <strong>{activities.length}</strong>
        </div>

        <div className="follow-up-stat-card">
          <span>Planned</span>
          <strong>{plannedCount}</strong>
        </div>

        <div className="follow-up-stat-card">
          <span>In Progress</span>
          <strong>{inProgressCount}</strong>
        </div>

        <div className="follow-up-stat-card">
          <span>Completed</span>
          <strong>{completedCount}</strong>
        </div>

      </div>

      {/* ACTIVITY FORM */}

      {showForm && (
        <form
          id="follow-up-form"
          className="follow-up-form"
          onSubmit={handleSubmit}
        >
          <div className="follow-up-form-heading">
            <h3>
              {editingId !== null
                ? "Edit Activity"
                : "Record New Activity"}
            </h3>

            <p>
              Record an activity that contributes to one
              of your annual goals.
            </p>
          </div>

          <div className="follow-up-form-grid">

            <div className="follow-up-field">
              <label htmlFor="activity-title">
                Activity Title *
              </label>

              <input
                id="activity-title"
                type="text"
                value={form.title}
                onChange={(event) =>
                  updateForm("title", event.target.value)
                }
                placeholder="e.g. Completed Java programming exercises"
                required
              />
            </div>

            <div className="follow-up-field">
              <label htmlFor="activity-goal">
                Related Annual Goal *
              </label>

              <select
                id="activity-goal"
                value={form.goalId}
                onChange={(event) =>
                  updateForm("goalId", event.target.value)
                }
                required
              >
                <option value="">Select an annual goal</option>

                {goals.map((goal) => (
                  <option
                    key={goal.id}
                    value={goal.id}
                  >
                    {goal.id}. {goal.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="follow-up-field">
              <label htmlFor="activity-date">
                Activity Date *
              </label>

              <input
                id="activity-date"
                type="date"
                value={form.date}
                onChange={(event) =>
                  updateForm("date", event.target.value)
                }
                required
              />
            </div>

            <div className="follow-up-field">
              <label htmlFor="activity-status">
                Activity Status *
              </label>

              <select
                id="activity-status"
                value={form.status}
                onChange={(event) =>
                  updateForm("status", event.target.value)
                }
              >
                <option value="Planned">Planned</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div className="follow-up-field full-width">
              <label htmlFor="activity-description">
                Activity Description *
              </label>

              <textarea
                id="activity-description"
                value={form.description}
                onChange={(event) =>
                  updateForm("description", event.target.value)
                }
                placeholder="Describe what you did or what you intend to do..."
                rows="4"
                required
              />
            </div>

            <div className="follow-up-field full-width">
              <label htmlFor="activity-challenges">
                Challenges / Observations
              </label>

              <textarea
                id="activity-challenges"
                value={form.challenges}
                onChange={(event) =>
                  updateForm("challenges", event.target.value)
                }
                placeholder="What challenges did you encounter? What did you learn?"
                rows="3"
              />
            </div>

            <div className="follow-up-field full-width">
              <label htmlFor="activity-evidence">
                Evidence / Reference
              </label>

              <input
                id="activity-evidence"
                type="text"
                value={form.evidence}
                onChange={(event) =>
                  updateForm("evidence", event.target.value)
                }
                placeholder="e.g. GitHub repository, notes, document or reference link"
              />
            </div>

          </div>

          <div className="follow-up-form-actions">

            <button
              type="button"
              className="follow-up-cancel-button"
              onClick={resetForm}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="follow-up-save-button"
            >
              {editingId !== null
                ? "Update Activity"
                : "Save Activity"}
            </button>

          </div>
        </form>
      )}

      {/* FILTERS */}

      <div className="follow-up-filters">

        <div>
          <label htmlFor="filter-goal">
            Filter by Goal
          </label>

          <select
            id="filter-goal"
            value={filterGoal}
            onChange={(event) =>
              setFilterGoal(event.target.value)
            }
          >
            <option value="all">All Goals</option>

            {goals.map((goal) => (
              <option key={goal.id} value={goal.id}>
                {goal.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-status">
            Filter by Status
          </label>

          <select
            id="filter-status"
            value={filterStatus}
            onChange={(event) =>
              setFilterStatus(event.target.value)
            }
          >
            <option value="all">All Statuses</option>
            <option value="Planned">Planned</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

      </div>

      {/* ACTIVITY RECORDS */}

      <div className="follow-up-records-heading">
        <h3>Activity Records</h3>

        <span>
          {filteredActivities.length} record(s)
        </span>
      </div>

      {filteredActivities.length === 0 ? (
        <div className="follow-up-empty">
          <div className="follow-up-empty-icon">◎</div>

          <h3>No activity records found</h3>

          <p>
            {activities.length === 0
              ? "Start by recording your first activity toward achieving your 2027 goals."
              : "No activities match your selected filters."}
          </p>

          {activities.length === 0 && (
            <button
              onClick={() => setShowForm(true)}
              className="follow-up-add-button"
            >
              + Record First Activity
            </button>
          )}
        </div>
      ) : (
        <div className="follow-up-records">

          {filteredActivities.map((activity) => (
            <article
              className="follow-up-record"
              key={activity.id}
            >

              <div className="follow-up-record-top">

                <div>
                  <span className="follow-up-record-date">
                    {activity.date}
                  </span>

                  <h3>{activity.title}</h3>
                </div>

                <span
                  className={`follow-up-status status-${activity.status
                    .toLowerCase()
                    .replace(" ", "-")}`}
                >
                  {activity.status}
                </span>

              </div>

              <div className="follow-up-related-goal">
                <strong>Related goal:</strong>{" "}
                {getGoalTitle(activity.goalId)}
              </div>

              <p className="follow-up-description">
                {activity.description}
              </p>

              {activity.challenges && (
                <div className="follow-up-extra">
                  <strong>Challenges / Observations</strong>
                  <p>{activity.challenges}</p>
                </div>
              )}

              {activity.evidence && (
                <div className="follow-up-extra">
                  <strong>Evidence / Reference</strong>

                  <p>
                    {/^https?:\/\//i.test(activity.evidence) ? (
                      <a
                        href={activity.evidence}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {activity.evidence}
                      </a>
                    ) : (
                      activity.evidence
                    )}
                  </p>
                </div>
              )}

              <div className="follow-up-record-actions">

                <button
                  onClick={() => editActivity(activity)}
                  type="button"
                >
                  Edit
                </button>

                <button
                  onClick={() => deleteActivity(activity.id)}
                  type="button"
                  className="delete-activity-button"
                >
                  Delete
                </button>

              </div>

            </article>
          ))}

        </div>
      )}

    </section>
  );
}

export default FollowUpRegister;
