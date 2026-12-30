
import { useEffect, useState } from "react";

const STORAGE_KEY = "lifeos-2027-monthly-reviews";

const MONTHS = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December"
];

const createEmptyReview = () => ({
  month: String(new Date().getMonth() + 1),
  year: "2027",
  achievements: "",
  goalProgress: {},
  challenges: "",
  lessons: "",
  financialReflection: "",
  spiritualReflection: "",
  priorities: "",
  rating: "5"
});

function MonthlyReview({ goals = [] }) {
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

  const updateGoalProgress = (goalId, value) => {
    setForm((previous) => ({
      ...previous,
      goalProgress: {
        ...previous.goalProgress,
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

    const requiredFields = [
      form.achievements,
      form.challenges,
      form.lessons,
      form.financialReflection,
      form.spiritualReflection,
      form.priorities
    ];

    if (
      requiredFields.some((field) => !field.trim()) ||
      !form.month ||
      !form.year
    ) {
      return;
    }

    const review = {
      ...form,
      rating: Number(form.rating),
      id: editingId ?? Date.now(),
      updatedAt: new Date().toISOString()
    };

    const duplicate = reviews.some(
      (item) =>
        item.month === form.month &&
        item.year === form.year &&
        item.id !== editingId
    );

    if (duplicate) {
      window.alert(
        "A review for this month already exists. Please edit the existing review instead."
      );
      return;
    }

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
      goalProgress: review.goalProgress || {}
    });

    setEditingId(review.id);
    setShowForm(true);

    document.getElementById("monthly-review-form")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
  };

  const deleteReview = (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this monthly review?"
      )
    ) {
      return;
    }

    setReviews((previous) =>
      previous.filter((review) => review.id !== id)
    );
  };

  const getRatingLabel = (rating) => {
    if (rating >= 9) return "Excellent";
    if (rating >= 7) return "Very Good";
    if (rating >= 5) return "Good";
    if (rating >= 3) return "Needs Improvement";
    return "Poor";
  };

  const getMonthName = (month) =>
    MONTHS[Number(month) - 1] || "Unknown Month";

  const sortedReviews = [...reviews].sort((a, b) => {
    const dateA = Number(a.year) * 12 + Number(a.month);
    const dateB = Number(b.year) * 12 + Number(b.month);

    return dateB - dateA;
  });

  const averageRating = reviews.length
    ? (
        reviews.reduce(
          (total, review) => total + Number(review.rating),
          0
        ) / reviews.length
      ).toFixed(1)
    : "—";

  return (
    <section className="monthly-review-section">

      <div className="monthly-review-heading">
        <div>
          <span className="monthly-review-eyebrow">
            MONTHLY REFLECTION / 2027
          </span>

          <h2>Monthly Review</h2>

          <p>
            Evaluate your monthly achievements, assess your
            annual goals and prepare for the next month.
          </p>
        </div>

        <button
          type="button"
          className="monthly-review-add-button"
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
            : "+ New Monthly Review"}
        </button>
      </div>

      <div className="monthly-review-summary">
        <div className="monthly-review-stat">
          <span>Total Reviews</span>
          <strong>{reviews.length}/12</strong>
        </div>

        <div className="monthly-review-stat">
          <span>Average Rating</span>
          <strong>
            {averageRating}
            {reviews.length ? "/10" : ""}
          </strong>
        </div>

        <div className="monthly-review-stat">
          <span>Months Reviewed</span>
          <strong>{reviews.length}</strong>
        </div>
      </div>

      {showForm && (
        <form
          id="monthly-review-form"
          className="monthly-review-form"
          onSubmit={handleSubmit}
        >
          <div className="monthly-review-form-heading">
            <h3>
              {editingId !== null
                ? "Edit Monthly Review"
                : "Create Monthly Review"}
            </h3>

            <p>
              Review the month honestly. Record your
              achievements, challenges and lessons.
            </p>
          </div>

          <div className="monthly-review-date-grid">
            <div className="monthly-review-field">
              <label htmlFor="monthly-review-month">
                Select Month *
              </label>

              <select
                id="monthly-review-month"
                value={form.month}
                onChange={(event) =>
                  updateField("month", event.target.value)
                }
                required
              >
                {MONTHS.map((month, index) => (
                  <option
                    key={month}
                    value={String(index + 1)}
                  >
                    {month}
                  </option>
                ))}
              </select>
            </div>

            <div className="monthly-review-field">
              <label htmlFor="monthly-review-year">
                Year *
              </label>

              <select
                id="monthly-review-year"
                value={form.year}
                onChange={(event) =>
                  updateField("year", event.target.value)
                }
              >
                <option value="2027">2027</option>
              </select>
            </div>
          </div>

          <div className="monthly-review-field">
            <label htmlFor="monthly-achievements">
              1. Major Achievements and Accomplishments *
            </label>

            <textarea
              id="monthly-achievements"
              rows="4"
              value={form.achievements}
              onChange={(event) =>
                updateField("achievements", event.target.value)
              }
              placeholder="What meaningful achievements did you make this month?"
              required
            />
          </div>

          <div className="monthly-review-goal-assessments">
            <h3>2. Annual Goals Progress Assessment</h3>

            <p>
              Evaluate your progress towards each annual goal
              during this month.
            </p>

            {goals.map((goal) => (
              <div
                className="monthly-review-goal-row"
                key={goal.id}
              >
                <label htmlFor={`monthly-goal-${goal.id}`}>
                  {goal.id}. {goal.title}
                </label>

                <select
                  id={`monthly-goal-${goal.id}`}
                  value={form.goalProgress[goal.id] || ""}
                  onChange={(event) =>
                    updateGoalProgress(
                      goal.id,
                      event.target.value
                    )
                  }
                >
                  <option value="">Not assessed</option>
                  <option value="Off Track">Off Track</option>
                  <option value="Behind Schedule">Behind Schedule</option>
                  <option value="On Track">On Track</option>
                  <option value="Ahead of Schedule">Ahead of Schedule</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            ))}
          </div>

          <div className="monthly-review-field">
            <label htmlFor="monthly-challenges">
              3. Major Challenges and Obstacles *
            </label>

            <textarea
              id="monthly-challenges"
              rows="4"
              value={form.challenges}
              onChange={(event) =>
                updateField("challenges", event.target.value)
              }
              placeholder="What difficulties affected your progress?"
              required
            />
          </div>

          <div className="monthly-review-field">
            <label htmlFor="monthly-lessons">
              4. Lessons and Improvements *
            </label>

            <textarea
              id="monthly-lessons"
              rows="4"
              value={form.lessons}
              onChange={(event) =>
                updateField("lessons", event.target.value)
              }
              placeholder="What did you learn, and what should change?"
              required
            />
          </div>

          <div className="monthly-review-field">
            <label htmlFor="monthly-spiritual">
              5. Spiritual Reflection *
            </label>

            <textarea
              id="monthly-spiritual"
              rows="4"
              value={form.spiritualReflection}
              onChange={(event) =>
                updateField(
                  "spiritualReflection",
                  event.target.value
                )
              }
              placeholder="Reflect on your relationship with God, prayer, Scripture and spiritual growth."
              required
            />
          </div>

          <div className="monthly-review-field">
            <label htmlFor="monthly-finance">
              6. Financial Reflection *
            </label>

            <textarea
              id="monthly-finance"
              rows="4"
              value={form.financialReflection}
              onChange={(event) =>
                updateField(
                  "financialReflection",
                  event.target.value
                )
              }
              placeholder="Reflect on budgeting, spending, saving and financial discipline."
              required
            />
          </div>

          <div className="monthly-review-field">
            <label htmlFor="monthly-priorities">
              7. Priorities for Next Month *
            </label>

            <textarea
              id="monthly-priorities"
              rows="4"
              value={form.priorities}
              onChange={(event) =>
                updateField("priorities", event.target.value)
              }
              placeholder="What are your most important priorities for the coming month?"
              required
            />
          </div>

          <div className="monthly-review-field">
            <label htmlFor="monthly-rating">
              8. Overall Monthly Performance Rating *
            </label>

            <div className="monthly-review-rating">
              <input
                id="monthly-rating"
                type="range"
                min="1"
                max="10"
                value={form.rating}
                onChange={(event) =>
                  updateField("rating", event.target.value)
                }
              />

              <strong>{form.rating}/10</strong>

              <span>
                {getRatingLabel(Number(form.rating))}
              </span>
            </div>
          </div>

          <div className="monthly-review-form-actions">
            <button
              type="button"
              className="monthly-review-cancel-button"
              onClick={resetForm}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="monthly-review-save-button"
            >
              {editingId !== null
                ? "Update Review"
                : "Save Monthly Review"}
            </button>
          </div>
        </form>
      )}

      <div className="monthly-review-history-heading">
        <h3>Monthly Review History</h3>
        <span>{reviews.length} review(s)</span>
      </div>

      {sortedReviews.length === 0 ? (
        <div className="monthly-review-empty">
          <h3>No monthly reviews yet</h3>

          <p>
            Your monthly reflections will appear here
            after you save your first review.
          </p>

          <button
            type="button"
            className="monthly-review-add-button"
            onClick={() => setShowForm(true)}
          >
            Create First Monthly Review
          </button>
        </div>
      ) : (
        <div className="monthly-review-history">
          {sortedReviews.map((review) => (
            <article
              className="monthly-review-card"
              key={review.id}
            >
              <div className="monthly-review-card-header">
                <div>
                  <span className="monthly-review-card-eyebrow">
                    MONTHLY REFLECTION
                  </span>

                  <h3>
                    {getMonthName(review.month)} {review.year}
                  </h3>
                </div>

                <div className="monthly-review-card-rating">
                  <strong>{review.rating}/10</strong>

                  <span>
                    {getRatingLabel(Number(review.rating))}
                  </span>
                </div>
              </div>

              <div className="monthly-review-card-content">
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
                  <h4>Spiritual Reflection</h4>
                  <p>{review.spiritualReflection}</p>
                </div>

                <div>
                  <h4>Financial Reflection</h4>
                  <p>{review.financialReflection}</p>
                </div>

                <div>
                  <h4>Next Month's Priorities</h4>
                  <p>{review.priorities}</p>
                </div>
              </div>

              {Object.keys(review.goalProgress || {}).length > 0 && (
                <div className="monthly-review-saved-assessments">
                  <h4>Annual Goal Assessments</h4>

                  {goals.map((goal) => {
                    const progress =
                      review.goalProgress?.[goal.id];

                    if (!progress) return null;

                    return (
                      <div key={goal.id}>
                        <span>{goal.title}</span>
                        <strong>{progress}</strong>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="monthly-review-card-actions">
                <button
                  type="button"
                  onClick={() => editReview(review)}
                >
                  Edit Review
                </button>

                <button
                  type="button"
                  className="monthly-review-delete-button"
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

export default MonthlyReview;
