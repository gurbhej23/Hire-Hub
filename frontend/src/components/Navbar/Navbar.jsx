import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../../services/api";
import "./navbar.css";
import {
  House, BriefcaseBusiness, MessageSquareMore, Bell, Menu
} from "lucide-react";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [people, setPeople] = useState([]);
  const [peopleError, setPeopleError] = useState("");
  const [isPeopleLoading, setIsPeopleLoading] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPeopleOpen, setIsPeopleOpen] = useState(false);
  const peoplePanelRef = useRef(null);

  const nextPage = () => {
    navigate("/dashboard");
  };

  const openMessages = () => {
    navigate("/messages");
  };

  const isHomeActive =
    !isPeopleOpen &&
    (location.pathname === "/dashboard" || location.pathname === "/");
  const isMessagesActive =
    !isPeopleOpen && location.pathname.startsWith("/messages");
  const isAlertsActive =
    !isPeopleOpen && location.pathname.startsWith("/notifications");

  const fetchConversations = async () => {
    try {
      const res = await API.get("/messages");
      setConversations(res.data || []);
    } catch (error) {
      if (error.response?.status !== 401) console.error(error);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await API.get("/notifications");
      setUnreadCount(res.data.unreadCount || 0);
    } catch (error) {
      if (error.response?.status !== 401) console.error(error);
    }
  };

  const fetchUnreadMessages = async () => {
    try {
      const res = await API.get("/messages/unread-count");
      setUnreadMessageCount(res.data.unreadCount || 0);
    } catch (error) {
      if (error.response?.status !== 401) console.error(error);
    }
  };

  const fetchPeople = async () => {
    try {
      setIsPeopleLoading(true);
      setPeopleError("");
      const res = await fetch("https://dummyjson.com/users?limit=6");

      if (!res.ok) {
        throw new Error("Unable to load people");
      }

      const data = await res.json();
      setPeople(data.users || []);
    } catch (error) {
      console.log(error);
      setPeopleError("Unable to load people right now");
    } finally {
      setIsPeopleLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) return undefined;

    let isBusy = false;
    const refreshNavbarData = async () => {
      if (isBusy || document.visibilityState === "hidden") return;

      isBusy = true;
      try {
        await Promise.all([
          fetchNotifications(),
          fetchConversations(),
          fetchUnreadMessages(),
        ]);
      } finally {
        isBusy = false;
      }
    };

    refreshNavbarData();
    const intervalId = setInterval(() => {
      refreshNavbarData();
    }, 30000);

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refreshNavbarData();
      }
    };

    const onRealtimeNotification = () => {
      fetchNotifications();
    };

    const onRealtimeMessage = () => {
      fetchUnreadMessages();
      fetchConversations();
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("hirehub:notification-new", onRealtimeNotification);
    window.addEventListener("hirehub:message-new", onRealtimeMessage);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener(
        "hirehub:notification-new",
        onRealtimeNotification
      );
      window.removeEventListener("hirehub:message-new", onRealtimeMessage);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (peoplePanelRef.current && !peoplePanelRef.current.contains(event.target)) {
        setIsPeopleOpen(false);
      }

    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
  };

  const handlePeopleToggle = async () => {
    const nextOpen = !isPeopleOpen;
    setIsPeopleOpen(nextOpen);

    if (nextOpen && people.length === 0 && !isPeopleLoading) {
      await fetchPeople();
    }
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <div className="Navbar-List">
      <button
        type="button"
        className="menu"
        onClick={toggleMenu}
        aria-expanded={isMenuOpen}
        aria-controls="menu"
      >
        <Menu />
      </button>
      <ul id="menu" className={isMenuOpen ? "is-open" : ""}>
        <li>
          <button
            type="button"
            className={`navbar-pill-item ${isHomeActive ? "is-active" : ""}`}
            onClick={() => { nextPage(); closeMenu(); }}
          >
            <House size={18} />
            <span>Home</span>
          </button>
        </li>
        <li className="notification-item" ref={peoplePanelRef}>
          <button
            type="button"
            className={`navbar-pill-item ${isPeopleOpen ? "is-active" : ""}`}
            onClick={handlePeopleToggle}
            aria-label="Open jobs and people"
            title="Jobs"
          >
            <BriefcaseBusiness size={18} />
            <span>Jobs</span>
          </button>
          {isPeopleOpen ? (
            <div className="notification-panel people-panel">
              <div className="notification-header">
                <span>People</span>
              </div>
              <div className="notification-list">
                {isPeopleLoading ? (
                  <div className="notification-empty">Loading people...</div>
                ) : peopleError ? (
                  <div className="notification-empty">{peopleError}</div>
                ) : people.length ? (
                  people.map((person) => (
                    <button
                      type="button"
                      key={person.id}
                      className="notification-card people-card"
                      onClick={() => {
                        setIsPeopleOpen(false);
                        closeMenu();
                      }}
                    >
                      <img
                        src={person.image}
                        alt={`${person.firstName} ${person.lastName}`}
                        className="people-avatar"
                      />
                      <div className="people-copy">
                        <div className="notification-title">
                          {person.firstName} {person.lastName}
                        </div>
                        <div className="notification-message">
                          {person.company?.title || person.company?.department || "Professional"}
                        </div>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="notification-empty">No people found</div>
                )}
              </div>
            </div>
          ) : null}
        </li>
        <li className="notification-item">
          <button
            type="button"
            className={`navbar-pill-item ${isMessagesActive ? "is-active" : ""}`}
            onClick={() => {
              openMessages();
              closeMenu();
              setIsPeopleOpen(false);
            }}
          >
            <MessageSquareMore size={18} />
            <span>Messages</span>
            {unreadMessageCount > 0 ? (
              <span className="notification-badge">
                {unreadMessageCount > 99 ? "99+" : unreadMessageCount}
              </span>
            ) : null}
          </button>
        </li>
        <li className="notification-item">
          <button
            type="button"
            className={`navbar-pill-item ${isAlertsActive ? "is-active" : ""}`}
            onClick={() => {
              navigate("/notifications");
              closeMenu();
            }}
          >
            <Bell size={18} />
            <span>Alerts</span>
            {unreadCount > 0 ? (
              <span className="notification-badge">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            ) : null}
          </button>
        </li>
      </ul>
    </div>
  );
};

export default Navbar;
