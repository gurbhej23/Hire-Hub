import CircleLoader from "../Loader/CircleLoader";

const MessagesLoader = () => (
  <div className="messages-loader-overlay" aria-live="polite" aria-busy="true">
    <CircleLoader label="Loading messages..." />
  </div>
);

export default MessagesLoader;
