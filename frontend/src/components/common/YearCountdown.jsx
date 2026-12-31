
import { useEffect, useState } from "react";
import "./YearCountdown.css";

function getTimeRemaining() {
  const targetDate = new Date("2027-01-01T00:00:00+03:00");
  const now = Date.now();
  const difference = Math.max(0, targetDate.getTime() - now);

  return {
    days: Math.floor(difference / 86400000),
    hours: Math.floor((difference / 3600000) % 24),
    minutes: Math.floor((difference / 60000) % 60),
    seconds: Math.floor((difference / 1000) % 60),
    completed: now >= targetDate.getTime(),
  };
}

function YearCountdown() {
  const [time, setTime] = useState(getTimeRemaining);

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(getTimeRemaining());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="year-countdown">
      <div className="year-countdown-bubble">
        <span className="year-countdown-label">YEAR</span>
        <strong>2027</strong>
        <span className="year-countdown-dot"></span>
      </div>

      <div className="year-countdown-details">
        <span className="year-countdown-heading">
          {time.completed ? "WELCOME TO 2027" : "COUNTDOWN TO 2027"}
        </span>

        {time.completed ? (
          <strong className="year-countdown-arrived">
            The year has begun!
          </strong>
        ) : (
          <div className="year-countdown-timer">
            <div>
              <strong>{String(time.days).padStart(2, "0")}</strong>
              <span>Days</span>
            </div>
            <div>
              <strong>{String(time.hours).padStart(2, "0")}</strong>
              <span>Hours</span>
            </div>
            <div>
              <strong>{String(time.minutes).padStart(2, "0")}</strong>
              <span>Minutes</span>
            </div>
            <div>
              <strong>{String(time.seconds).padStart(2, "0")}</strong>
              <span>Seconds</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default YearCountdown;
