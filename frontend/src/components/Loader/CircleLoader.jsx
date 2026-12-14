import "./circleLoader.css";

const CircleLoader = ({
  label = "Loading...",
  fullScreen = false,
  size = "md",
}) => (
  <div
    className={`hh-loader-wrap ${fullScreen ? "hh-loader-wrap--fullscreen" : ""}`}
    role="status"
    aria-live="polite"
  >
    <div className="hh-loader-card">
      <div className={`hh-circle-spinner hh-circle-spinner--${size}`}>
        <span className="hh-circle-ring hh-circle-ring--outer" />
        <span className="hh-circle-ring hh-circle-ring--inner" />
        <span className="hh-circle-core" />
      </div>
      {label ? <span className="hh-loader-label">{label}</span> : null}
    </div>
  </div>
);

export default CircleLoader;
