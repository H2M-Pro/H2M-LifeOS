
import { useEffect, useState } from "react";

const STORAGE_KEY = "lifeos-2027-end-of-year-review";

const emptyReview = {
  year: "2027",
  achievements: "",
  goalAssessments: {},
  spiritualGrowth: "",
  academicGrowth: "",
  technicalGrowth: "",
  financialGrowth: "",
  leadershipGrowth: "",
  healthAndWellbeing: "",
  relationshipsAndImpact: "",
  challenges: "",
  lessonsLearned: "",
  biggestAchievement: "",
  areasForImprovement: "",
  priorities2028: "",
  finalReflection: "",
  rating: "5",
};

function EndOfYearReview({ goals = [] }) {
  const [review, setReview] = useState(emptyReview);
  const [savedReview, setSavedReview] = useState(null);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");

  // Controls whether the review section is visible.
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);

      if (stored) {
        const parsed = JSON.parse(stored);

        setSavedReview(parsed);
        setReview(parsed);
      }
    } catch (error) {
      console.error("Unable to load end-of-year review:", error);
    }
  }, []);

  function toggleReview() {
    setIsOpen((previous) => !previous);
  }

  function updateField(field, value) {
    setReview((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function updateGoalAssessment(goalId, value) {
    setReview((previous) => ({
      ...previous,
      goalAssessments: {
        ...previous.goalAssessments,
        [goalId]: value,
      },
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const requiredFields = [
      review.achievements,
      review.challenges,
      review.lessonsLearned,
      review.biggestAchievement,
      review.priorities2028,
      review.finalReflection,
    ];

    if (requiredFields.some((field) => !field.trim())) {
      setMessage("Please complete all required reflection fields.");
      return;
    }

    const completedReview = {
      ...review,
      updatedAt: new Date().toISOString(),
    };

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(completedReview)
    );

    setSavedReview(completedReview);
    setReview(completedReview);
    setEditing(false);
    setMessage("Your 2027 End-of-Year Review has been saved.");
  }

  function startEditing() {
    setReview(savedReview || emptyReview);
    setEditing(true);
    setMessage("");
    setIsOpen(true);
  }

  function deleteReview() {
    const confirmed = window.confirm(
      "Are you sure you want to delete your 2027 End-of-Year Review?"
    );

    if (!confirmed) return;

    localStorage.removeItem(STORAGE_KEY);

    setSavedReview(null);
    setReview(emptyReview);
    setEditing(false);
    setMessage("End-of-Year Review deleted.");
  }

  return (
    <section className="end-year-review">

      {/* COLLAPSIBLE HEADER */}
      <button
        type="button"
        className="end-year-toggle"
        onClick={toggleReview}
        aria-expanded={isOpen}
        aria-controls="end-year-review-content"
      >
        <div className="end-year-header">
          <div>
            <span className="end-year-eyebrow">
              FINAL ANNUAL EVALUATION
            </span>

            <h2>2027 End-of-Year Review</h2>

            <p>
              Reflect on your journey, evaluate your growth,
              and prepare intentionally for the next year.
            </p>
          </div>

          {/* <span className="end-year-badge">2027</span> */}
        </div>

        <span className="end-year-toggle-icon">
          {isOpen ? "−" : "+"}
        </span>
      </button>

      {/* REVIEW CONTENT */}
      {isOpen && (
        <div
          id="end-year-review-content"
          className="end-year-content"
        >
          {message && (
            <div className="end-year-message" role="status">
              {message}
            </div>
          )}

          {savedReview && !editing ? (
            <div className="end-year-saved">
              <h3>Annual Review Completed</h3>

              <p>
                Your final review is saved in this browser.
              </p>

              <div className="end-year-saved-rating">
                <strong>{savedReview.rating}/10</strong>
                <span>Overall annual self-assessment</span>
              </div>

              <div className="end-year-saved-content">
                <h4>Biggest Achievement</h4>
                <p>{savedReview.biggestAchievement}</p>

                <h4>Lessons Learned</h4>
                <p>{savedReview.lessonsLearned}</p>

                <h4>Priorities for 2028</h4>
                <p>{savedReview.priorities2028}</p>

                <h4>Final Reflection</h4>
                <p>{savedReview.finalReflection}</p>
              </div>

              <div className="end-year-actions">
                <button
                  type="button"
                  onClick={startEditing}
                  className="end-year-edit-button"
                >
                  Edit Review
                </button>

                <button
                  type="button"
                  onClick={deleteReview}
                  className="end-year-delete-button"
                >
                  Delete Review
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="end-year-intro">
                <h3>Looking Back at 2027</h3>

                <p>
                  Evaluate what you accomplished, where you grew,
                  what challenged you, and what should change.
                  Be honest and specific.
                </p>
              </div>

              <div className="end-year-form-section">
                <h3>1. Overall Achievements</h3>

                <label htmlFor="annual-achievements">
                  What did you accomplish throughout 2027?
                </label>

                <textarea
                  id="annual-achievements"
                  value={review.achievements}
                  onChange={(event) =>
                    updateField("achievements", event.target.value)
                  }
                  placeholder="Record your most important achievements..."
                  required
                />

                <label htmlFor="biggest-achievement">
                  What was your biggest achievement of 2027?
                </label>

                <textarea
                  id="biggest-achievement"
                  value={review.biggestAchievement}
                  onChange={(event) =>
                    updateField("biggestAchievement", event.target.value)
                  }
                  placeholder="Describe your biggest achievement..."
                  required
                />
              </div>

              <div className="end-year-form-section">
                <h3>2. Annual Goals Evaluation</h3>

                <p>
                  Evaluate the actual outcome of each annual goal.
                </p>

                {goals.map((goal) => (
                  <div className="end-year-goal" key={goal.id}>
                    <label htmlFor={`annual-goal-${goal.id}`}>
                      {goal.title}
                    </label>

                    <select
                      id={`annual-goal-${goal.id}`}
                      value={
                        review.goalAssessments?.[goal.id] || ""
                      }
                      onChange={(event) =>
                        updateGoalAssessment(
                          goal.id,
                          event.target.value
                        )
                      }
                    >
                      <option value="">Select final outcome</option>
                      <option value="Achieved">Achieved</option>
                      <option value="Partially Achieved">
                        Partially Achieved
                      </option>
                      <option value="Not Achieved">
                        Not Achieved
                      </option>
                      <option value="Exceeded Expectations">
                        Exceeded Expectations
                      </option>
                    </select>
                  </div>
                ))}
              </div>

              <div className="end-year-form-section">
                <h3>3. Personal Growth Evaluation</h3>

                {[
                  ["spiritualGrowth", "Spiritual Growth"],
                  ["academicGrowth", "Academic Growth"],
                  ["technicalGrowth", "Technical Skills and Projects"],
                  ["financialGrowth", "Financial Discipline"],
                  ["leadershipGrowth", "Leadership and Communication"],
                  ["healthAndWellbeing", "Health and Well-being"],
                  ["relationshipsAndImpact", "Relationships and Impact"],
                ].map(([field, label]) => (
                  <div className="end-year-field" key={field}>
                    <label htmlFor={`annual-${field}`}>
                      {label}
                    </label>

                    <textarea
                      id={`annual-${field}`}
                      value={review[field]}
                      onChange={(event) =>
                        updateField(field, event.target.value)
                      }
                      placeholder={`Reflect on your ${label.toLowerCase()}...`}
                    />
                  </div>
                ))}
              </div>

              <div className="end-year-form-section">
                <h3>4. Challenges and Lessons</h3>

                <label htmlFor="annual-challenges">
                  What were your major challenges?
                </label>

                <textarea
                  id="annual-challenges"
                  value={review.challenges}
                  onChange={(event) =>
                    updateField("challenges", event.target.value)
                  }
                  placeholder="Describe the challenges you experienced..."
                  required
                />

                <label htmlFor="annual-lessons">
                  What important lessons did you learn?
                </label>

                <textarea
                  id="annual-lessons"
                  value={review.lessonsLearned}
                  onChange={(event) =>
                    updateField("lessonsLearned", event.target.value)
                  }
                  placeholder="Record the lessons you learned..."
                  required
                />

                <label htmlFor="annual-improvement">
                  What areas need improvement?
                </label>

                <textarea
                  id="annual-improvement"
                  value={review.areasForImprovement}
                  onChange={(event) =>
                    updateField("areasForImprovement", event.target.value)
                  }
                  placeholder="Identify areas that need more attention..."
                />
              </div>

              <div className="end-year-form-section">
                <h3>5. Preparing for 2028</h3>

                <label htmlFor="annual-priorities">
                  What are your main priorities for 2028?
                </label>

                <textarea
                  id="annual-priorities"
                  value={review.priorities2028}
                  onChange={(event) =>
                    updateField("priorities2028", event.target.value)
                  }
                  placeholder="Write your priorities for the coming year..."
                  required
                />
              </div>

              <div className="end-year-form-section">
                <h3>6. Final Annual Reflection</h3>

                <label htmlFor="annual-rating">
                  Overall assessment of your 2027 journey
                </label>

                <div className="end-year-rating">
                  <input
                    id="annual-rating"
                    type="range"
                    min="1"
                    max="10"
                    value={review.rating}
                    onChange={(event) =>
                      updateField("rating", event.target.value)
                    }
                  />

                  <strong>{review.rating}/10</strong>
                </div>

                <label htmlFor="annual-final-reflection">
                  What does 2027 mean to you, and what will you carry forward?
                </label>

                <textarea
                  id="annual-final-reflection"
                  value={review.finalReflection}
                  onChange={(event) =>
                    updateField("finalReflection", event.target.value)
                  }
                  placeholder="Write your final reflection on 2027..."
                  required
                />
              </div>

              <div className="end-year-actions">
                <button
                  type="submit"
                  className="end-year-save-button"
                >
                  Save Annual Review
                </button>

                {editing && (
                  <button
                    type="button"
                    className="end-year-cancel-button"
                    onClick={() => {
                      setReview(savedReview || emptyReview);
                      setEditing(false);
                      setMessage("");
                    }}
                  >
                    Cancel Editing
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      )}
    </section>
  );
}

export default EndOfYearReview;
