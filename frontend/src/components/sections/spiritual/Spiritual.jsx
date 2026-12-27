
import BibleReading from "./bible/BibleReading";
import { useState, useEffect } from "react";
import "./Spiritual.css";

const INITIAL_OBJECTIVES = [
  {
    id: 1,
    title: "Shekinah Glory",
    subtitle: "Neema ya Uwepo wa Mungu",
    description:
      "Cultivate deeper intimacy with God and live consciously in the grace of His presence.",
    scripture: "Exodus 33:14",
    icon: "✧",
  },
  {
    id: 2,
    title: "Word of God",
    subtitle: "Bible Study & Understanding",
    description:
      "Read the entire Swahili Union Version Bible with deeper understanding and practical application.",
    scripture: "2 Timothy 3:16–17",
    icon: "▤",
  },
  {
    id: 3,
    title: "Prayer Life",
    subtitle: "Personal Fellowship with God",
    description:
      "Establish a consistent and meaningful personal prayer life.",
    scripture: "1 Thessalonians 5:17",
    icon: "🙏",
  },
  {
    id: 4,
    title: "Christlike Character",
    subtitle: "Growth & Obedience",
    description:
      "Grow in humility, love, integrity, patience and obedience to God's Word.",
    scripture: "Galatians 5:22–23",
    icon: "♡",
  },
  {
    id: 5,
    title: "Kingdom Assignment",
    subtitle: "Connected2Christ Ministry",
    description:
      "Proclaim the Gospel consistently and use the ministry to communicate biblical truth and restore hope.",
    scripture: "Mark 16:15",
    icon: "◎",
  },
  {
    id: 6,
    title: "Fellowship & Accountability",
    subtitle: "Growing Together",
    description:
      "Maintain consistent Christian fellowship and meaningful spiritual accountability.",
    scripture: "Hebrews 10:24–25",
    icon: "♧",
  },
];

const QUARTERS = [
  {
    name: "Q1",
    period: "January – March",
    theme: "Establish the Foundation",
  },
  {
    name: "Q2",
    period: "April – June",
    theme: "Deepen Understanding",
  },
  {
    name: "Q3",
    period: "July – September",
    theme: "Maturity & Service",
  },
  {
    name: "Q4",
    period: "October – December",
    theme: "Completion & Evaluation",
  },
];

const STORAGE_KEY = "h2m_spiritual_objectives";

const EMPTY_OBJECTIVE = {
  title: "",
  subtitle: "",
  description: "",
  scripture: "",
  icon: "✧",
};

function Spiritual() {
  // LOAD OBJECTIVES FROM LOCAL STORAGE
  const [objectives, setObjectives] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved !== null) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {
      console.error("Could not load objectives:", error);
    }

    return INITIAL_OBJECTIVES;
  });

  // FORM STATES
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [newObjective, setNewObjective] =
    useState({ ...EMPTY_OBJECTIVE });

  // SAVE OBJECTIVES WHENEVER THEY CHANGE
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(objectives)
      );
    } catch (error) {
      console.error("Could not save objectives:", error);
    }
  }, [objectives]);

  // RESET FORM
  function resetForm() {
    setNewObjective({ ...EMPTY_OBJECTIVE });
    setEditingId(null);
    setShowForm(false);
  }

  // HANDLE INPUT CHANGES
  function handleInputChange(e) {
    const { name, value } = e.target;

    setNewObjective((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // OPEN ADD FORM
  function handleOpenAddForm() {
    setNewObjective({ ...EMPTY_OBJECTIVE });
    setEditingId(null);
    setShowForm(true);
  }

  // OPEN EDIT FORM
  function handleEditObjective(objective) {
    setNewObjective({
      title: objective.title ?? "",
      subtitle: objective.subtitle ?? "",
      description: objective.description ?? "",
      scripture: objective.scripture ?? "",
      icon: objective.icon ?? "✧",
    });

    setEditingId(objective.id);
    setShowForm(true);

    // Move the form into view
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // ADD OR UPDATE OBJECTIVE
  function handleSubmitObjective(e) {
    e.preventDefault();

    const cleanObjective = {
      title: newObjective.title.trim(),
      subtitle: newObjective.subtitle.trim(),
      description: newObjective.description.trim(),
      scripture: newObjective.scripture.trim(),
      icon: newObjective.icon.trim() || "✧",
    };

    if (!cleanObjective.title) {
      alert("Please enter an objective title.");
      return;
    }

    if (editingId !== null) {
      // UPDATE EXISTING OBJECTIVE
      setObjectives((previous) =>
        previous.map((objective) =>
          objective.id === editingId
            ? { ...objective, ...cleanObjective }
            : objective
        )
      );
    } else {
      // ADD NEW OBJECTIVE
      const newItem = {
        id: Date.now(),
        ...cleanObjective,
      };

      setObjectives((previous) => [
        ...previous,
        newItem,
      ]);
    }

    resetForm();
  }

  // DELETE OBJECTIVE
  function handleDeleteObjective(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this spiritual objective?"
    );

    if (!confirmed) return;

    setObjectives((previous) =>
      previous.filter((objective) => objective.id !== id)
    );

    if (editingId === id) {
      resetForm();
    }
  }

  return (
    <div className="spiritual-page">

      {/* PAGE HEADER */}
      <header className="spiritual-header">
        <div>
          <span className="section-eyebrow">
            H2M LIFEOS / SPIRITUAL LIFE / 2027
          </span>

          <h1>My Spiritual Journey</h1>

          <p>
            Growing in faith, understanding God's Word,
            and living according to His purpose.
          </p>
        </div>

        <div className="spiritual-year">
          <span>ANNUAL PLAN</span>
          <strong>2027</strong>
        </div>
      </header>

      {/* SPIRITUAL VISION */}
      <section className="shekinah-section">
        <div className="shekinah-content">
          <span className="shekinah-label">
            MY SPIRITUAL THEME 2027
          </span>

          <h2>Shekinah Glory</h2>

          <h3>Neema ya Uwepo wa Mungu</h3>

          <p>
            Living in the grace of God's presence.
            Growing in intimacy with Him, walking in
            obedience and faithfully serving His Kingdom.
          </p>

          <div className="shekinah-scriptures">
            <span>Exodus 33:14</span>
            <span>Exodus 33:18–19</span>
            <span>Exodus 40:34–35</span>
          </div>
        </div>

        <div className="shekinah-symbol">✧</div>
      </section>

      {/* ANNUAL OBJECTIVES */}
      <section className="spiritual-objectives-section">

        <div className="spiritual-section-heading">
          <div>
            <span className="section-eyebrow">
              MY ANNUAL COMMITMENTS
            </span>

            <h2>Spiritual Objectives</h2>

            <p>
              Areas guiding my spiritual development
              throughout 2027.
            </p>
          </div>

          <div className="objective-actions">
            <span className="objective-count">
              {String(objectives.length).padStart(2, "0")}
              {" "}OBJECTIVES
            </span>

            <button
              type="button"
              className="add-objective-btn"
              onClick={
                showForm
                  ? resetForm
                  : handleOpenAddForm
              }
            >
              {showForm ? "Close Form" : "+ Add Objective"}
            </button>
          </div>
        </div>

        {/* ADD / EDIT FORM */}
        {showForm && (
          <form
            className="objective-form"
            onSubmit={handleSubmitObjective}
          >
            <h3>
              {editingId !== null
                ? "Edit Spiritual Objective"
                : "Create Spiritual Objective"}
            </h3>

            <label>
              Objective Title *
              <input
                type="text"
                name="title"
                placeholder="e.g. Spiritual Growth"
                value={newObjective.title}
                onChange={handleInputChange}
                required
              />
            </label>

            <label>
              Subtitle
              <input
                type="text"
                name="subtitle"
                placeholder="Objective subtitle"
                value={newObjective.subtitle}
                onChange={handleInputChange}
              />
            </label>

            <label>
              Description
              <textarea
                name="description"
                placeholder="Describe your objective..."
                value={newObjective.description}
                onChange={handleInputChange}
              />
            </label>

            <label>
              Biblical Foundation
              <input
                type="text"
                name="scripture"
                placeholder="e.g. Exodus 33:14"
                value={newObjective.scripture}
                onChange={handleInputChange}
              />
            </label>

            <label>
              Icon
              <input
                type="text"
                name="icon"
                placeholder="Enter an icon or emoji"
                value={newObjective.icon}
                onChange={handleInputChange}
              />
            </label>

            <div className="objective-form-actions">
              <button type="submit" className="save-objective-btn">
                {editingId !== null
                  ? "Update Objective"
                  : "Save Objective"}
              </button>

              <button
                type="button"
                className="cancel-objective-btn"
                onClick={resetForm}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* OBJECTIVES GRID */}
        <div className="spiritual-objectives-grid">

          {objectives.length === 0 ? (
            <div className="empty-objectives">
              <h3>No objectives available</h3>
              <p>
                Add your first spiritual objective to get started.
              </p>
            </div>
          ) : (
            objectives.map((objective, index) => (
              <article
                className="spiritual-objective-card"
                key={objective.id}
              >

                <div className="objective-card-top">
                  <div className="objective-icon">
                    {objective.icon}
                  </div>

                  <span className="objective-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3>{objective.title}</h3>

                <span className="objective-subtitle">
                  {objective.subtitle}
                </span>

                <p>{objective.description}</p>

                <div className="objective-scripture">
                  <span>BIBLICAL FOUNDATION</span>
                  <strong>
                    {objective.scripture || "Not specified"}
                  </strong>
                </div>

                {/* EDIT AND DELETE BUTTONS */}
                <div className="objective-card-actions">

                  <button
                    type="button"
                    className="edit-objective-btn"
                    onClick={() => handleEditObjective(objective)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="delete-objective-btn"
                    onClick={() =>
                      handleDeleteObjective(objective.id)
                    }
                  >
                    Delete
                  </button>

                </div>

              </article>
            ))
          )}

        </div>
      </section>
<BibleReading />
      {/* QUARTERLY STRATEGY */}
      <section className="spiritual-quarter-section">

        <div className="spiritual-section-heading">
          <div>
            <span className="section-eyebrow">
              ANNUAL EXECUTION STRATEGY
            </span>

            <h2>My 2027 Journey</h2>

            <p>
              Four quarters. One continuous spiritual journey.
            </p>
          </div>
        </div>

        <div className="spiritual-quarter-grid">
          {QUARTERS.map((quarter) => (
            <article
              className="spiritual-quarter-card"
              key={quarter.name}
            >
              <span>{quarter.name}</span>
              <small>{quarter.period}</small>
              <h3>{quarter.theme}</h3>
            </article>
          ))}
        </div>
      </section>

      {/* CLOSING VISION */}
      <section className="spiritual-closing">
        <h2>Seek first the Kingdom of God.</h2>

        <p>Matthew 6:33</p>

        <span>
          My spiritual growth is not merely about completing
          activities, but about knowing God and living
          according to His Word.
        </span>
      </section>

    </div>
  );
}

export default Spiritual;
