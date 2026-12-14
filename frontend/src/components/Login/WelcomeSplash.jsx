import { useEffect, useState } from "react";
import { Briefcase } from "lucide-react";
import "./welcomeSplash.css";

const SPLASH_DURATION_MS = 4500;

const WelcomeSplash = () => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
    }, SPLASH_DURATION_MS);

    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="welcome-splash-overlay" aria-hidden="true">
      <div className="welcome-splash-content">
        {/* <div className="welcome-splash-emblem">
          <Briefcase size={28} />
        </div> */}
        <p className="welcome-splash-eyebrow">Welcome to</p>
        <h1 className="welcome-splash-title">HireHub</h1>
        <div className="welcome-splash-loader">
          <span className="welcome-splash-loader-bar" />
        </div>
      </div>
    </div>
  );
};

export default WelcomeSplash;
