import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Login from "./components/Login/Login";
import WelcomeSplash from "./components/Login/WelcomeSplash";
import Register from "./components/Register/Register";
import ForgotPassword from "./components/Password reset/forgotPass";
import ResetPassword from "./components/Password reset/resetPass";
import Dashboard from "./components/Dashboard/Dashboard";
import Profile from "./components/Profile/Profile";
import SearchUsers from "./components/Navbar/SearchUser";
import Messages from "./components/Message/Messages";
import Notifications from "./components/Notification/Notifications";
import { ToastProvider, useToast } from "./components/Toast/ToastContext";
import { connectSocket, disconnectSocket, getSocket } from "./services/socket";
import { getCurrentUserId } from "./utils/userHelpers";
import { useNavigate } from "react-router-dom";

const AuthExpiryHandler = ({ setUser }) => {
  const navigate = useNavigate();

  useEffect(() => {
    const handleAuthExpired = () => {
      localStorage.removeItem("token");
      disconnectSocket();
      setUser(null);
      navigate("/login", { replace: true });
    };

    window.addEventListener("hirehub:auth-expired", handleAuthExpired);
    return () => {
      window.removeEventListener("hirehub:auth-expired", handleAuthExpired);
    };
  }, [navigate, setUser]);

  return null;
};

const RealtimeNotificationListener = ({ isAuthenticated }) => {
  const { showToast } = useToast();

  useEffect(() => {
    if (!isAuthenticated) return undefined;

    const socket = connectSocket() || getSocket();
    if (!socket) return undefined;

    const currentUserId = getCurrentUserId();

    const handleNewNotification = (notification) => {
      if (!notification) return;
      showToast(notification.message || "You have a new notification", "info");
      window.dispatchEvent(new CustomEvent("hirehub:notification-new"));
    };

    const handleNewMessage = (message) => {
      if (!message) return;
      const senderId =
        message.sender?._id?.toString?.() || message.sender?.toString?.() || "";
      if (senderId && senderId === currentUserId) return;

      const senderName = message.sender?.name || "Someone";
      const snippet = (message.text || "").trim();
      const preview =
        snippet.length > 60 ? `${snippet.slice(0, 60)}...` : snippet;

      const isViewingSenderChat =
        window.location.pathname === `/messages/${senderId}`;

      if (!isViewingSenderChat) {
        showToast(
          preview
            ? `Message from ${senderName}: ${preview}`
            : `New message from ${senderName}`,
          "info"
        );
      }
      window.dispatchEvent(new CustomEvent("hirehub:message-new"));
    };

    socket.on("notification:new", handleNewNotification);
    socket.on("message:new", handleNewMessage);

    return () => {
      socket.off("notification:new", handleNewNotification);
      socket.off("message:new", handleNewMessage);
    };
  }, [isAuthenticated, showToast]);

  return null;
};

function App() {
  const [, setUser] = useState(() =>
    localStorage.getItem("token") ? { isAuthenticated: true } : null
  );
  const isAuthenticated = Boolean(localStorage.getItem("token"));

  useEffect(() => {
    if (localStorage.getItem("token")) {
      connectSocket();
    }

    return () => {
      disconnectSocket();
    };
  }, []);

  return (
    <ToastProvider>
      <WelcomeSplash />
      <Router>
        <AuthExpiryHandler setUser={setUser} />
        <RealtimeNotificationListener isAuthenticated={isAuthenticated} />
        <Routes>
          <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" />
            :
            <Navigate to="/login" />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/dashboard" element={isAuthenticated ? <Dashboard />
            :
            <Login setUser={setUser} />} />
          <Route path="/search-users" element={<SearchUsers />} />
          <Route path="/profile/:id" element={<Profile />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/messages/:userId" element={<Messages />} />
          <Route path="/notifications" element={isAuthenticated ? <Notifications />
            :
            <Login setUser={setUser} />} />
        </Routes>
      </Router>
    </ToastProvider>
  );
}

export default App;
