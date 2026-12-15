import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../services/api";
import "../Dashboard/dashboard.css";
import AppTopbar from "../Navbar/AppTopbar";
import NotificationListItem from "./NotificationListItem";
import NotificationsHeader from "./NotificationsHeader";
import CircleLoader from "../Loader/CircleLoader";
import { useToast } from "../Toast/ToastContext";
import { useModalScrollLock } from "../../utils/useModalScrollLock";
import { logoutUser } from "../../utils/session";
import { getCurrentUserId, getRelativePostTime, renderAvatar } from "../../utils/userHelpers";
import "./notifications.css";

const groupNotificationsByDate = (items = []) => {
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  const startOfYesterday = startOfToday - 86400000;
  const startOfWeek = startOfToday - 6 * 86400000;

  const groups = {
    Today: [],
    Yesterday: [],
    "Earlier this week": [],
    Earlier: [],
  };

  items.forEach((item) => {
    const time = new Date(item.createdAt).getTime();
    if (Number.isNaN(time) || time >= startOfToday) {
      groups.Today.push(item);
    } else if (time >= startOfYesterday) {
      groups.Yesterday.push(item);
    } else if (time >= startOfWeek) {
      groups["Earlier this week"].push(item);
    } else {
      groups.Earlier.push(item);
    }
  });

  return Object.entries(groups).filter(([, list]) => list.length > 0);
};

const getNotificationTargetLink = (notification) => {
  const directLink = notification?.link || "";

  if (directLink.includes("post=")) {
    return directLink;
  }

  if (
    notification?.entityId &&
    ["post_like", "post_comment", "post_repost"].includes(notification.type)
  ) {
    return `/dashboard?post=${notification.entityId}`;
  }

  return directLink || "/dashboard";
};

const Notifications = () => {
  const navigate = useNavigate();
  const currentUserId = getCurrentUserId();
  const [currentUser, setCurrentUser] = useState(null);
  const [following, setFollowing] = useState([]);
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [activeMenuId, setActiveMenuId] = useState("");
  const [confirmDeleteAllOpen, setConfirmDeleteAllOpen] = useState(false);
  useModalScrollLock(confirmDeleteAllOpen);
  const { showToast } = useToast();
  const menuRef = useRef(null);

  const fetchCurrentUser = async () => {
    if (!currentUserId) return;

    try {
      const res = await API.get(`/users/${currentUserId}`);
      setCurrentUser(res.data || null);
      setFollowing(res.data?.following || []);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchNotifications = async () => {
    try {
      setIsLoading(true);
      const res = await API.get("/notifications");
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
    fetchNotifications();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setActiveMenuId("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = async (value) => {
    setSearch(value);

    if (!value.trim()) {
      setUsers([]);
      return;
    }

    try {
      setIsSearching(true);
      const userRes = await API.get(`/users/search?search=${value}`);
      setUsers(userRes.data || []);
    } catch (error) {
      console.log(error);
    } finally {
      setIsSearching(false);
    }
  };

  const toggleFollow = async (userId) => {
    try {
      const res = await API.patch(`/users/${userId}/follow`, {});
      setFollowing(res.data.following || []);
    } catch (error) {
      console.log(error);
    }
  };

  const handleLogout = () => {
    logoutUser(navigate);
  };

  const handleOpenNotification = async (notification) => {
    try {
      if (!notification.read) {
        await API.patch(`/notifications/${notification._id}/read`);
        setNotifications((prev) =>
          prev.map((item) =>
            item._id === notification._id ? { ...item, read: true } : item
          )
        );
        setUnreadCount((prev) => Math.max(prev - 1, 0));
      }

      navigate(getNotificationTargetLink(notification));
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteNotification = async (notificationId) => {
    try {
      await API.delete(`/notifications/${notificationId}`);
      setNotifications((prev) => prev.filter((item) => item._id !== notificationId));
      setUnreadCount((prev) => {
        const notification = notifications.find((item) => item._id === notificationId);
        return notification?.read ? prev : Math.max(prev - 1, 0);
      });
      setActiveMenuId("");
      setToast("Notification deleted");
    } catch (error) {
      setToast(error.response?.data?.message || "Unable to delete notification");
    }
  };
 
  const handleDeleteAllNotifications = async () => {
    try {
      await API.delete("/notifications");
      setNotifications([]);
      setUnreadCount(0);
      setConfirmDeleteAllOpen(false);
      showToast("All notifications deleted", "success");
    } catch (error) {
      showToast(error.response?.data?.message || "Unable to delete notifications", "error");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await API.patch("/notifications/read-all");
      setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
      setUnreadCount(0);
      showToast("All notifications marked as read", "success");
    } catch (error) {
      showToast(error.response?.data?.message || "Unable to update notifications", "error");
    }
  };

  const groupedNotifications = useMemo(
    () => groupNotificationsByDate(notifications),
    [notifications]
  );

  return (
    <div className="dashboard-page notifications-page">
      <AppTopbar
        onBrandClick={() => navigate("/dashboard")}
        search={search}
        onSearchChange={handleSearch}
        users={users}
        isSearching={isSearching}
        currentUserId={currentUserId}
        currentUser={currentUser}
        followingIds={following}
        onToggleFollow={toggleFollow}
        onUserSelect={(userId) => navigate(`/profile/${userId}`)}
        onLogout={handleLogout}
      />
      <div className="notifications-shell">
        <NotificationsHeader
          unreadCount={unreadCount}
          hasNotifications={notifications.length > 0}
          onMarkAllRead={handleMarkAllRead}
          onDeleteAll={() => setConfirmDeleteAllOpen(true)}
        />

        <div className="notifications-list">
          {isLoading ? (
            <CircleLoader label="Loading notifications..." />
          ) : groupedNotifications.length ? (
            groupedNotifications.map(([groupLabel, groupItems]) => (
              <section key={groupLabel} className="notifications-group">
                <h2 className="notifications-group-title">{groupLabel}</h2>
                <div className="notifications-group-items">
                  {groupItems.map((notification) => (
                    <NotificationListItem
                      key={notification._id}
                      notification={notification}
                      now={now}
                      activeMenuId={activeMenuId}
                      menuRef={menuRef}
                      renderAvatar={renderAvatar}
                      getRelativePostTime={getRelativePostTime}
                      onOpenNotification={handleOpenNotification}
                      onToggleMenu={(notificationId) =>
                        setActiveMenuId((prev) =>
                          prev === notificationId ? "" : notificationId
                        )
                      }
                      onDeleteNotification={handleDeleteNotification}
                      onViewProfile={(userId) => navigate(`/profile/${userId}`)}
                    />
                  ))}
                </div>
              </section>
            ))
          ) : (
            <div className="notifications-empty">No notifications yet</div>
          )}
        </div>
      </div>

      {confirmDeleteAllOpen ? (
        <div className="notifications-confirm-backdrop">
          <div
            className="notifications-confirm-card"
            role="dialog"
            aria-modal="true"
            aria-label="Delete all notifications"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Delete all notifications?</h2>
            <p>
              This will permanently remove all {notifications.length}{" "}
              notification{notifications.length === 1 ? "" : "s"}. This action
              cannot be undone.
            </p>
            <div className="notifications-confirm-actions">
              <button
                type="button"
                className="notifications-confirm-cancel"
                onClick={() => setConfirmDeleteAllOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="notifications-confirm-delete"
                onClick={handleDeleteAllNotifications}
              >
                Delete all
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default Notifications;
