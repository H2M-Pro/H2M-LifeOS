
import { useState } from "react";
import "./Academics.css";

const academicYears = [
  {
    year: "Year Two",
    semesters: [
      {
        name: "Semester One",
        credits: "61.5",
        courses: [
          { code: "CP 215", title: "Object Oriented Programming in Java", credits: 9, type: "Core" },
          { code: "CN 211", title: "Computer Networking Protocols", credits: 9, type: "Core" },
          { code: "CP 211", title: "Introduction to Linux/Unix Systems", credits: 9, type: "Core" },
          { code: "CP 212", title: "Systems Analysis and Design", credits: 7.5, type: "Core" },
          { code: "CP 213", title: "Data Structures and Algorithms Analysis", credits: 10.5, type: "Core" },
          { code: "CT 211", title: "Computer Organization and Architecture I", credits: 9, type: "Core" },
          { code: "CS 215", title: "Selected Topics in Computer Science", credits: 7.5, type: "Elective", selected: true },
          { code: "CP 214", title: "Computational Theory", credits: 7.5, type: "Elective" },
          { code: "CT 312", title: "Computer Maintenance", credits: 9, type: "Elective" },
        ],
      },
      {
        name: "Semester Two",
        credits: "65.1",
        courses: [
          { code: "CP 226", title: "Operating Systems", credits: 9, type: "Core" },
          { code: "CP 221", title: "Internet Programming and Application I", credits: 7.5, type: "Core" },
          { code: "IS 221", title: "ICT Research Methods", credits: 7.5, type: "Core" },
          { code: "CP 222", title: "Open Source Technologies", credits: 7.5, type: "Core" },
          { code: "CP 223", title: "Object-Oriented Systems Design", credits: 7.5, type: "Core" },
          { code: "CP 224", title: "Database Management Systems", credits: 9, type: "Core" },
          { code: "CS 231", title: "Industrial Practical Training II", credits: 9.6, type: "Core" },
          { code: "CG 221", title: "Fundamentals of IoT", credits: 7.5, type: "Elective" },
          { code: "CG 222", title: "Foundations of Data Science", credits: 7.5, type: "Elective" },
        ],
      },
    ],
  },
  {
    year: "Year Three",
    semesters: [
      {
        name: "Semester One",
        credits: "60",
        courses: [
          { code: "BT 413", title: "ICT Project Management", credits: 6, type: "Core" },
          { code: "SI 311", title: "Professional Ethics and Conduct", credits: 7.5, type: "Core" },
          { code: "CP 313", title: "Mobile Applications Development", credits: 9, type: "Core" },
          { code: "CS 319", title: "Computer Science Project I", credits: 6, type: "Core" },
          { code: "CP 311", title: "Internet Programming and Applications II", credits: 9, type: "Core" },
          { code: "MT 3111", title: "Mathematical Logic and Formal Semantics", credits: 7.5, type: "Core" },
          { code: "EME 314", title: "ICT Entrepreneurship", credits: 7.5, type: "Core" },
          { code: "CP 318", title: "Computer Graphics", credits: 7.5, type: "Elective" },
          { code: "IM 411", title: "Human-Computer Interaction", credits: 7.5, type: "Elective" },
          { code: "IA 313", title: "Operating Systems Security", credits: 7.5, type: "Elective" },
        ],
      },
      {
        name: "Semester Two",
        credits: "61.5",
        courses: [
          { code: "CP 322", title: "Data Mining and Warehousing", credits: 9, type: "Core" },
          { code: "CS 339", title: "Computer Science Project II", credits: 9, type: "Core" },
          { code: "CP 422", title: "Artificial Intelligence", credits: 9, type: "Core" },
          { code: "CP 323", title: "Web Framework Development Using JavaScript", credits: 9, type: "Core" },
          { code: "CP 321", title: "Distributed Database Systems", credits: 9, type: "Core" },
          { code: "CP 423", title: "System Administration and Management", credits: 9, type: "Core" },
          { code: "CP 424", title: "Cloud Computing", credits: 7.5, type: "Elective" },
          { code: "CP 324", title: "Compiler Technology", credits: 7.5, type: "Elective" },
        ],
      },
    ],
  },
];

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function SemesterCard({ year, semester, expanded, onToggle }) {
  const coreCourses = semester.courses.filter(
    (course) => course.type === "Core"
  );

  const electives = semester.courses.filter(
    (course) => course.type === "Elective"
  );

  return (
    <section className="academic-semester">
      <button
        type="button"
        className="academic-semester-toggle"
        onClick={onToggle}
        aria-expanded={expanded}
      >
        <span className="academic-semester-heading">
          <span className="academic-expand-icon">
            {expanded ? "−" : "+"}
          </span>

          <span>
            <strong>{semester.name}</strong>
            <small>
              {coreCourses.length} core courses · {electives.length} elective options
            </small>
          </span>
        </span>

        <span className="academic-semester-credits">
          <strong>{semester.credits}</strong>
          <small>Total credits</small>
        </span>
      </button>

      {expanded && (
        <div className="academic-course-content">
          <div className="academic-table-wrapper">
            <table className="academic-course-table">
              <thead>
                <tr>
                  <th>Course code</th>
                  <th>Course title</th>
                  <th>Credits</th>
                  <th>Category</th>
                </tr>
              </thead>

              <tbody>
                {semester.courses.map((course) => (
                  <tr key={course.code}>
                    <td>
                      <strong>{course.code}</strong>
                    </td>

                    <td>
                      {course.title}

                      {course.selected && (
                        <span className="academic-selected-label">
                          Selected
                        </span>
                      )}
                    </td>

                    <td>{course.credits}</td>

                    <td>
                      <span
                        className={`academic-course-type ${course.type.toLowerCase()}`}
                      >
                        {course.type}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="academic-course-note">
            {year} · {semester.name} · {semester.courses.length} listed courses/options
          </p>
        </div>
      )}
    </section>
  );
}

function Academics() {
  // Course catalogue accordion state
  const [expandedSemesters, setExpandedSemesters] = useState({});

  // Timetable academic year and semester
  const [selectedYear, setSelectedYear] = useState("Year Two");

  const [selectedSemester, setSelectedSemester] = useState(
    "Semester One"
  );

  // Weekly timetable: seven days and two sessions per day
  const [timetable, setTimetable] = useState(
    days.map(() => ["", ""])
  );

  const [generated, setGenerated] = useState(false);

  // Get the selected academic year
  const selectedAcademicYear = academicYears.find(
    (year) => year.year === selectedYear
  );

  // Get the selected semester
  const selectedSemesterData = selectedAcademicYear.semesters.find(
    (semester) => semester.name === selectedSemester
  );

  // Only courses from the selected semester
  const semesterCourses = selectedSemesterData.courses;

  // Expand or collapse a semester independently
  const toggleSemester = (key) => {
    setExpandedSemesters((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  // Clear timetable when changing academic year
  const handleYearChange = (yearName) => {
    const year = academicYears.find(
      (item) => item.year === yearName
    );

    setSelectedYear(yearName);
    setSelectedSemester(year.semesters[0].name);

    setTimetable(days.map(() => ["", ""]));
    setGenerated(false);
  };

  // Clear timetable when changing semester
  const handleSemesterChange = (semesterName) => {
    setSelectedSemester(semesterName);

    setTimetable(days.map(() => ["", ""]));
    setGenerated(false);
  };

  // Update a specific day and session
  const updateTimetable = (dayIndex, sessionIndex, value) => {
    setTimetable((previous) =>
      previous.map((sessions, index) =>
        index === dayIndex
          ? sessions.map((course, column) =>
              column === sessionIndex ? value : course
            )
          : sessions
      )
    );

    setGenerated(false);
  };

  // Generate timetable
  const generateTimetable = () => {
    const hasCourses = timetable.some((sessions) =>
      sessions.some((course) => course !== "")
    );

    if (!hasCourses) {
      window.alert(
        "Please select at least one course before generating your timetable."
      );
      return;
    }

    setGenerated(true);
  };

  // Print or save timetable as PDF
  const printTimetable = () => {
    if (!generated) {
      window.alert(
        "Please generate your timetable before printing."
      );
      return;
    }

    window.print();
  };

  return (
    <div className="academics-page">

      {/* PAGE HEADER */}
      <header className="academics-header">
        <div>
          <span className="academics-eyebrow">
            YOUR LEARNING JOURNEY
          </span>

          <h1>Academic Excellence</h1>

          <p>
            Manage your courses, organize your study sessions and stay focused
            on your academic goals.
          </p>
        </div>

        <div className="academic-gpa-card">
          <span>GPA TARGET</span>
          <strong>4.8</strong>
          <small>Academic year 2027</small>
        </div>
      </header>

      {/* ACADEMIC GOAL */}
      <section className="academic-goal-card">
        <div className="academic-goal-icon">✦</div>

        <div>
          <h2>My Academic Goal</h2>

          <p>
            Achieve academic excellence through consistent study, active
            participation in discussions, effective collaboration, practical
            learning and continuous improvement.
          </p>
        </div>
      </section>

      {/* COURSE CATALOGUE */}
      <section className="academic-section">
        <div className="academic-section-heading">
          <div>
            <span className="academics-eyebrow">
              COURSE CATALOGUE
            </span>

            <h2>My Academic Courses</h2>

            <p>
              Explore your courses across Year Two and Year Three.
            </p>
          </div>
        </div>

        {academicYears.map((year) => (
          <div className="academic-year" key={year.year}>
            <div className="academic-year-heading">
              <h3>{year.year}</h3>
              <span>{year.semesters.length} semesters</span>
            </div>

            {year.semesters.map((semester) => {
              const key = `${year.year}-${semester.name}`;

              return (
                <SemesterCard
                  key={key}
                  year={year.year}
                  semester={semester}
                  expanded={!!expandedSemesters[key]}
                  onToggle={() => toggleSemester(key)}
                />
              );
            })}
          </div>
        ))}
      </section>

      {/* STUDY TIMETABLE */}
      <section className="academic-section study-timetable-section">
        <div className="academic-section-heading">
          <div>
            <span className="academics-eyebrow">
              PERSONAL STUDY PLANNER
            </span>

            <h2>Weekly Study Timetable</h2>

            <p>
              Select your academic year and semester to organize your study sessions.
            </p>
          </div>
        </div>

        <div className="academic-timetable-editor">

          {/* TIMETABLE HEADER */}
          <div className="academic-timetable-title">
            <div>
              <h3>Build Your Timetable</h3>
              <p>Select up to two study sessions per day.</p>
            </div>

            <span className="academic-session-count">
              2 sessions per day
            </span>
          </div>

          {/* YEAR AND SEMESTER FILTERS */}
          <div className="academic-timetable-filters">

            <div className="academic-filter-group">
              <label htmlFor="academic-year">
                Academic Year
              </label>

              <select
                id="academic-year"
                value={selectedYear}
                onChange={(event) =>
                  handleYearChange(event.target.value)
                }
              >
                {academicYears.map((year) => (
                  <option key={year.year} value={year.year}>
                    {year.year}
                  </option>
                ))}
              </select>
            </div>

            <div className="academic-filter-group">
              <label htmlFor="academic-semester">
                Semester
              </label>

              <select
                id="academic-semester"
                value={selectedSemester}
                onChange={(event) =>
                  handleSemesterChange(event.target.value)
                }
              >
                {selectedAcademicYear.semesters.map((semester) => (
                  <option
                    key={semester.name}
                    value={semester.name}
                  >
                    {semester.name}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* SELECTED SEMESTER INFORMATION */}
          <div className="academic-selected-semester">
            <span>Available courses:</span>

            <strong>
              {selectedYear} · {selectedSemester}
            </strong>

            <small>
              {semesterCourses.length} courses and elective options
            </small>
          </div>

          {/* WEEKLY TIMETABLE EDITOR */}
          <div className="academic-table-wrapper">
            <table className="academic-timetable-table">
              <thead>
                <tr>
                  <th>Day</th>
                  <th>Study Session 1</th>
                  <th>Study Session 2</th>
                </tr>
              </thead>

              <tbody>
                {days.map((day, dayIndex) => (
                  <tr key={day}>
                    <td className="academic-day-name">
                      {day}
                    </td>

                    {[0, 1].map((sessionIndex) => (
                      <td key={sessionIndex}>
                        <select
                          aria-label={`${day} study session ${sessionIndex + 1}`}
                          value={timetable[dayIndex][sessionIndex]}
                          onChange={(event) =>
                            updateTimetable(
                              dayIndex,
                              sessionIndex,
                              event.target.value
                            )
                          }
                        >
                          <option value="">
                            Select a course
                          </option>

                          {semesterCourses.map((course) => (
                            <option
                              key={course.code}
                              value={`${course.code} — ${course.title}`}
                            >
                              {course.code} — {course.title}
                              {course.type === "Elective"
                                ? " (Elective)"
                                : ""}
                            </option>
                          ))}
                        </select>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ACTION BUTTONS */}
          <div className="academic-timetable-actions">
            <button
              type="button"
              className="academic-generate-button"
              onClick={generateTimetable}
            >
              Generate Timetable
            </button>

            <button
              type="button"
              className="academic-print-button"
              onClick={printTimetable}
              disabled={!generated}
            >
              Print / Save as PDF
            </button>
          </div>
        </div>
      </section>

      {/* GENERATED TIMETABLE PREVIEW */}
      {generated && (
        <section className="academic-generated-preview">

          <div className="academic-section-heading">
            <div>
              <span className="academics-eyebrow">
                GENERATED TIMETABLE
              </span>

              <h2>My Weekly Study Schedule</h2>

              <p>
                {selectedYear} · {selectedSemester}
              </p>
            </div>

            <button
              type="button"
              className="academic-print-button"
              onClick={printTimetable}
            >
              Print / Save as PDF
            </button>
          </div>

          {/* PRINT AREA */}
          <div className="academic-print-area">

            <div className="academic-print-brand">
              <img
                src="/logos/h2mlogo_b.jpeg"
                alt="H2M Logo"
              />

              <h2>H2M LIFEOS</h2>

              <h3>WEEKLY STUDY TIMETABLE</h3>

              <p>
                Bachelor of Science in Computer Science · 2027
              </p>

              <div className="academic-print-semester">
                {selectedYear} · {selectedSemester}
              </div>
            </div>

            <table className="academic-print-table">
              <thead>
                <tr>
                  <th>DAY</th>
                  <th>STUDY SESSION 1</th>
                  <th>STUDY SESSION 2</th>
                </tr>
              </thead>

              <tbody>
                {days.map((day, dayIndex) => (
                  <tr key={day}>
                    <td>
                      <strong>{day.toUpperCase()}</strong>
                    </td>

                    {timetable[dayIndex].map((course, sessionIndex) => (
                      <td key={sessionIndex}>
                        {course || "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="academic-print-motto">
              Rooted in God. Disciplined in Growth. Established for Impact.
            </p>

          </div>
        </section>
      )}

    </div>
  );
}

export default Academics;
