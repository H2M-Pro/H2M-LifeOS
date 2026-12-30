
import { useEffect, useState } from "react";

const STORAGE_KEY = "lifeos-2027-quarterly-reviews";

const QUARTERS = [
  { value: "Q1", label: "Q1 — January to March" },
  { value: "Q2", label: "Q2 — April to June" },
  { value: "Q3", label: "Q3 — July to September" },
  { value: "Q4", label: "Q4 — October to December" }
];

const createEmptyReview = () => ({
  year: "2027",
  quarter: `Q${Math.floor(new Date().getMonth() / 3) + 1}`,
  achievements: "",
  milestoneAssessment: {},
  goalAssessment: {},
  challenges: "",
  lessons: "",
  spiritualGrowth: "",
  academicGrowth: "",
  technicalGrowth: "",
  financialGrowth: "",
  adjustments: "",
  nextQuarterPriorities: "",
  rating: "5"
});

function QuarterlyReview({ goals = [] }) {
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

  const updateAssessment = (field, goalId, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: {
        ...previous[field],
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
      form.spiritualGrowth,
      form.academicGrowth,
      form.technicalGrowth,
      form.financialGrowth,
      form.adjustments,
      form.nextQuarterPriorities
    ];

    if (requiredFields.some((field) => !field.trim())) {
      return;
    }

    const duplicate = reviews.some(
      (review) =>
        review.year === form.year &&
        review.quarter === form.quarter &&
        review.id !== editingId
    );

    if (duplicate) {
      window.alert(
        "A review for this quarter already exists. Edit the existing review instead."
      );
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
      setReviews((previous) => [review, ...previous]);
    }

    resetForm();
  };

  const editReview = (review) => {
    setForm({
      ...review,
      milestoneAssessment: review.milestoneAssessment || {},
      goalAssessment: review.goalAssessment || {}
    });

    setEditingId(review.id);
    setShowForm(true);

    document.getElementById("quarterly-review-form")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
  };

  const deleteReview = (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this quarterly review?"
      )
    ) {
      return;
    }

    setReviews((previous) =>
      previous.filter((review) => review.id !== id)
    );
  };

  const getQuarterLabel = (quarter) => {
    return (
      QUARTERS.find((item) => item.value === quarter)?.label ||
      quarter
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
    b.quarter.localeCompare(a.quarter)
  );

  const averageRating = reviews.length
    ? (
        reviews.reduce(
          (total, review) => total + Number(review.rating),
          0
        ) / reviews.length
      ).toFixed(1)
    : "—";

  return (
    <section className="quarterly-review-section">

      <div className="quarterly-review-heading">
        <div>
          <span className="quarterly-review-eyebrow">
            QUARTERLY EVALUATION / 2027
          </span>

          <h2>Quarterly Review</h2>

          <p>
            Evaluate quarterly milestones, measure meaningful
            growth and adjust your direction for the next quarter.
          </p>
        </div>

        <button
          type="button"
          className="quarterly-review-add-button"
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
            : "+ New Quarterly Review"}
        </button>
      </div>

      <div className="quarterly-review-summary">
        <div className="quarterly-review-stat">
          <span>Total Reviews</span>
          <strong>{reviews.length}/4</strong>
        </div>

        <div className="quarterly-review-stat">
          <span>Average Rating</span>
          <strong>
            {averageRating}
            {reviews.length ? "/10" : ""}
          </strong>
        </div>

        <div className="quarterly-review-stat">
          <span>Quarters Reviewed</span>
          <strong>{reviews.length}</strong>
        </div>
      </div>

      {showForm && (
        <form
          id="quarterly-review-form"
          className="quarterly-review-form"
          onSubmit={handleSubmit}
        >
          <div className="quarterly-review-form-heading">
            <h3>
              {editingId !== null
                ? "Edit Quarterly Review"
                : "Create Quarterly Review"}
            </h3>

            <p>
              Review your performance against your annual
              goals and quarterly milestones.
            </p>
          </div>

          <div className="quarterly-review-date-grid">
            <div className="quarterly-review-field">
              <label htmlFor="quarterly-review-year">
                Review Year
              </label>

              <select
                id="quarterly-review-year"
                value={form.year}
                onChange={(event) =>
                  updateField("year", event.target.value)
                }
              >
                <option value="2027">2027</option>
              </select>
            </div>

            <div className="quarterly-review-field">
              <label htmlFor="quarterly-review-quarter">
                Select Quarter *
              </label>

              <select
                id="quarterly-review-quarter"
                value={form.quarter}
                onChange={(event) =>
                  updateField("quarter", event.target.value)
                }
                required
              >
                {QUARTERS.map((quarter) => (
                  <option
                    key={quarter.value}
                    value={quarter.value}
                  >
                    {quarter.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="quarterly-review-field">
            <label htmlFor="quarterly-achievements">
              1. Major Achievements and Accomplishments *
            </label>

            <textarea
              id="quarterly-achievements"
              rows="4"
              value={form.achievements}
              onChange={(event) =>
                updateField("achievements", event.target.value)
              }
              placeholder="What important achievements did you accomplish this quarter?"
              required
            />
          </div>

          <div className="quarterly-review-assessments">
            <h3>2. Quarterly Milestone Assessment</h3>

            <p>
              Assess how well you achieved the milestones
              planned for each annual goal.
            </p>

            {goals.map((goal) => (
              <div
                className="quarterly-review-goal-assessment"
                key={goal.id}
              >
                <h4>
                  {goal.id}. {goal.title}
                </h4>

                <label htmlFor={`milestone-${goal.id}`}>
                  Milestone Achievement
                </label>

                <select
                  id={`milestone-${goal.id}`}
                  value={
                    form.milestoneAssessment[goal.id] || ""
                  }
                  onChange={(event) =>
                    updateAssessment(
                      "milestoneAssessment",
                      goal.id,
                      event.target.value
                    )
                  }
                >
                  <option value="">Not assessed</option>
                  <option value="Not Started">Not Started</option>
                  <option value="Behind Schedule">Behind Schedule</option>
                  <option value="Partially Achieved">Partially Achieved</option>
                  <option value="Achieved">Achieved</option>
                  <option value="Exceeded Expectations">Exceeded Expectations</option>
                </select>

                <label htmlFor={`goal-assessment-${goal.id}`}>
                  Overall Goal Progress
                </label>

                <select
                  id={`goal-assessment-${goal.id}`}
                  value={
                    form.goalAssessment[goal.id] || ""
                  }
                  onChange={(event) =>
                    updateAssessment(
                      "goalAssessment",
                      goal.id,
                      event.target.value
                    )
                  }
                >
                  <option value="">Not assessed</option>
                  <option value="Off Track">Off Track</option>
                  <option value="Needs Attention">Needs Attention</option>
                  <option value="On Track">On Track</option>
                  <option value="Ahead of Schedule">Ahead of Schedule</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            ))}
          </div>

          <div className="quarterly-review-field">
            <label htmlFor="quarterly-challenges">
              3. Challenges and Obstacles *
            </label>

            <textarea
              id="quarterly-challenges"
              rows="4"
              value={form.challenges}
              onChange={(event) =>
                updateField("challenges", event.target.value)
              }
              placeholder="What obstacles affected your performance this quarter?"
              required
            />
          </div>

          <div className="quarterly-review-field">
            <label htmlFor="quarterly-lessons">
              4. Lessons Learned *
            </label>

            <textarea
              id="quarterly-lessons"
              rows="4"
              value={form.lessons}
              onChange={(event) =>
                updateField("lessons", event.target.value)
              }
              placeholder="What lessons will influence your next quarter?"
              required
            />
          </div>

          <div className="quarterly-review-field">
            <label htmlFor="quarterly-spiritual">
              5. Spiritual Growth Reflection *
            </label>

            <textarea
              id="quarterly-spiritual"
              rows="4"
              value={form.spiritualGrowth}
              onChange={(event) =>
                updateField("spiritualGrowth", event.target.value)
              }
              placeholder="Reflect on your spiritual development and relationship with God."
              required
            />
          </div>

          <div className="quarterly-review-field">
            <label htmlFor="quarterly-academic">
              6. Academic Growth Reflection *
            </label>

            <textarea
              id="quarterly-academic"
              rows="4"
              value={form.academicGrowth}
              onChange={(event) =>
                updateField("academicGrowth", event.target.value)
              }
              placeholder="Evaluate academic performance, learning and GPA progress."
              required
            />
          </div>

          <div className="quarterly-review-field">
            <label htmlFor="quarterly-technical">
              7. Technical Growth Reflection *
            </label>

            <textarea
              id="quarterly-technical"
              rows="4"
              value={form.technicalGrowth}
              onChange={(event) =>
                updateField("technicalGrowth", event.target.value)
              }
              placeholder="Evaluate programming skills, projects and technical development."
              required
            />
          </div>

          <div className="quarterly-review-field">
            <label htmlFor="quarterly-financial">
              8. Financial Growth Reflection *
            </label>

            <textarea
              id="quarterly-financial"
              rows="4"
              value={form.financialGrowth}
              onChange={(event) =>
                updateField("financialGrowth", event.target.value)
              }
              placeholder="Evaluate your financial discipline, budgeting and saving."
              required
            />
          </div>

          <div className="quarterly-review-field">
            <label htmlFor="quarterly-adjustments">
              9. Necessary Adjustments *
            </label>

            <textarea
              id="quarterly-adjustments"
              rows="4"
              value={form.adjustments}
              onChange={(event) =>
                updateField("adjustments", event.target.value)
              }
              placeholder="What should you stop, start or improve in the next quarter?"
              required
            />
          </div>

          <div className="quarterly-review-field">
            <label htmlFor="quarterly-priorities">
              10. Priorities for Next Quarter *
            </label>

            <textarea
              id="quarterly-priorities"
              rows="4"
              value={form.nextQuarterPriorities}
              onChange={(event) =>
                updateField(
                  "nextQuarterPriorities",
                  event.target.value
                )
              }
              placeholder="What are your most important priorities for the next quarter?"
              required
            />
          </div>

          <div className="quarterly-review-field">
            <label htmlFor="quarterly-rating">
              11. Overall Quarterly Performance Rating *
            </label>

            <div className="quarterly-review-rating">
              <input
                id="quarterly-rating"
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

          <div className="quarterly-review-form-actions">
            <button
              type="button"
              className="quarterly-review-cancel-button"
              onClick={resetForm}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="quarterly-review-save-button"
            >
              {editingId !== null
                ? "Update Review"
                : "Save Quarterly Review"}
            </button>
          </div>
        </form>
      )}

      <div className="quarterly-review-history-heading">
        <h3>Quarterly Review History</h3>
        <span>{reviews.length} review(s)</span>
      </div>

      {sortedReviews.length === 0 ? (
        <div className="quarterly-review-empty">
          <h3>No quarterly reviews yet</h3>

          <p>
            Your quarterly evaluations will appear here
            after you save your first review.
          </p>

          <button
            type="button"
            className="quarterly-review-add-button"
            onClick={() => setShowForm(true)}
          >
            Create First Quarterly Review
          </button>
        </div>
      ) : (
        <div className="quarterly-review-history">
          {sortedReviews.map((review) => (
            <article
              className="quarterly-review-card"
              key={review.id}
            >
              <div className="quarterly-review-card-header">
                <div>
                  <span className="quarterly-review-card-eyebrow">
                    QUARTERLY EVALUATION
                  </span>

                  <h3>
                    {getQuarterLabel(review.quarter)} {review.year}
                  </h3>
                </div>

                <div className="quarterly-review-card-rating">
                  <strong>{review.rating}/10</strong>

                  <span>
                    {getRatingLabel(Number(review.rating))}
                  </span>
                </div>
              </div>

              <div className="quarterly-review-card-content">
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
                  <h4>Spiritual Growth</h4>
                  <p>{review.spiritualGrowth}</p>
                </div>

                <div>
                  <h4>Academic Growth</h4>
                  <p>{review.academicGrowth}</p>
                </div>

                <div>
                  <h4>Technical Growth</h4>
                  <p>{review.technicalGrowth}</p>
                </div>

                <div>
                  <h4>Financial Growth</h4>
                  <p>{review.financialGrowth}</p>
                </div>

                <div>
                  <h4>Necessary Adjustments</h4>
                  <p>{review.adjustments}</p>
                </div>

                <div>
                  <h4>Next Quarter Priorities</h4>
                  <p>{review.nextQuarterPriorities}</p>
                </div>
              </div>

              <div className="quarterly-review-saved-assessments">
                <h4>Annual Goal Assessments</h4>

                {goals.map((goal) => {
                  const milestone =
                    review.milestoneAssessment?.[goal.id];

                  const progress =
                    review.goalAssessment?.[goal.id];

                  if (!milestone && !progress) return null;

                  return (
                    <div key={goal.id}>
                      <span>{goal.title}</span>

                      <strong>
                        {milestone || "Not assessed"}
                        {" / "}
                        {progress || "Not assessed"}
                      </strong>
                    </div>
                  );
                })}
              </div>

              <div className="quarterly-review-card-actions">
                <button
                  type="button"
                  onClick={() => editReview(review)}
                >
                  Edit Review
                </button>

                <button
                  type="button"
                  className="quarterly-review-delete-button"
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

export default QuarterlyReview;
