
import { useDialog } from "../../../../context/DialogContext";
import { useState, useEffect, useMemo } from "react";
import "./BibleHistory.css";

const STORAGE_KEY = "h2m_bible_reflections_v2";

const INITIAL_REFLECTION = {
  understanding: {
    god: "",
    humanity: "",
    message: "",
  },
  space: {
    sin: "",
    promise: "",
    attitude: "",
    command: "",
    example: "",
  },
  application: "",
  prayer: "",
};

function createEmptyReflection() {
  return {
    understanding: { ...INITIAL_REFLECTION.understanding },
    space: { ...INITIAL_REFLECTION.space },
    application: "",
    prayer: "",
  };
}

function BibleHistory({ readingSessions = [] }) {
  const { confirm, notify } = useDialog();

  const [reflections, setReflections] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch (error) {
      console.error("Could not load reflections:", error);
      return {};
    }
  });

  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [expandedSessionId, setExpandedSessionId] = useState(null);
  const [formData, setFormData] = useState(createEmptyReflection);

  // Save reflections to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(reflections)
      );
    } catch (error) {
      console.error("Could not save reflections:", error);

      notify({
        type: "error",
        title: "Storage error",
        message: "Your reflection could not be saved to local storage.",
      });
    }
  }, [reflections, notify]);

  // Sort sessions: newest first
  const sortedSessions = useMemo(() => {
    return [...readingSessions].sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    );
  }, [readingSessions]);

  const selectedSession = sortedSessions.find(
    (session) => session.id === selectedSessionId
  );

  // All 10 reflection questions
  function getReflectionQuestions(reflection) {
    return [
      {
        id: "god",
        label: "What does this passage teach me about God?",
        value: reflection.understanding?.god,
      },
      {
        id: "humanity",
        label: "What does it reveal about humanity?",
        value: reflection.understanding?.humanity,
      },
      {
        id: "message",
        label: "What is the main message of this passage?",
        value: reflection.understanding?.message,
      },
      {
        id: "sin",
        label: "Sin — Sin to forsake",
        value: reflection.space?.sin,
      },
      {
        id: "promise",
        label: "Promise — Promise to claim",
        value: reflection.space?.promise,
      },
      {
        id: "attitude",
        label: "Attitude — Attitude to change",
        value: reflection.space?.attitude,
      },
      {
        id: "command",
        label: "Command — Command to obey",
        value: reflection.space?.command,
      },
      {
        id: "example",
        label: "Example — Example to follow or avoid",
        value: reflection.space?.example,
      },
      {
        id: "application",
        label: "Action Step — Application",
        value: reflection.application,
      },
      {
        id: "prayer",
        label: "Prayer Response",
        value: reflection.prayer,
      },
    ];
  }

  // Calculate reflection progress
  function getReflectionProgress(reflection) {
    const questions = getReflectionQuestions(reflection);

    const answered = questions.filter(
      (question) =>
        typeof question.value === "string" &&
        question.value.trim().length > 0
    );

    const unanswered = questions.filter(
      (question) =>
        typeof question.value !== "string" ||
        question.value.trim().length === 0
    );

    return {
      total: questions.length,
      answered: answered.length,
      unanswered,
      percentage: Math.round(
        (answered.length / questions.length) * 100
      ),
    };
  }

  function isReflectionComplete(reflection) {
    return getReflectionProgress(reflection).answered === 10;
  }

  // Format date
  function formatDate(date) {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString(undefined, {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  // Expand or collapse session details
  function toggleSession(sessionId) {
    setExpandedSessionId((previous) =>
      previous === sessionId ? null : sessionId
    );
  }

  // Open or close reflection
  function handleSelectSession(session) {
    if (selectedSessionId === session.id) {
      closeReflection();
      return;
    }

    setExpandedSessionId(session.id);
    setSelectedSessionId(session.id);

    const savedReflection = reflections[session.id];

    if (savedReflection) {
      setFormData({
        ...createEmptyReflection(),
        ...savedReflection,
        understanding: {
          ...INITIAL_REFLECTION.understanding,
          ...savedReflection.understanding,
        },
        space: {
          ...INITIAL_REFLECTION.space,
          ...savedReflection.space,
        },
      });
    } else {
      setFormData(createEmptyReflection());
    }
  }

  // Update understanding answers
  function updateUnderstanding(field, value) {
    setFormData((previous) => ({
      ...previous,
      understanding: {
        ...previous.understanding,
        [field]: value,
      },
    }));
  }

  // Update SPACE answers
  function updateSpace(field, value) {
    setFormData((previous) => ({
      ...previous,
      space: {
        ...previous.space,
        [field]: value,
      },
    }));
  }

  // Update application and prayer
  function updateGeneral(field, value) {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  // Save reflection
  function handleSaveReflection(event) {
    event.preventDefault();

    if (!selectedSession) {
      notify({
        type: "warning",
        title: "No reading session selected",
        message: "Please select a reading session before saving.",
      });
      return;
    }

    const now = new Date().toISOString();
    const existingReflection = reflections[selectedSession.id];

    const complete = isReflectionComplete(formData);

    const reflection = {
      ...formData,
      sessionId: selectedSession.id,
      status: complete ? "COMPLETED" : "DRAFT",
      createdAt: existingReflection?.createdAt || now,
      updatedAt: now,
    };

    setReflections((previous) => ({
      ...previous,
      [selectedSession.id]: reflection,
    }));

    notify({
      type: "success",
      title: complete ? "Reflection completed" : "Draft saved",
      message: complete
        ? "Your reflection has been completed and saved successfully."
        : "Your reflection draft has been saved. You can continue later.",
    });
  }

  // Close reflection workspace
  function closeReflection() {
    setSelectedSessionId(null);
    setFormData(createEmptyReflection());
  }

  // Delete reflection only
  async function handleDeleteReflection(sessionId) {
    const confirmed = await confirm({
      title: "Delete reflection?",
      message:
        "Are you sure you want to delete this reflection? This action cannot be undone.",
      confirmText: "Delete Reflection",
      cancelText: "Keep Reflection",
      variant: "danger",
    });

    if (!confirmed) return;

    setReflections((previous) => {
      const updated = { ...previous };
      delete updated[sessionId];
      return updated;
    });

    if (selectedSessionId === sessionId) {
      closeReflection();
    }

    notify({
      type: "success",
      title: "Reflection deleted",
      message: "The reflection was deleted. Your reading session is still محفوظ.",
    });
  }

  // Statistics
  const completedCount = sortedSessions.filter(
    (session) =>
      reflections[session.id]?.status === "COMPLETED"
  ).length;

  const draftCount = sortedSessions.filter(
    (session) =>
      reflections[session.id]?.status === "DRAFT"
  ).length;

  // Live progress for currently selected reflection
  const reflectionProgress = getReflectionProgress(formData);

  return (
    <section className="bible-history-section">

      {/* HEADER */}
      <div className="bible-history-header">
        <div>
          <span className="bible-eyebrow">
            WORD OF GOD / PERSONAL STUDY
          </span>

          <h2>Reading & Reflection Journal</h2>

          <p>
            Understand God's Word, examine yourself and put
            what you read into practice.
          </p>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="reflection-statistics">

        <div className="reflection-stat-card">
          <strong>{readingSessions.length}</strong>
          <span>Reading Sessions</span>
        </div>

        <div className="reflection-stat-card">
          <strong>{completedCount}</strong>
          <span>Completed Reflections</span>
        </div>

        <div className="reflection-stat-card">
          <strong>{draftCount}</strong>
          <span>Draft Reflections</span>
        </div>

      </div>

      {/* READING SESSION LIST */}
      <div className="reflection-session-section">

        <div className="history-list-heading">
          <div>
            <h3>Your Reading Sessions</h3>
            <p>
              Select a session to view its chapters or begin
              your reflection.
            </p>
          </div>
        </div>

        {sortedSessions.length === 0 ? (
          <div className="history-empty-state">
            <h3>No reading sessions yet</h3>
            <p>
              Complete and save a Bible reading session.
              It will automatically appear here.
            </p>
          </div>
        ) : (

          <div className="reflection-session-list">

            {sortedSessions.map((session) => {
              const reflection = reflections[session.id];

              const isExpanded =
                expandedSessionId === session.id;

              const isReflecting =
                selectedSessionId === session.id;

              const status =
                reflection?.status || "NOT STARTED";

              return (
                <article
                  className={`reflection-session-card ${
                    isExpanded ? "expanded" : ""
                  } ${isReflecting ? "reflecting" : ""}`}
                  key={session.id}
                >

                  {/* SESSION HEADER */}
                  <div className="session-card-header">

                    <button
                      type="button"
                      className="session-expand-button"
                      onClick={() => toggleSession(session.id)}
                      aria-expanded={isExpanded}
                    >
                      <span className="session-book-icon">
                        <span className="session-book-initial">
                          {session.bookName?.charAt(0)}
                        </span>
                      </span>

                      <span className="session-main-info">
                        <strong>{session.bookName}</strong>

                        <span>
                          {session.chapters.length}{" "}
                          {session.chapters.length === 1
                            ? "Chapter"
                            : "Chapters"}
                          {" · "}
                          {formatDate(session.date)}
                        </span>
                      </span>

                      <span className="session-expand-icon">
                        {isExpanded ? "⌃" : "⌄"}
                      </span>
                    </button>

                    <div className="reflection-session-actions">

                      <span
                        className={`reflection-status ${
                          status === "COMPLETED"
                            ? "completed"
                            : status === "DRAFT"
                            ? "draft"
                            : "not-started"
                        }`}
                      >
                        {status === "NOT STARTED"
                          ? "Not Started"
                          : status}
                      </span>

                      <button
                        type="button"
                        className="session-reflect-button"
                        onClick={() => handleSelectSession(session)}
                      >
                        {isReflecting
                          ? "Close Reflection"
                          : reflection
                          ? "Continue Reflection"
                          : "Reflect"}
                      </button>

                      {reflection && (
                        <button
                          type="button"
                          className="reflection-delete-button"
                          onClick={() =>
                            handleDeleteReflection(session.id)
                          }
                        >
                          Delete
                        </button>
                      )}

                    </div>
                  </div>

                  {/* EXPANDED SESSION DETAILS */}
                  {isExpanded && (
                    <div className="session-expanded-content">

                      <div className="session-details-heading">
                        <span>CAPTURED READING</span>
                        <span>{formatDate(session.date)}</span>
                      </div>

                      <h4>{session.bookName}</h4>

                      <div className="captured-chapters">
                        {session.chapters.map((chapter) => (
                          <span
                            className="captured-chapter"
                            key={`${session.id}-${chapter}`}
                          >
                            <span>✓</span>
                            Chapter {chapter}
                          </span>
                        ))}
                      </div>

                      <div className="session-expanded-footer">
                        <span>
                          {session.chapters.length} chapters recorded
                        </span>

                        <button
                          type="button"
                          onClick={() => handleSelectSession(session)}
                        >
                          {isReflecting
                            ? "Close Reflection"
                            : "Open Reflection →"}
                        </button>
                      </div>

                    </div>
                  )}

                  {/* REFLECTION WORKSPACE */}
                  {isReflecting && selectedSession && (

                    <div
                      className="reflection-workspace"
                      id={`reflection-${session.id}`}
                    >

                      {/* WORKSPACE HEADER */}
                      <div className="reflection-workspace-header">

                        <div>
                          <span className="reflection-workspace-label">
                            YOUR READING SESSION
                          </span>

                          <h3>
                            {selectedSession.bookName}{" "}
                            {selectedSession.chapters.length === 1
                              ? `Chapter ${selectedSession.chapters[0]}`
                              : `Chapters ${selectedSession.chapters.join(", ")}`}
                          </h3>

                          <p>
                            {formatDate(selectedSession.date)}
                          </p>
                        </div>

                        <button
                          type="button"
                          className="reflection-close-button"
                          onClick={closeReflection}
                          aria-label="Close reflection workspace"
                          title="Close reflection"
                        >
                          ×
                        </button>

                      </div>

                      <form onSubmit={handleSaveReflection}>

                        {/* LIVE PROGRESS */}
                        <div className="reflection-progress-panel">

                          <div className="reflection-progress-header">
                            <div>
                              <span>REFLECTION COMPLETION</span>

                              <h3>
                                {reflectionProgress.answered}/
                                {reflectionProgress.total} Questions Answered
                              </h3>
                            </div>

                            <strong>
                              {reflectionProgress.percentage}%
                            </strong>
                          </div>

                          <div
                            className="reflection-progress-track"
                            role="progressbar"
                            aria-valuenow={reflectionProgress.percentage}
                            aria-valuemin="0"
                            aria-valuemax="100"
                            aria-label="Reflection completion"
                          >
                            <div
                              className="reflection-progress-fill"
                              style={{
                                width: `${reflectionProgress.percentage}%`,
                              }}
                            />
                          </div>

                          {reflectionProgress.unanswered.length > 0 ? (
                            <div className="reflection-unanswered">
                              <h4>
                                Questions Remaining (
                                {reflectionProgress.unanswered.length})
                              </h4>

                              <ul>
                                {reflectionProgress.unanswered.map(
                                  (question) => (
                                    <li key={question.id}>
                                      {question.label}
                                    </li>
                                  )
                                )}
                              </ul>
                            </div>
                          ) : (
                            <div className="reflection-all-answered">
                              All reflection questions have been answered.
                              Your reflection is ready to be completed.
                            </div>
                          )}

                        </div>

                        {/* SECTION 1: UNDERSTANDING */}
                        <div className="reflection-form-section">

                          <div className="reflection-section-heading">
                            <span>01</span>

                            <div>
                              <h3>Questions to Understand</h3>
                              <p>
                                First, understand what the passage
                                is teaching.
                              </p>
                            </div>
                          </div>

                          <div className="reflection-question">
                            <label htmlFor="reflection-god">
                              1. What does this passage teach me about God?
                            </label>

                            <p>
                              Does it show His love, power,
                              holiness or promises?
                            </p>

                            <textarea
                              id="reflection-god"
                              rows="4"
                              value={formData.understanding.god}
                              onChange={(e) =>
                                updateUnderstanding("god", e.target.value)
                              }
                              placeholder="What have you discovered about God?"
                            />
                          </div>

                          <div className="reflection-question">
                            <label htmlFor="reflection-humanity">
                              2. What does it reveal about humanity?
                            </label>

                            <p>
                              Our weaknesses, our need for help
                              or our responsibilities?
                            </p>

                            <textarea
                              id="reflection-humanity"
                              rows="4"
                              value={formData.understanding.humanity}
                              onChange={(e) =>
                                updateUnderstanding("humanity", e.target.value)
                              }
                              placeholder="What does this passage reveal about humanity?"
                            />
                          </div>

                          <div className="reflection-question">
                            <label htmlFor="reflection-message">
                              3. What is the main message of this passage in brief?
                            </label>

                            <textarea
                              id="reflection-message"
                              rows="4"
                              value={formData.understanding.message}
                              onChange={(e) =>
                                updateUnderstanding("message", e.target.value)
                              }
                              placeholder="Summarize the main message in your own words..."
                            />
                          </div>

                        </div>

                        {/* SECTION 2: SPACE */}
                        <div className="reflection-form-section">

                          <div className="reflection-section-heading">
                            <span>02</span>

                            <div>
                              <h3>Self-Evaluation — SPACE Method</h3>
                              <p>
                                Examine your life in light of what
                                you have read.
                              </p>
                            </div>
                          </div>

                          <div className="space-question">
                            <div className="space-letter">S</div>

                            <div className="space-content">
                              <label htmlFor="space-sin">
                                Sin — Sin to forsake
                              </label>

                              <p>
                                Is there any sin, bad habit or negative
                                attitude that this passage warns me to stop?
                              </p>

                              <textarea
                                id="space-sin"
                                rows="3"
                                value={formData.space.sin}
                                onChange={(e) =>
                                  updateSpace("sin", e.target.value)
                                }
                                placeholder="My reflection on Sin..."
                              />
                            </div>
                          </div>

                          <div className="space-question">
                            <div className="space-letter">P</div>

                            <div className="space-content">
                              <label htmlFor="space-promise">
                                Promise — Promise to claim
                              </label>

                              <p>
                                Is there any promise from God here
                                that I should believe and hold on to today?
                              </p>

                              <textarea
                                id="space-promise"
                                rows="3"
                                value={formData.space.promise}
                                onChange={(e) =>
                                  updateSpace("promise", e.target.value)
                                }
                                placeholder="My reflection on God's Promise..."
                              />
                            </div>
                          </div>

                          <div className="space-question">
                            <div className="space-letter">A</div>

                            <div className="space-content">
                              <label htmlFor="space-attitude">
                                Attitude — Attitude to change
                              </label>

                              <p>
                                Is there a new way of thinking or treating
                                others that I need to adopt?
                              </p>

                              <textarea
                                id="space-attitude"
                                rows="3"
                                value={formData.space.attitude}
                                onChange={(e) =>
                                  updateSpace("attitude", e.target.value)
                                }
                                placeholder="My reflection on Attitude..."
                              />
                            </div>
                          </div>

                          <div className="space-question">
                            <div className="space-letter">C</div>

                            <div className="space-content">
                              <label htmlFor="space-command">
                                Command — Command to obey
                              </label>

                              <p>
                                Is there a clear instruction or directive
                                that God wants me to carry out right now?
                              </p>

                              <textarea
                                id="space-command"
                                rows="3"
                                value={formData.space.command}
                                onChange={(e) =>
                                  updateSpace("command", e.target.value)
                                }
                                placeholder="My reflection on Command..."
                              />
                            </div>
                          </div>

                          <div className="space-question">
                            <div className="space-letter">E</div>

                            <div className="space-content">
                              <label htmlFor="space-example">
                                Example — Example to follow or avoid
                              </label>

                              <p>
                                Is there a character whose faith I should
                                imitate or whose mistakes I should avoid?
                              </p>

                              <textarea
                                id="space-example"
                                rows="3"
                                value={formData.space.example}
                                onChange={(e) =>
                                  updateSpace("example", e.target.value)
                                }
                                placeholder="My reflection on Example..."
                              />
                            </div>
                          </div>

                        </div>

                        {/* SECTION 3: APPLICATION */}
                        <div className="reflection-form-section">

                          <div className="reflection-section-heading">
                            <span>03</span>

                            <div>
                              <h3>Action Step — Application</h3>
                              <p>
                                Turn what you have learned into
                                practical action.
                              </p>
                            </div>
                          </div>

                          <div className="reflection-question">
                            <label htmlFor="reflection-application">
                              What is one practical step I will take today
                              based on what I have read?
                            </label>

                            <textarea
                              id="reflection-application"
                              rows="4"
                              value={formData.application}
                              onChange={(e) =>
                                updateGeneral("application", e.target.value)
                              }
                              placeholder="Today, I will..."
                            />
                          </div>

                        </div>

                        {/* SECTION 4: PRAYER */}
                        <div className="reflection-form-section">

                          <div className="reflection-section-heading">
                            <span>04</span>

                            <div>
                              <h3>Prayer Response</h3>
                              <p>
                                Respond to God's Word through
                                personal prayer.
                              </p>
                            </div>
                          </div>

                          <div className="reflection-question">
                            <label htmlFor="reflection-prayer">
                              What should I pray to God for so He can
                              help me live out this Word?
                            </label>

                            <textarea
                              id="reflection-prayer"
                              rows="5"
                              value={formData.prayer}
                              onChange={(e) =>
                                updateGeneral("prayer", e.target.value)
                              }
                              placeholder="Lord, help me to..."
                            />
                          </div>

                        </div>

                        {/* SAVE REFLECTION */}
                        <div className="reflection-form-actions">

                          <p>
                            {reflectionProgress.answered === 10
                              ? "All questions answered. Your reflection is ready for completion."
                              : `${reflectionProgress.unanswered.length} question(s) remaining. You can save your draft and continue later.`}
                          </p>

                          <button type="submit">
                            {reflectionProgress.percentage === 100
                              ? "Complete Reflection"
                              : "Save Draft"}
                          </button>

                        </div>

                      </form>
                    </div>
                  )}

                </article>
              );
            })}

          </div>
        )}

      </div>
    </section>
  );
}

export default BibleHistory;
