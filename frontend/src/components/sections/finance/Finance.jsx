
import React from "react";
import "./Finance.css";

const financialPlans = [
  {
    id: 1,
    number: "01",
    title: "Develop a Saving Habit",
    description:
      "Save consistently, regardless of how small the amount is. Make saving a regular financial priority.",
    icon: "P",
    color: "green",
    commitment: "Save consistently",
  },
  {
    id: 2,
    number: "02",
    title: "Live Within My Income",
    description:
      "Ensure that my expenditure never exceeds my income. Avoid unnecessary borrowing and financial pressure.",
    icon: "=", 
    color: "blue",
    commitment: "Spend less than I earn",
  },
  {
    id: 3,
    number: "03",
    title: "Budget Before Spending",
    description:
      "Create a spending plan before using available money. Give every amount a clear purpose.",
    icon: "B",
    color: "purple",
    commitment: "Plan before spending",
  },
  {
    id: 4,
    number: "04",
    title: "Track Every Expense",
    description:
      "Understand where my money comes from and where it goes. Maintain awareness of my financial activities.",
    icon: "T",
    color: "orange",
    commitment: "Know where my money goes",
  },
  {
    id: 5,
    number: "05",
    title: "Build an Emergency Fund",
    description:
      "Gradually reserve money to handle unexpected expenses without disrupting my financial stability.",
    icon: "S",
    color: "teal",
    commitment: "Prepare for emergencies",
  },
  {
    id: 6,
    number: "06",
    title: "Invest in Knowledge and Skills",
    description:
      "Allocate resources towards education, technology, practical skills, and personal development.",
    icon: "I",
    color: "gold",
    commitment: "Invest in personal growth",
  },
  {
    id: 7,
    number: "07",
    title: "Develop Financial Literacy",
    description:
      "Understand economics, investments, financial risks, and wealth creation before making financial decisions.",
    icon: "L",
    color: "pink",
    commitment: "Learn before investing",
  },
  {
    id: 8,
    number: "08",
    title: "Give and Support Responsibly",
    description:
      "Set aside resources for generosity, helping others, and making meaningful contributions.",
    icon: "G",
    color: "red",
    commitment: "Give with purpose",
  },
];

function Finance() {
  return (
    <main className="finance-page">

      {/* =====================================
          FINANCIAL DISCIPLINE HERO
      ====================================== */}

      <section className="finance-hero">

        {/* LEFT CONTENT */}

        <div className="finance-hero-content">

          {/* <span className="finance-eyebrow">
            2027 FINANCIAL PLAN
          </span> */}

          <h1 className="finance-heading">
            Financial <span>Discipline</span>
          </h1>

          {/* <p className="finance-description">
            Building responsible financial habits, stability,
            and long-term wealth through intentional financial decisions.
          </p> */}

          {/* 2027 GOALS INDICATOR */}

          <div className="finance-goals-indicator">
            <span className="finance-goals-dot"></span>

            <div>
              <span className="finance-goals-label">
                CONNECTED TO
              </span>

              <strong>2027 Goals</strong>
            </div>
          </div>

          {/* FINANCIAL PRINCIPLES CARD */}

          <div className="finance-principles-card">

            <div className="finance-principles-icon">
              <span>₣</span>
            </div>

            <div className="finance-principles-info">
              {/* <span>MY FINANCIAL FOUNDATION</span> */}

              <h2>Financial Principles</h2>

              <p>Commitments to follow.</p>
            </div>

            <div className="finance-principles-count">
              <strong>08</strong>
              <span>PRINCIPLES</span>
            </div>

          </div>

        </div>

        {/* RIGHT CONTENT — ANIMATED YEAR */}

        <div className="finance-year-area">

          <div className="finance-year-decoration">

            <span className="finance-year-caption">
              MY YEAR OF FINANCIAL DISCIPLINE
            </span>

            <div className="finance-year-orbit">

              {/* Decorative orbit rings */}

              <div className="finance-orbit-ring finance-orbit-ring-one"></div>
              <div className="finance-orbit-ring finance-orbit-ring-two"></div>
              <div className="finance-orbit-ring finance-orbit-ring-three"></div>

              {/* Animated dollar symbols */}

              <span className="finance-dollar dollar-one">$</span>
              <span className="finance-dollar dollar-two">$</span>
              <span className="finance-dollar dollar-three">$</span>
              <span className="finance-dollar dollar-four">$</span>
              <span className="finance-dollar dollar-five">$</span>
              <span className="finance-dollar dollar-six">$</span>
              <span className="finance-dollar dollar-seven">$</span>
              <span className="finance-dollar dollar-eight">$</span>

              {/* Central year */}

              <div className="finance-year-center">

                <span>THE YEAR</span>

                <strong>2027</strong>

                <div className="finance-year-line"></div>

                <small>GROW WITH PURPOSE</small>

              </div>

            </div>

            <span className="finance-year-bottom-caption">
              DISCIPLINE · GROWTH · STABILITY
            </span>

          </div>

        </div>

      </section>

      {/* =====================================
          FINANCIAL PRINCIPLES OVERVIEW
      ====================================== */}

      <section className="finance-plans-section">

        <div className="finance-section-header">

          <div>
            <h2>My Financial Commitments</h2>

            <p>
              Principles that will guide how I earn, spend, save,
              invest, and give.
            </p>
          </div>

          <span className="finance-plan-count">
            08 PLANS
          </span>

        </div>

        <div className="finance-plans-grid">

          {financialPlans.map((plan, index) => (

            <article
              className={`finance-plan-card ${plan.color}`}
              key={plan.id}
              style={{
                "--card-delay": `${(index + 1) * 0.1}s`,
              }}
            >

              <div className="finance-plan-top">

                <div className="finance-plan-icon">
                  {plan.icon}
                </div>

                <span className="finance-plan-number">
                  {plan.number}
                </span>

              </div>

              <div className="finance-plan-content">

                <h3>{plan.title}</h3>

                <p>{plan.description}</p>

              </div>

              <div className="finance-plan-footer">

                <span className="finance-plan-check">
                  ✓
                </span>

                <span>{plan.commitment}</span>

              </div>

            </article>

          ))}

        </div>

      </section>

      {/* =====================================
          FINANCIAL MOTTO
      ====================================== */}

      <section className="finance-motto">

        <div className="finance-motto-icon">
          $
        </div>

        <div className="finance-motto-content">

          <span>MY FINANCIAL MOTTO</span>

          <h2>
            Spend wisely. Save consistently.
            Invest intentionally. Give responsibly.
          </h2>

        </div>

      </section>

    </main>
  );
}

export default Finance;
