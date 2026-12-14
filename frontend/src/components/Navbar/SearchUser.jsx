import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MessageSquareMore, Search } from "lucide-react";
import API from "../../services/api";
import "../Dashboard/dashboard.css";
import AppTopbar from "./AppTopbar";
import CircleLoader from "../Loader/CircleLoader";
import { logoutUser } from "../../utils/session";
import { getCurrentUserId, renderAvatar } from "../../utils/userHelpers";
import "./searchUser.css";

const SearchUsers = () => {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const currentUserId = getCurrentUserId();

  const fetchPeople = useCallback(async (queryText = "") => {
    const trimmed = queryText.trim();
    try {
      setIsLoading(true);
      const res = trimmed
        ? await API.get(`/users/search?search=${encodeURIComponent(trimmed)}`)
        : await API.get("/users/suggestions");
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.log(error);
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchPeople(search);
    }, 250);

    return () => clearTimeout(timeoutId);
  }, [search, fetchPeople]);

  return (
    <div className="dashboard-page search-users-page">
      <AppTopbar
        onBrandClick={() => navigate("/dashboard")}
        search={search}
        onSearchChange={setSearch}
        users={users}
        isSearching={isLoading}
        currentUserId={currentUserId}
        onUserSelect={(userId) => navigate(`/profile/${userId}`)}
        onLogout={() => logoutUser(navigate)}
      />

      <div className="search-users-shell">
        <div className="search-users-header">
          <h1>Find People</h1>
          <p>Search HireHub members to connect or start a conversation.</p>
        </div>

        <form
          className="search-users-bar"
          onSubmit={(e) => {
            e.preventDefault();
            fetchPeople(search);
          }}
        >
          <div className="search-users-input-wrap">
            <Search size={17} className="search-users-input-icon" />
            <input
              type="text"
              placeholder="Search by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search by name"
            />
          </div>
          <button type="submit" className="search-users-submit-btn">
            Search
          </button>
        </form>

        <div className="search-users-list">
          {isLoading ? (
            <CircleLoader label="Finding people..." />
          ) : users.length ? (
            users.map((user) => (
              <div key={user._id} className="search-user-card">
                <button
                  type="button"
                  className="search-user-main"
                  onClick={() => navigate(`/profile/${user._id}`)}
                >
                  {renderAvatar(
                    user.name || "User",
                    user.profileImage,
                    "search-user-avatar"
                  )}
                  <div className="search-user-copy">
                    <h4>{user.name}</h4>
                    <p>
                      {user.role || "HireHub member"}
                      {user.location ? ` · ${user.location}` : ""}
                    </p>
                  </div>
                </button>

                <div className="search-user-actions">
                  <button
                    type="button"
                    className="search-user-msg-btn"
                    onClick={() => navigate(`/messages/${user._id}`)}
                  >
                    <MessageSquareMore size={16} />
                    <span>Message</span>
                  </button>
                  <button
                    type="button"
                    className="search-user-profile-btn"
                    onClick={() => navigate(`/profile/${user._id}`)}
                  >
                    View profile
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="search-users-empty">
              {search.trim()
                ? "No matching users found."
                : "No users available right now."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchUsers;
