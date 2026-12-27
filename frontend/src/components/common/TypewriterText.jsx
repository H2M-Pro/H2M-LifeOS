
import { useEffect, useState } from "react";

function TypewriterText({ text, speed = 120, pause = 1800 }) {
  const [displayText, setDisplayText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let timeout;

    if (!deleting && displayText.length < text.length) {
      timeout = setTimeout(() => {
        setDisplayText(text.slice(0, displayText.length + 1));
      }, speed);
    } else if (!deleting && displayText.length === text.length) {
      timeout = setTimeout(() => {
        setDeleting(true);
      }, pause);
    } else if (deleting && displayText.length > 0) {
      timeout = setTimeout(() => {
        setDisplayText(text.slice(0, displayText.length - 1));
      }, speed / 2);
    } else {
      setDeleting(false);
    }

    return () => clearTimeout(timeout);
  }, [displayText, deleting, text, speed, pause]);

  return (
    <span className="typewriter-text">
      {displayText}
      <span className="typewriter-cursor">|</span>
    </span>
  );
}

export default TypewriterText;
