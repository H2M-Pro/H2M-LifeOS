
import { useEffect, useState } from "react";

const STORAGE_KEY = "lifeos-2027-weekly-reviews";

const getLocalDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getWeekDates = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const day = today.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;

  const monday = new Date(today);
  monday.setDate(today.getDate() + mondayOffset);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const dateDay = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${dateDay}`;
  };

  return {
    start: formatDate(monday),
    end: formatDate(sunday)
  };
};

const createEmptyReview = () => {
  const week = getWeekDates();

  return {
    weekStart: week.start,
    weekEnd: week.end,
    achievements: "",
    challenges: "",
    lessons: "",
    priorities: "",
    rating: "5",
    goalAssessments: {}
  };
};

function WeeklyReview({ goals = [] }) {
  const [reviews, setReviews] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState(createEmptyReview);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
  }, [reviews]);

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value
    }));
  };

  const updateGoalAssessment = (goalId, value) => {
    setForm((previous) => ({
      ...previous,
      goalAssessments: {
        ...previous.goalAssessments,
        [goalId]: value
      }
    }));
  };

  const resetForm = () => {
    setForm(createEmptyReview());
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (
      !form.weekStart ||
      !form.weekEnd ||
      form.weekEnd < form.weekStart ||
      !form.achievements.trim() ||
      !form.challenges.trim() ||
      !form.lessons.trim() ||
      !form.priorities.trim()
    ) {
      return;
    }

    const review = {
      ...form,
      rating: Number(form.rating),
      id: editingId ?? Date.now(),
      updatedAt: new Date().toISOString()
    };

    if (editingId !== null) {
      setReviews((previous) =>
        previous.map((item) =>
          item.id === editingId ? review : item
        )
      );
    } else {
      setReviews((previous) => [
        review,
        ...previous
      ]);
    }

    resetForm();
  };

  const editReview = (review) => {
    setForm({
      ...review,
      goalAssessments: review.goalAssessments || {}
    });

    setEditingId(review.id);
    setShowForm(true);

    document.getElementById("weekly-review-form")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
  };

  const deleteReview = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this weekly review?"
    );

    if (!confirmed) return;

    setReviews((previous) =>
      previous.filter((review) => review.id !== id)
    );
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      undefined,
      {
        day: "numeric",
        month: "short",
        year: "numeric"
      }
    );
  };

  const getRatingLabel = (rating) => {
    if (rating >= 9) return "Excellent";
    if (rating >= 7) return "Very Good";
    if (rating >= 5) return "Good";
    if (rating >= 3) return "Needs Improvement";
    return "Poor";
  };

  const sortedReviews = [...reviews].sort((a, b) =>
    b.weekStart.localeCompare(a.weekStart)
  );

  return (
    <section className="weekly-review-section">

      <div className="weekly-review-heading">
        <div>
          <span className="weekly-review-eyebrow">
            REFLECTION / ACCOUNTABILITY / GROWTH
          </span>

          <h2>Weekly Review</h2>

          <p>
            Evaluate your weekly progress, identify lessons
            and prepare for the week ahead.
          </p>
        </div>

        <button
          type="button"
          className="weekly-review-add-button"
          onClick={() => {
            if (showForm && editingId === null) {
              resetForm();
            } else {
              setForm(createEmptyReview());
              setEditingId(null);
              setShowForm(true);
            }
          }}
        >
          {showForm && editingId === null
            ? "Cancel"
            : "+ New Weekly Review"}
        </button>
      </div>

      <div className="weekly-review-summary">
        <div className="weekly-review-stat">
          <span>Total Reviews</span>
          <strong>{reviews.length}</strong>
        </div>

        <div className="weekly-review-stat">
          <span>Average Rating</span>
          <strong>
            {reviews.length
              ? (
                  reviews.reduce(
                    (total, review) => total + Number(review.rating),
                    0
                  ) / reviews.length
                ).toFixed(1)
              : "—"}
            {reviews.length ? "/10" : ""}
          </strong>
        </div>

        <div className="weekly-review-stat">
          <span>Latest Review</span>
          <strong>
            {sortedReviews.length
              ? formatDate(sortedReviews[0].weekStart)
              : "Not yet"}
          </strong>
        </div>
      </div>

      {showForm && (
        <form
          id="weekly-review-form"
          className="weekly-review-form"
          onSubmit={handleSubmit}
        >
          <div className="weekly-review-form-heading">
            <h3>
              {editingId !== null
                ? "Edit Weekly Review"
                : "Create Weekly Review"}
            </h3>

            <p>
              Be honest about your progress. Record what
              happened, what you learned and what comes next.
            </p>
          </div>

          <div className="weekly-review-date-grid">
            <div className="weekly-review-field">
              <label htmlFor="review-week-start">
                Week Starting *
              </label>

              <input
                id="review-week-start"
                type="date"
                value={form.weekStart}
                onChange={(event) =>
                  updateField("weekStart", event.target.value)
                }
                required
              />
            </div>

            <div className="weekly-review-field">
              <label htmlFor="review-week-end">
                Week Ending *
              </label>

              <input
                id="review-week-end"
                type="date"
                min={form.weekStart || undefined}
                value={form.weekEnd}
                onChange={(event) =>
                  updateField("weekEnd", event.target.value)
                }
                required
              />
            </div>
          </div>

          <div className="weekly-review-field">
            <label htmlFor="review-achievements">
              1. Achievements and Progress *
            </label>

            <textarea
              id="review-achievements"
              rows="4"
              value={form.achievements}
              onChange={(event) =>
                updateField("achievements", event.target.value)
              }
              placeholder="What did you accomplish this week?"
              required
            />
          </div>

          <div className="weekly-review-field">
            <label htmlFor="review-challenges">
              2. Challenges and Obstacles *
            </label>

            <textarea
              id="review-challenges"
              rows="4"
              value={form.challenges}
              onChange={(event) =>
                updateField("challenges", event.target.value)
              }
              placeholder="What prevented you from achieving your plans?"
              required
            />
          </div>

          <div className="weekly-review-field">
            <label htmlFor="review-lessons">
              3. Lessons Learned *
            </label>

            <textarea
              id="review-lessons"
              rows="4"
              value={form.lessons}
              onChange={(event) =>
                updateField("lessons", event.target.value)
              }
              placeholder="What did you learn about yourself, your work or your goals?"
              required
            />
          </div>

          <div className="weekly-review-field">
            <label htmlFor="review-priorities">
              4. Priorities for Next Week *
            </label>

            <textarea
              id="review-priorities"
              rows="4"
              value={form.priorities}
              onChange={(event) =>
                updateField("priorities", event.target.value)
              }
              placeholder="What are the most important things you will focus on next week?"
              required
            />
          </div>

          <div className="weekly-review-goal-assessments">
            <h3>5. Annual Goal Assessment</h3>

            <p>
              Assess how you performed in relation to each
              annual goal during this week.
            </p>

            {goals.map((goal) => (
              <div
                className="weekly-review-goal-row"
                key={goal.id}
              >
                <label htmlFor={`goal-assessment-${goal.id}`}>
                  {goal.id}. {goal.title}
                </label>

                <select
                  id={`goal-assessment-${goal.id}`}
                  value={
                    form.goalAssessments[goal.id] || ""
                  }
                  onChange={(event) =>
                    updateGoalAssessment(
                      goal.id,
                      event.target.value
                    )
                  }
                >
                  <option value="">Not assessed</option>
                  <option value="No Progress">No Progress</option>
                  <option value="Limited Progress">Limited Progress</option>
                  <option value="Good Progress">Good Progress</option>
                  <option value="Excellent Progress">Excellent Progress</option>
                </select>
              </div>
            ))}
          </div>

          <div className="weekly-review-field">
            <label htmlFor="review-rating">
              6. Overall Weekly Performance Rating *
            </label>

            <div className="weekly-review-rating">
              <input
                id="review-rating"
                type="range"
                min="1"
                max="10"
                value={form.rating}
                onChange={(event) =>
                  updateField("rating", event.target.value)
                }
              />

              <strong>{form.rating}/10</strong>
              <span>{getRatingLabel(Number(form.rating))}</span>
            </div>
          </div>

          <div className="weekly-review-form-actions">
            <button
              type="button"
              className="weekly-review-cancel-button"
              onClick={resetForm}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="weekly-review-save-button"
            >
              {editingId !== null
                ? "Update Review"
                : "Save Weekly Review"}
            </button>
          </div>
        </form>
      )}

      <div className="weekly-review-history-heading">
        <h3>Review History</h3>
        <span>{reviews.length} review(s)</span>
      </div>

      {sortedReviews.length === 0 ? (
        <div className="weekly-review-empty">
          <h3>No weekly reviews yet</h3>

          <p>
            Your weekly reflections will appear here after
            you save your first review.
          </p>

          <button
            type="button"
            className="weekly-review-add-button"
            onClick={() => setShowForm(true)}
          >
            Create Your First Review
          </button>
        </div>
      ) : (
        <div className="weekly-review-history">
          {sortedReviews.map((review) => (
            <article
              className="weekly-review-card"
              key={review.id}
            >
              <div className="weekly-review-card-header">
                <div>
                  <span className="weekly-review-card-eyebrow">
                    WEEKLY REFLECTION
                  </span>

                  <h3>
                    {formatDate(review.weekStart)}
                    {" — "}
                    {formatDate(review.weekEnd)}
                  </h3>
                </div>

                <div className="weekly-review-card-rating">
                  <strong>{review.rating}/10</strong>
                  <span>
                    {getRatingLabel(Number(review.rating))}
                  </span>
                </div>
              </div>

              <div className="weekly-review-card-content">
                <div>
                  <h4>Achievements</h4>
                  <p>{review.achievements}</p>
                </div>

                <div>
                  <h4>Challenges</h4>
                  <p>{review.challenges}</p>
                </div>

                <div>
                  <h4>Lessons Learned</h4>
                  <p>{review.lessons}</p>
                </div>

                <div>
                  <h4>Next Week's Priorities</h4>
                  <p>{review.priorities}</p>
                </div>
              </div>

              {Object.keys(review.goalAssessments || {}).length > 0 && (
                <div className="weekly-review-saved-assessments">
                  <h4>Goal Assessments</h4>

                  {goals.map((goal) => {
                    const assessment =
                      review.goalAssessments?.[goal.id];

                    if (!assessment) return null;

                    return (
                      <div key={goal.id}>
                        <span>{goal.title}</span>
                        <strong>{assessment}</strong>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="weekly-review-card-actions">
                <button
                  type="button"
                  onClick={() => editReview(review)}
                >
                  Edit Review
                </button>

                <button
                  type="button"
                  className="weekly-review-delete-button"
                  onClick={() => deleteReview(review.id)}
                >
                  Delete Review
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

    </section>
  );
}

export default WeeklyReview;
