import React, { useEffect, useState } from "react";
import "./Health.css";

const STORAGE_KEY = "h2m_lifeos_health";

const HEALTH_TARGETS = {
  water: 2000,
  sleep: 8,
  activity: 30,
  steps: 8000,
};

const defaultHealthData = {
  water: 0,
  sleep: 0,
  activity: 0,
  steps: 0,
  habits: {
    drankWater: false,
    exercised: false,
    ateWell: false,
    rested: false,
    avoidedExcessSugar: false,
  },
  note: "",
};

const healthHabits = [
  {
    id: "drankWater",
    title: "Drink enough water",
    description: "Stay hydrated throughout the day.",
  },
  {
    id: "exercised",
    title: "Move your body",
    description: "Make time for physical activity.",
  },
  {
    id: "ateWell",
    title: "Eat balanced meals",
    description: "Choose nutritious and balanced foods.",
  },
  {
    id: "rested",
    title: "Get enough rest",
    description: "Give your body time to recover.",
  },
  {
    id: "avoidedExcessSugar",
    title: "Be mindful of sugar",
    description: "Make intentional food and drink choices.",
  },
];

function getTodayKey() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getInitialHealthData() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (savedData) {
      const parsedData = JSON.parse(savedData);

      return {
        ...defaultHealthData,
        ...parsedData,
        habits: {
          ...defaultHealthData.habits,
          ...(parsedData.habits || {}),
        },
      };
    }
  } catch (error) {
    console.error("Unable to load health data:", error);
  }

  return defaultHealthData;
}

function getProgress(value, target) {
  if (!target || target <= 0) return 0;

  return Math.min(Math.round((value / target) * 100), 100);
}

function formatToday() {
  return new Intl.DateTimeFormat("en", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
}

function Health() {
  const [healthData, setHealthData] = useState(getInitialHealthData);

  const [lastUpdated] = useState(getTodayKey());

  // Save health information automatically.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(healthData));
    } catch (error) {
      console.error("Unable to save health data:", error);
    }
  }, [healthData]);

  // Update a single health measurement.
  const updateMeasurement = (field, value) => {
    const numericValue = Math.max(0, Number(value) || 0);

    setHealthData((previousData) => ({
      ...previousData,
      [field]: numericValue,
    }));
  };

  // Add water to the daily water intake.
  const addWater = (amount) => {
    setHealthData((previousData) => ({
      ...previousData,
      water: previousData.water + amount,
    }));
  };

  // Add exercise minutes.
  const addActivity = (minutes) => {
    setHealthData((previousData) => ({
      ...previousData,
      activity: previousData.activity + minutes,
    }));
  };

  // Update daily wellness habits.
  const toggleHabit = (habitId) => {
    setHealthData((previousData) => ({
      ...previousData,
      habits: {
        ...previousData.habits,
        [habitId]: !previousData.habits[habitId],
      },
    }));
  };

  // Update personal health notes.
  const updateNote = (value) => {
    setHealthData((previousData) => ({
      ...previousData,
      note: value,
    }));
  };

  const completedHabits = Object.values(healthData.habits).filter(
    Boolean
  ).length;

  const habitProgress = Math.round(
    (completedHabits / healthHabits.length) * 100
  );

  return (
    <main className="health-page">

      {/* =================================
          PAGE HEADER
      ================================= */}

      <header className="health-header">

        <div className="health-header-content">
          <span className="health-eyebrow">
            PERSONAL WELLNESS
          </span>

          <h1>Health & Wellness</h1>

          <p>
            Build a healthier lifestyle through intentional habits,
            physical activity, proper rest, and daily self-care.
          </p>
        </div>

        <div className="health-date-card">
          <span className="health-date-label">
            TODAY
          </span>

          <strong>{formatToday()}</strong>

          <span className="health-date-status">
            <span className="health-status-dot"></span>
            Daily tracking active
          </span>
        </div>

      </header>


      {/* =================================
          WELLNESS INTRODUCTION
      ================================= */}

      <section className="health-welcome">

        <div className="health-welcome-icon">
          +
        </div>

        <div>
          <span>YOUR HEALTH MATTERS</span>

          <h2>Take care of your body.</h2>

          <p>
            Small, consistent actions today contribute to
            better health and well-being over time.
          </p>
        </div>

      </section>


      {/* =================================
          DAILY OVERVIEW
      ================================= */}

      <section className="health-section">

        <div className="health-section-heading">
          <div>
            <span className="health-section-eyebrow">
              DAILY MONITORING
            </span>

            <h2>Health Overview</h2>

            <p>
              Monitor your daily wellness measurements.
            </p>
          </div>

          <span className="health-section-count">
            04 TRACKERS
          </span>
        </div>


        <div className="health-overview-grid">

          {/* WATER TRACKER */}

          <article className="health-metric-card water-card">

            <div className="health-metric-top">
              <div className="health-metric-icon">
                W
              </div>

              <span className="health-metric-tag">
                HYDRATION
              </span>
            </div>

            <h3>Water Intake</h3>

            <div className="health-metric-value">
              {healthData.water.toLocaleString()}
              <span>ml</span>
            </div>

            <div className="health-progress-track">
              <div
                className="health-progress-fill"
                style={{
                  width: `${getProgress(
                    healthData.water,
                    HEALTH_TARGETS.water
                  )}%`,
                }}
              ></div>
            </div>

            <div className="health-progress-label">
              <span>
                {getProgress(
                  healthData.water,
                  HEALTH_TARGETS.water
                )}% completed
              </span>

              <span>
                Goal: {HEALTH_TARGETS.water} ml
              </span>
            </div>

            <div className="health-quick-actions">
              <button
                type="button"
                onClick={() => addWater(250)}
              >
                +250 ml
              </button>

              <button
                type="button"
                onClick={() => addWater(500)}
              >
                +500 ml
              </button>
            </div>

          </article>


          {/* SLEEP TRACKER */}

          <article className="health-metric-card sleep-card">

            <div className="health-metric-top">
              <div className="health-metric-icon">
                S
              </div>

              <span className="health-metric-tag">
                RECOVERY
              </span>
            </div>

            <h3>Sleep Duration</h3>

            <div className="health-metric-value">
              {healthData.sleep}
              <span>hrs</span>
            </div>

            <div className="health-progress-track">
              <div
                className="health-progress-fill"
                style={{
                  width: `${getProgress(
                    healthData.sleep,
                    HEALTH_TARGETS.sleep
                  )}%`,
                }}
              ></div>
            </div>

            <div className="health-progress-label">
              <span>
                {getProgress(
                  healthData.sleep,
                  HEALTH_TARGETS.sleep
                )}% completed
              </span>

              <span>
                Goal: {HEALTH_TARGETS.sleep} hrs
              </span>
            </div>

            <div className="health-input-action">
              <label htmlFor="sleep-input">
                Record last night's sleep
              </label>

              <input
                id="sleep-input"
                type="number"
                min="0"
                max="24"
                step="0.5"
                value={healthData.sleep}
                onChange={(e) =>
                  updateMeasurement("sleep", e.target.value)
                }
              />
            </div>

          </article>


          {/* ACTIVITY TRACKER */}

          <article className="health-metric-card activity-card">

            <div className="health-metric-top">
              <div className="health-metric-icon">
                A
              </div>

              <span className="health-metric-tag">
                MOVEMENT
              </span>
            </div>

            <h3>Physical Activity</h3>

            <div className="health-metric-value">
              {healthData.activity}
              <span>min</span>
            </div>

            <div className="health-progress-track">
              <div
                className="health-progress-fill"
                style={{
                  width: `${getProgress(
                    healthData.activity,
                    HEALTH_TARGETS.activity
                  )}%`,
                }}
              ></div>
            </div>

            <div className="health-progress-label">
              <span>
                {getProgress(
                  healthData.activity,
                  HEALTH_TARGETS.activity
                )}% completed
              </span>

              <span>
                Goal: {HEALTH_TARGETS.activity} min
              </span>
            </div>

            <div className="health-quick-actions">
              <button
                type="button"
                onClick={() => addActivity(10)}
              >
                +10 min
              </button>

              <button
                type="button"
                onClick={() => addActivity(15)}
              >
                +15 min
              </button>
            </div>

          </article>


          {/* STEPS TRACKER */}

          <article className="health-metric-card steps-card">

            <div className="health-metric-top">
              <div className="health-metric-icon">
                P
              </div>

              <span className="health-metric-tag">
                DAILY MOVEMENT
              </span>
            </div>

            <h3>Daily Steps</h3>

            <div className="health-metric-value">
              {healthData.steps.toLocaleString()}
              <span>steps</span>
            </div>

            <div className="health-progress-track">
              <div
                className="health-progress-fill"
                style={{
                  width: `${getProgress(
                    healthData.steps,
                    HEALTH_TARGETS.steps
                  )}%`,
                }}
              ></div>
            </div>

            <div className="health-progress-label">
              <span>
                {getProgress(
                  healthData.steps,
                  HEALTH_TARGETS.steps
                )}% completed
              </span>

              <span>
                Goal: {HEALTH_TARGETS.steps.toLocaleString()}
              </span>
            </div>

            <div className="health-input-action">
              <label htmlFor="steps-input">
                Enter your daily steps
              </label>

              <input
                id="steps-input"
                type="number"
                min="0"
                value={healthData.steps}
                onChange={(e) =>
                  updateMeasurement("steps", e.target.value)
                }
              />
            </div>

          </article>

        </div>

      </section>


      {/* =================================
          DAILY WELLNESS HABITS
      ================================= */}

      <section className="health-section">

        <div className="health-section-heading">
          <div>
            <span className="health-section-eyebrow">
              CONSISTENCY BUILDS RESULTS
            </span>

            <h2>Daily Wellness Habits</h2>

            <p>
              Keep track of the healthy decisions you make each day.
            </p>
          </div>

          <span className="health-section-count">
            {completedHabits}/{healthHabits.length} COMPLETED
          </span>
        </div>


        <div className="health-habits-layout">

          <div className="health-habits-list">

            {healthHabits.map((habit, index) => (
              <label
                className={`health-habit-item ${
                  healthData.habits[habit.id] ? "completed" : ""
                }`}
                key={habit.id}
              >

                <input
                  type="checkbox"
                  checked={Boolean(healthData.habits[habit.id])}
                  onChange={() => toggleHabit(habit.id)}
                />

                <span className="health-custom-checkbox">
                  {healthData.habits[habit.id] ? "✓" : ""}
                </span>

                <span className="health-habit-content">
                  <strong>{habit.title}</strong>

                  <small>{habit.description}</small>
                </span>

                <span className="health-habit-number">
                  0{index + 1}
                </span>

              </label>
            ))}

          </div>


          <aside className="health-habits-summary">

            <span className="health-summary-label">
              DAILY CONSISTENCY
            </span>

            <div
              className="health-progress-circle"
              style={{
                "--health-progress": `${habitProgress}%`,
              }}
            >
              <div>
                <strong>{habitProgress}%</strong>
                <span>Complete</span>
              </div>
            </div>

            <h3>
              {completedHabits === healthHabits.length
                ? "All habits completed!"
                : "Keep building consistency."}
            </h3>

            <p>
              You have completed {completedHabits} out of{" "}
              {healthHabits.length} daily wellness habits.
            </p>

          </aside>

        </div>

      </section>


      {/* =================================
          PERSONAL HEALTH NOTES
      ================================= */}

      <section className="health-section">

        <div className="health-section-heading">
          <div>
            <span className="health-section-eyebrow">
              PERSONAL REFLECTION
            </span>

            <h2>Health Notes</h2>

            <p>
              Record how you feel and anything you want to remember.
            </p>
          </div>
        </div>


        <div className="health-notes-card">

          <div className="health-notes-heading">
            <div className="health-notes-icon">
              N
            </div>

            <div>
              <h3>Today's Health Reflection</h3>

              <p>
                Write down your observations, challenges, or progress.
              </p>
            </div>
          </div>

          <textarea
            value={healthData.note}
            onChange={(e) => updateNote(e.target.value)}
            placeholder="How are you feeling today? What healthy actions did you take? What would you like to improve tomorrow?"
            rows="5"
          ></textarea>

          <div className="health-notes-footer">
            <span>
              Your reflection is saved automatically on this device.
            </span>

            <span>
              {healthData.note.length} characters
            </span>
          </div>

        </div>

      </section>


      {/* =================================
          FOOTER
      ================================= */}

      <footer className="health-footer">

        <span>
          <span className="health-footer-dot"></span>
          Your health information is saved on this device.
        </span>

        <span>H2M LIFEOS · 2027</span>

      </footer>

    </main>
  );
}

export default Health;