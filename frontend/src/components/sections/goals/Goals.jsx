import FollowUpRegister from "./FollowUpRegister";
import WeeklyReview from "./WeeklyReview";
import MonthlyReview from "./MonthlyReview";
import QuarterlyReview from "./QuarterlyReview";
import ReviewDashboard from "./ReviewDashboard";
import { useEffect, useState } from "react";
import "./Goals.css";
import EndOfYearReview from "./EndOfYearReview";
const initialGoals = [
  {
    id: 1,
    title: "Strengthen My Relationship with God",
    category: "Spiritual Growth",
    why: "God must remain the foundation of my life, decisions, ambitions and service.",
    outcome: "Develop a deeper relationship with God and demonstrate consistent Christian living.",
    objectives: [
      "Maintain a consistent personal prayer life.",
      "Read and study the Bible systematically.",
      "Develop a deeper understanding of biblical principles.",
      "Participate actively in Christian fellowship and ministry.",
      "Develop Christlike character and discipline."
    ],
    measurement: "Consistent prayer and Bible study records, completed Bible reading plans, participation in fellowship and documented spiritual reflections.",
    deadline: "31 December 2027",
    milestones: [
      "Establish consistent prayer and Bible study routines.",
      "Complete the first structured Bible study plan.",
      "Strengthen ministry participation and Christian service.",
      "Evaluate spiritual growth and establish new spiritual priorities."
    ]
  },
  {
    id: 2,
    title: "Achieve Academic Excellence",
    category: "Academics",
    why: "University education is an opportunity to build strong intellectual foundations and prepare for future academic and professional opportunities.",
    outcome: "Improve my academic performance and develop a deeper understanding of Computer Science.",
    objectives: [
      "Maintain an overall GPA target of 4.8.",
      "Attend lectures and practical sessions consistently.",
      "Complete assignments before deadlines.",
      "Develop strong foundations in all semester courses.",
      "Prepare systematically for examinations.",
      "Improve analytical and problem-solving abilities."
    ],
    measurement: "Official semester results, GPA records, completed assignments and mastery of course concepts.",
    deadline: "End of the 2027 academic year",
    milestones: [
      "Establish a structured study timetable and improve weak academic areas.",
      "Complete coursework and examinations with strong performance.",
      "Review academic performance and strengthen difficult concepts.",
      "Evaluate cumulative academic results and progress toward the GPA target."
    ]
  },
  {
    id: 3,
    title: "Become a Competent Software Developer",
    category: "Technical Skills",
    why: "Strong technical skills will enable me to transform ideas into practical technological solutions.",
    outcome: "Develop the ability to design, build, test and deploy software applications.",
    objectives: [
      "Strengthen Java programming.",
      "Master JavaScript and React fundamentals.",
      "Improve HTML, CSS and responsive web development.",
      "Master MySQL and database design.",
      "Learn Spring Boot backend development.",
      "Strengthen Git, GitHub and Linux skills.",
      "Study foundational concepts in Artificial Intelligence."
    ],
    measurement: "Practical programming exercises, completed applications, documented projects and demonstrated technical competence.",
    deadline: "31 December 2027",
    milestones: [
      "Strengthen Java, JavaScript and database foundations.",
      "Develop full-stack applications using React and Spring Boot.",
      "Build advanced applications and improve software architecture.",
      "Consolidate technical knowledge and document completed projects."
    ]
  },
  {
    id: 4,
    title: "Build and Deploy Practical Software Projects",
    category: "Projects & Innovation",
    why: "Practical implementation transforms theoretical knowledge into professional experience.",
    outcome: "Have a portfolio of functional software applications.",
    objectives: [
      "Continue developing H2M LifeOS.",
      "Complete the Student Results Management System.",
      "Improve and maintain my personal portfolio.",
      "Build at least one additional practical software project.",
      "Document projects professionally on GitHub."
    ],
    measurement: "At least three completed, documented and deployed projects.",
    deadline: "31 December 2027",
    milestones: [
      "Improve H2M LifeOS and establish project development plans.",
      "Complete important SRMS modules.",
      "Deploy and document major projects.",
      "Review project quality and improve my professional portfolio."
    ]
  },
  {
    id: 5,
    title: "Improve Financial Discipline",
    category: "Financial Growth",
    why: "Financial discipline is important for independence, responsibility and sustainable development.",
    outcome: "Develop responsible financial habits and improve my ability to manage money.",
    objectives: [
      "Establish a personal monthly budget.",
      "Track income and expenditure.",
      "Develop a consistent saving habit.",
      "Improve financial literacy.",
      "Explore ethical income opportunities through technical skills."
    ],
    measurement: "Monthly financial records, budget reviews and documented savings progress.",
    deadline: "31 December 2027",
    milestones: [
      "Establish a budget and expenditure tracking system.",
      "Build a consistent saving habit.",
      "Explore practical income opportunities.",
      "Evaluate financial discipline and savings progress."
    ]
  },
  {
    id: 6,
    title: "Develop Leadership and Communication Skills",
    category: "Personal Development",
    why: "Technical knowledge must be accompanied by communication, leadership and responsible decision-making.",
    outcome: "Become a more effective communicator, leader and problem-solver.",
    objectives: [
      "Improve public speaking.",
      "Develop professional writing skills.",
      "Improve time management.",
      "Strengthen critical thinking.",
      "Become more effective in teamwork.",
      "Develop responsible leadership habits."
    ],
    measurement: "Participation in presentations, successful teamwork, completed responsibilities and regular self-evaluation.",
    deadline: "31 December 2027",
    milestones: [
      "Establish personal discipline and time management routines.",
      "Participate in presentations and collaborative activities.",
      "Take greater responsibility in leadership opportunities.",
      "Evaluate personal development and leadership progress."
    ]
  },
  {
    id: 7,
    title: "Maintain Good Health and Well-being",
    category: "Health & Well-being",
    why: "Good health supports effective learning, productivity and sustainable personal development.",
    outcome: "Maintain healthy physical and personal habits.",
    objectives: [
      "Establish a consistent exercise routine.",
      "Maintain adequate sleep.",
      "Develop healthy eating habits.",
      "Maintain personal hygiene.",
      "Balance academic, spiritual and personal responsibilities."
    ],
    measurement: "Consistent healthy habits and monthly personal wellness reviews.",
    deadline: "31 December 2027",
    milestones: [
      "Establish healthy daily routines.",
      "Maintain consistent physical activity.",
      "Improve consistency and personal discipline.",
      "Evaluate wellness habits and maintain sustainable routines."
    ]
  },
  {
    id: 8,
    title: "Build Meaningful Relationships and Create Impact",
    category: "Relationships & Impact",
    why: "Personal growth should contribute positively to other people and society.",
    outcome: "Develop meaningful relationships and use my knowledge and abilities to serve others.",
    objectives: [
      "Build meaningful academic and professional connections.",
      "Learn from mentors and experienced professionals.",
      "Participate in community and ministry activities.",
      "Share useful technology knowledge through H2MTech.",
      "Contribute positively to initiatives that benefit others."
    ],
    measurement: "Meaningful collaborations, mentorship engagement, community participation and documented contributions.",
    deadline: "31 December 2027",
    milestones: [
      "Establish meaningful connections and identify mentors.",
      "Participate in collaborative initiatives.",
      "Share knowledge and contribute to community activities.",
      "Evaluate relationships, contributions and impact."
    ]
  }
];

const quarterNames = [
  "Quarter 1",
  "Quarter 2",
  "Quarter 3",
  "Quarter 4"
];

function Goals() {
  const [goals, setGoals] = useState(() => {
    try {
      const saved = localStorage.getItem("lifeos-2027-goals");
      return saved ? JSON.parse(saved) : initialGoals;
    } catch {
      return initialGoals;
    }
  });

  const [expandedGoal, setExpandedGoal] = useState(1);

  useEffect(() => {
    localStorage.setItem("lifeos-2027-goals", JSON.stringify(goals));
  }, [goals]);

  const totalObjectives = goals.reduce(
    (total, goal) => total + goal.objectives.length,
    0
  );

  const completedObjectives = goals.reduce(
    (total, goal) =>
      total + (goal.completedObjectives || []).length,
    0
  );

  const overallProgress = totalObjectives
    ? Math.round((completedObjectives / totalObjectives) * 100)
    : 0;

  const toggleObjective = (goalId, objectiveIndex) => {
    setGoals((previousGoals) =>
      previousGoals.map((goal) => {
        if (goal.id !== goalId) return goal;

        const completed = goal.completedObjectives || [];
        const alreadyCompleted = completed.includes(objectiveIndex);

        return {
          ...goal,
          completedObjectives: alreadyCompleted
            ? completed.filter((item) => item !== objectiveIndex)
            : [...completed, objectiveIndex]
        };
      })
    );
  };

  const getGoalProgress = (goal) => {
    const completed = (goal.completedObjectives || []).length;

    return Math.round(
      (completed / goal.objectives.length) * 100
    );
  };

  const resetProgress = () => {
    const confirmed = window.confirm(
      "Are you sure you want to reset all goal progress? Your goals will remain unchanged."
    );

    if (!confirmed) return;

    setGoals((previousGoals) =>
      previousGoals.map((goal) => ({
        ...goal,
        completedObjectives: []
      }))
    );
  };

  return (
    <div className="goals-page">

      {/* PAGE HEADER */}
      <div className="goals-header">
        <div>
          <span className="goals-eyebrow">
            PERSONAL DEVELOPMENT / 2027
          </span>

          <h1>Goals & Objectives</h1>

          {/* <p>
            Define your vision, establish clear objectives
            and track your progress throughout 2027.
          </p> */}
        </div>

        {/* <div className="goals-year-badge">
          <span>MY YEAR</span>
          <strong>2027</strong>
        </div> */}
        {/* YEAR BADGE */}
            <div className="welcome-year">
              {/* <span>YEAR</span> */}
              <strong>2027</strong>
            </div>
      </div>

      {/* ANNUAL THEME */}
      <section className="goals-theme">
        <span>MY ANNUAL THEME</span>

        <h2>
          Rooted in God. Disciplined in Growth.
          Established for Impact.
        </h2>

        <p>
          A year of purposeful living, consistent growth
          and meaningful achievements.
        </p>
      </section>

      {/* ANNUAL VISION */}
      <section className="goals-vision">
        <div className="goals-section-heading">
          <span>01</span>
          <div>
            <h2>My Annual Vision</h2>
            <p>Who I intend to become by the end of 2027.</p>
          </div>
        </div>

        <p>
          By the end of 2027, I envision becoming a more
          spiritually mature, academically excellent,
          technically competent, financially disciplined
          and responsible individual.
        </p>

        <p>
          I want to strengthen my relationship with God,
          excel in my Computer Science studies, develop
          practical software engineering skills, build
          meaningful projects, improve my financial
          discipline and positively impact the people
          around me.
        </p>

        <p>
          My objective is not simply to accomplish more
          things, but to become a better person through
          consistency, discipline, learning and purposeful
          action.
        </p>
      </section>

      {/* PROGRESS OVERVIEW */}
      <section className="goals-stats">
        <div className="goal-stat-card">
          <span>Total Goals</span>
          <strong>{goals.length}</strong>
          <small>Annual development goals</small>
        </div>

        <div className="goal-stat-card">
          <span>Total Objectives</span>
          <strong>{totalObjectives}</strong>
          <small>Planned objectives</small>
        </div>

        <div className="goal-stat-card">
          <span>Completed</span>
          <strong>{completedObjectives}</strong>
          <small>Objectives achieved</small>
        </div>

        <div className="goal-stat-card">
          <span>Overall Progress</span>
          <strong>{overallProgress}%</strong>
          <small>Based on completed objectives</small>
        </div>
      </section>

      {/* OVERALL PROGRESS */}
      <section className="goals-progress-section">
        <div className="goals-progress-heading">
          <div>
            <h2>Annual Progress</h2>
            <p>Track My progress across all eight goals.</p>
          </div>

          <strong>{overallProgress}%</strong>
        </div>

        <div className="goals-progress-track">
          <div
            className="goals-progress-fill"
            style={{ width: `${overallProgress}%` }}
          />
        </div>

        <button
          className="goals-reset-button"
          onClick={resetProgress}
        >
          Reset progress
        </button>
      </section>

      {/* ANNUAL GOALS */}
      <section className="goals-list-section">

        <div className="goals-section-heading">
          <span>02</span>
          <div>
            <h2>My Annual Goals</h2>
            <p>
              Eight areas of intentional personal development.
            </p>
          </div>
        </div>

        <div className="goals-list">

          {goals.map((goal) => {
            const progress = getGoalProgress(goal);
            const isExpanded = expandedGoal === goal.id;

            return (
              <article
                className={`goal-card ${isExpanded ? "expanded" : ""}`}
                key={goal.id}
              >

                <button
                  className="goal-card-header"
                  onClick={() =>
                    setExpandedGoal(
                      isExpanded ? null : goal.id
                    )
                  }
                >
                  <div className="goal-number">
                    {String(goal.id).padStart(2, "0")}
                  </div>

                  <div className="goal-card-title">
                    <span>{goal.category}</span>
                    <h3>{goal.title}</h3>

                    <div className="goal-mini-progress">
                      <div>
                        <span
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <small>{progress}%</small>
                    </div>
                  </div>

                  <span className="goal-expand-icon">
                    {isExpanded ? "−" : "+"}
                  </span>
                </button>

                {isExpanded && (
                  <div className="goal-card-content">

                    <div className="goal-information">
                      <h4>Why this goal matters</h4>
                      <p>{goal.why}</p>
                    </div>

                    <div className="goal-information">
                      <h4>Expected outcome</h4>
                      <p>{goal.outcome}</p>
                    </div>

                    <div className="goal-objectives">
                      <div className="goal-subheading">
                        <h4>Annual Objectives</h4>
                        <span>
                          {(goal.completedObjectives || []).length}
                          /{goal.objectives.length} completed
                        </span>
                      </div>

                      {goal.objectives.map((objective, index) => (
                        <label
                          className="goal-objective-item"
                          key={index}
                        >
                          <input
                            type="checkbox"
                            checked={
                              (goal.completedObjectives || [])
                                .includes(index)
                            }
                            onChange={() =>
                              toggleObjective(goal.id, index)
                            }
                          />

                          <span>{objective}</span>
                        </label>
                      ))}
                    </div>

                    <div className="goal-information">
                      <h4>Success Measurement</h4>
                      <p>{goal.measurement}</p>
                    </div>

                    <div className="goal-information">
                      <h4>Target Completion Date</h4>
                      <p>{goal.deadline}</p>
                    </div>

                    <div className="goal-milestones">
                      <h4>Quarterly Milestones</h4>

                      {goal.milestones.map((milestone, index) => (
                        <div
                          className="goal-milestone"
                          key={index}
                        >
                          <span className="milestone-quarter">
                            {quarterNames[index]}
                          </span>

                          <p>{milestone}</p>
                        </div>
                      ))}
                    </div>

                  </div>
                )}
              </article>
            );
          })}

        </div>
      </section>
      <ReviewDashboard />
          {/* FOLLOW-UP REGISTER */}
      <FollowUpRegister goals={goals} />
{/* WEEKLY REVIEW */}
<WeeklyReview goals={goals} />
{/* MONTHLY REVIEW */}
<MonthlyReview goals={goals} />
{/* QUARTERLY REVIEW */}
<QuarterlyReview goals={goals} />
{/* END OF YEAR */}
<EndOfYearReview goals={goals} />
      <div className="goals-footer">
        <p>
          My vision.My objectives. My responsibility.
        </p>

        <span>H2M LIFEOS · 2027</span>
      </div>

    </div>
  );
}
export default Goals;
