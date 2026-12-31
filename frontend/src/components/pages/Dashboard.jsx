
import { useEffect, useState } from "react";
import TypewriterText from "../common/TypewriterText";
import { Link } from "react-router-dom";

// Calculate the remaining time until 1 January 2028.
function getTimeRemaining() {
  const now = new Date();
  const deadline = new Date(2028, 0, 1, 0, 0, 0);

  const difference = Math.max(
    0,
    deadline.getTime() - now.getTime()
  );

  return {
    days: Math.floor(
      difference / (1000 * 60 * 60 * 24)
    ),
    hours: Math.floor(
      (difference / (1000 * 60 * 60)) % 24
    ),
    minutes: Math.floor(
      (difference / (1000 * 60)) % 60
    ),
    seconds: Math.floor(
      (difference / 1000) % 60
    ),
  };
}

function Dashboard() {
  const [timeRemaining, setTimeRemaining] = useState(
    getTimeRemaining
  );

  // Update countdown every second.
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeRemaining(getTimeRemaining());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Dashboard overview categories.
  const overviewCards = [
    {
      title: "Spiritual Life",
      description: "Stay rooted in God and grow spiritually.",
      icon: "✧",
      color: "purple",
      path: "/spiritual",
    },
    {
      title: "Academics",
      description: "Pursue academic excellence and knowledge.",
      icon: "▤",
      color: "blue",
      path: "/academics",
    },
    {
      title: "Core Technical Skills",
      description: "Develop strong technical competence.",
      icon: "⌘",
      color: "green",
      path: "/skills",
    },
    {
      title: "Practical Projects",
      description: "Transform knowledge into practical solutions.",
      icon: "⚙",
      color: "blue",
      path: "/skills",
    },
    {
      title: "Financial Discipline",
      description: "Build responsible financial habits.",
      icon: "◈",
      color: "orange",
      path: "/finance",
    },
    {
      title: "Soft Skills",
      description: "Improve communication and leadership.",
      icon: "◇",
      color: "purple",
      path: "/goals",
    },
    {
      title: "Health & Discipline",
      description: "Maintain healthy habits and personal discipline.",
      icon: "♡",
      color: "green",
      path: "/health",
    },
    {
      title: "Networking & Relationships",
      description: "Build meaningful and productive relationships.",
      icon: "◎",
      color: "orange",
      path: "/goals",
    },
  ];

  return (
    <div className="dashboard-page">

      {/* =================================
          WELCOME SECTION
      ================================== */}
      <section className="dashboard-welcome">

        {/* WELCOME MESSAGE */}
        <div className="welcome-message">

          <span className="section-eyebrow">
            MY JOURNEY 2027
          </span>

          <h2>
            Welcome{" "}
            <TypewriterText
              text="Humphrey H"
              speed={150}
              pause={2500}
            />
          </h2>

          <p>
            Rooted in God. Disciplined in Growth.
            Established for Impact.
          </p>

        </div>

        {/* =================================
            YEAR AND COUNTDOWN CONTAINER
        ================================== */}
        <div className="welcome-year-container">

          {/* FLOATING BUBBLES */}
          <div
            className="year-bubbles"
            aria-hidden="true"
          >
            {Array.from({ length: 15 }, (_, index) => (
              <span key={index}></span>
            ))}
          </div>

          {/* YEAR BADGE */}
          <div className="welcome-year-wrapper">

            <div className="welcome-year">
              <span>YEAR</span>
              <strong>2027</strong>
            </div>

          </div>

          {/* VERTICAL DIVIDER */}
          <div className="year-countdown-divider"></div>

          {/* COUNTDOWN */}
          <div className="year-countdown">

            <span className="countdown-label">
              TIME REMAINING
            </span>

            {/* DAYS */}
            <div className="countdown-main">

              <strong className="countdown-days">
                {timeRemaining.days}
              </strong>

              <span className="countdown-days-label">
                DAYS
              </span>

            </div>

            {/* HOURS, MINUTES AND SECONDS */}
            <div className="countdown-details">

              <div>
                <strong>
                  {String(timeRemaining.hours).padStart(2, "0")}
                </strong>
                <span>HRS</span>
              </div>

              <div>
                <strong>
                  {String(timeRemaining.minutes).padStart(2, "0")}
                </strong>
                <span>MIN</span>
              </div>

              <div>
                <strong>
                  {String(timeRemaining.seconds).padStart(2, "0")}
                </strong>
                <span>SEC</span>
              </div>

            </div>

            <span className="countdown-deadline">
              Until 31 December 2027
            </span>

          </div>

        </div>

      </section>

      {/* =================================
          LIFE OVERVIEW
      ================================== */}
      <section className="dashboard-section">

        <div className="section-heading">

          <div>
            <h2>My Life Overview</h2>

            <p>
              Eight areas of intentional personal development.
            </p>
          </div>

        </div>

        {/* OVERVIEW CARDS */}
        <div className="overview-grid">

          {overviewCards.map((card) => (

            <Link
              to={card.path}
              className={`overview-card ${card.color}`}
              key={card.title}
            >

              <div className="overview-icon">
                {card.icon}
              </div>

              <h3>{card.title}</h3>

              <p>{card.description}</p>

              <span className="card-link">
                Explore area →
              </span>

            </Link>

          ))}

        </div>

      </section>

      {/* =================================
          DIRECTION SECTION
      ================================== */}
      <section className="dashboard-focus">

        <div>

          <span className="section-eyebrow">
            MY DIRECTION
          </span>

          <h2>
            Build with intention.
          </h2>

          <p>
            Turn annual objectives into quarterly milestones,
            monthly targets, weekly priorities and daily actions.
          </p>

        </div>

      </section>

    </div>
  );
}

export default Dashboard;
