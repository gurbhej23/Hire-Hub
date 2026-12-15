import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Bookmark, Eye, X } from "lucide-react";
import API from "../../services/api";
import { useModalScrollLock } from "../../utils/useModalScrollLock";
import AddJob from "../Add";
import AppTopbar from "../Navbar/AppTopbar";
import DashboardProfileCard from "./DashboardProfileCard";
import DashboardPostCard from "./DashboardPostCard";
import DashboardSuggestedPeople from "./DashboardSuggestedPeople";
import CircleLoader from "../Loader/CircleLoader";
import "./dashboardTheme.css";
import {
  getCurrentUserId,
  getRelativePostTime,
  renderAvatar,
} from "../../utils/userHelpers";
import { logoutUser } from "../../utils/session";

const isFakeJobId = () => false;

const normalizeJobForList = (job, currentUser) => {
  if (!job) return job;

  if (job.postedBy && typeof job.postedBy === "object" && job.postedBy._id) {
    return job;
  }

  if (!currentUser?._id) {
    return job;
  }

  const postedById =
    typeof job.postedBy === "string" ? job.postedBy : currentUser._id;

  return {
    ...job,
    postedBy: {
      _id: postedById,
      name: currentUser.name || "You",
      email: currentUser.email || "",
      profileImage: currentUser.profileImage || "",
    },
  };
};

const Dashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editJob, setEditJob] = useState(null);
  const [users, setUsers] = useState([]);
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [following, setFollowing] = useState([]);
  const [now, setNow] = useState(Date.now());
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const currentUserId = getCurrentUserId();
  const hiddenStorageKey = `hirehub_hidden_posts_${currentUserId || "guest"}`;
  const savedStorageKey = `hirehub_saved_posts_${currentUserId || "guest"}`;
  const [hiddenPostIds, setHiddenPostIds] = useState(() => {
    try {
      const raw = localStorage.getItem(
        `hirehub_hidden_posts_${getCurrentUserId() || "guest"}`
      );
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [savedPostIds, setSavedPostIds] = useState(() => {
    try {
      const raw = localStorage.getItem(
        `hirehub_saved_posts_${getCurrentUserId() || "guest"}`
      );
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [notInterestedNoticeIds, setNotInterestedNoticeIds] = useState([]);
  const [isHiddenModalOpen, setIsHiddenModalOpen] = useState(false);
  const [isSavedModalOpen, setIsSavedModalOpen] = useState(false);
  useModalScrollLock(isHiddenModalOpen || isSavedModalOpen);
  const currentUserName = currentUser?.name || "User";
  const currentUserJobAbout =
    currentUser?.jobs?.find((job) => job.description?.trim())?.description || "";
  const currentUserDescription =
    currentUser?.bio ||
    currentUserJobAbout ||
    currentUser?.role ||
    "View your profile and manage your hiring activity.";
  const followerCount = currentUser?.followerCount || 0;
  const followingCount = currentUser?.followingCount || 0;

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const fetchJobs = async () => {
    try {
      const res = await API.get("/jobs");
      setJobs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setJobs([]);
      showToast(
        err.response?.data?.message || err.message || "Unable to load posts",
        "error"
      );
    }
  };

  const fetchCurrentUser = async () => {
    if (!currentUserId) return;

    try {
      const res = await API.get(`/users/${currentUserId}?includeJobs=false`);
      setCurrentUser(res.data);
      setFollowing(res.data.following || []);
    } catch (err) {
      if (err.response?.status !== 401) console.error(err);
    }
  };

  const fetchSuggestedUsers = async () => {
    try {
      const res = await API.get("/users/search?search=");
      const nextUsers = (res.data || [])
        .filter((person) => person._id !== currentUserId)
        .slice(0, 6);
      setSuggestedUsers(nextUsers);
    } catch (err) {
      if (err.response?.status !== 401) console.error(err);
    }
  };

  useEffect(() => {
    const loadDashboard = async () => {
      setIsLoading(true);
      await Promise.all([fetchJobs(), fetchCurrentUser(), fetchSuggestedUsers()]);
      setIsLoading(false);
    };

    loadDashboard();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;

    const timer = setTimeout(() => {
      setToast(null);
    }, 2400);

    return () => clearTimeout(timer);
  }, [toast]);

  const handleDelete = async (id) => {
    if (isFakeJobId(id)) {
      setJobs((prevJobs) => prevJobs.filter((job) => job._id !== id));
      showToast("Demo post removed");
      return;
    }

    try {
      await API.delete(`/jobs/${id}`);
      await fetchJobs();
      fetchCurrentUser();
      showToast("Post deleted");
    } catch (err) {
      console.log(err);
      showToast(err.response?.data?.message || "Delete failed", "error");
    }
  };

  const handleLogout = () => {
    logoutUser(navigate);
  };

  const handleJobAdded = (newJob) => {
    const normalizedJob = normalizeJobForList(newJob, currentUser);
    setJobs((prevJobs) => [normalizedJob, ...prevJobs]);
    fetchCurrentUser();
    showToast("Post added");
  };

  const handleCreateJob = async (form) => {
    const res = await API.post("/jobs", form);
    const createdPost =
      res.data &&
      (!Array.isArray(res.data.mediaGallery) ||
        res.data.mediaGallery.length === 0) &&
      Array.isArray(form.mediaGallery) &&
      form.mediaGallery.length > 0
        ? { ...res.data, mediaGallery: form.mediaGallery }
        : res.data;
    handleJobAdded(createdPost);
  };

  const handleUpdate = async (updatedData) => {
    if (isFakeJobId(editJob?._id)) {
      setJobs((prevJobs) =>
        prevJobs.map((job) =>
          job._id === editJob._id
            ? {
              ...job,
              ...updatedData,
              updatedAt: new Date().toISOString(),
            }
            : job
        )
      );
      setEditJob(null);
      showToast("Demo post updated");
      return;
    }

    const res = await API.put(`/jobs/${editJob._id}`, updatedData);
    const normalizedJob = normalizeJobForList(res.data, currentUser);

    setJobs((prevJobs) =>
      prevJobs.map((job) => (job._id === editJob._id ? normalizedJob : job))
    );
    setEditJob(null);
    fetchCurrentUser();
    showToast("Post updated");
  };

  const handleOpenProfile = (userId) => {
    if (userId) {
      if (userId.toString().startsWith("fake-user-")) {
        showToast("Demo profile is not available yet", "error");
        return;
      }

      navigate(`/profile/${userId}`);
    }
  };

  const handleLike = async (jobId) => {
    if (isFakeJobId(jobId)) {
      setJobs((prevJobs) =>
        prevJobs.map((job) => {
          const target = job.repostOf?._id === jobId ? job.repostOf : job;

          if (target._id !== jobId) {
            return job;
          }

          const nextLikes = (target.likes || []).includes(currentUserId)
            ? target.likes.filter((id) => id !== currentUserId)
            : [...(target.likes || []), currentUserId];

          if (job.repostOf?._id === jobId) {
            return {
              ...job,
              repostOf: {
                ...job.repostOf,
                likes: nextLikes,
              },
            };
          }

          return {
            ...job,
            likes: nextLikes,
          };
        })
      );
      return;
    }

    try {
      const res = await API.patch(`/jobs/${jobId}/like`);
      replaceJobInState(res.data);
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to update like", "error");
    }
  };

  const replaceJobInState = (updatedJob) => {
    const normalizedJob = normalizeJobForList(updatedJob, currentUser);
    const normalizedJobId = normalizedJob?._id?.toString();

    setJobs((prevJobs) =>
      prevJobs.map((job) => {
        if (job._id?.toString() === normalizedJobId) {
          return normalizedJob;
        }

        if (job.repostOf?._id?.toString() === normalizedJobId) {
          return {
            ...job,
            repostOf: normalizedJob,
          };
        }

        return job;
      })
    );
  };

  const handleComment = async (jobId, text) => {
    if (isFakeJobId(jobId)) {
      const newComment = {
        _id: `fake-comment-${Date.now()}`,
        text,
        createdAt: new Date().toISOString(),
        likes: [],
        replies: [],
        user: {
          _id: currentUserId,
          name: currentUser?.name || "You",
          profileImage: currentUser?.profileImage || "",
        },
      };

      setJobs((prevJobs) =>
        prevJobs.map((job) => {
          if (job._id === jobId) {
            return {
              ...job,
              comments: [...(job.comments || []), newComment],
            };
          }

          if (job.repostOf?._id === jobId) {
            return {
              ...job,
              repostOf: {
                ...job.repostOf,
                comments: [...(job.repostOf.comments || []), newComment],
              },
            };
          }

          return job;
        })
      );
      return;
    }

    try {
      const res = await API.patch(`/jobs/${jobId}/comment`, { text });
      replaceJobInState(res.data);
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to add comment", "error");
    }
  };

  const handleCommentEdit = async (jobId, commentId, text) => {
    if (isFakeJobId(jobId)) {
      setJobs((prevJobs) =>
        prevJobs.map((job) => {
          const updateComments = (comments = []) =>
            comments.map((comment) =>
              comment._id?.toString() === commentId
                ? { ...comment, text }
                : comment
            );

          if (job._id === jobId) {
            return { ...job, comments: updateComments(job.comments) };
          }

          if (job.repostOf?._id === jobId) {
            return {
              ...job,
              repostOf: {
                ...job.repostOf,
                comments: updateComments(job.repostOf.comments),
              },
            };
          }

          return job;
        })
      );
      showToast("Comment updated");
      return;
    }

    try {
      const res = await API.patch(`/jobs/${jobId}/comments/${commentId}`, { text });
      replaceJobInState(res.data);
      showToast("Comment updated");
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to edit comment", "error");
    }
  };

  const handleCommentDelete = async (jobId, commentId) => {
    if (isFakeJobId(jobId)) {
      setJobs((prevJobs) =>
        prevJobs.map((job) => {
          const updateComments = (comments = []) =>
            comments.filter((comment) => comment._id?.toString() !== commentId);

          if (job._id === jobId) {
            return { ...job, comments: updateComments(job.comments) };
          }

          if (job.repostOf?._id === jobId) {
            return {
              ...job,
              repostOf: {
                ...job.repostOf,
                comments: updateComments(job.repostOf.comments),
              },
            };
          }

          return job;
        })
      );
      showToast("Comment deleted");
      return;
    }

    try {
      const res = await API.delete(`/jobs/${jobId}/comments/${commentId}`);
      replaceJobInState(res.data);
      showToast("Comment deleted");
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to delete comment", "error");
    }
  };

  const handleCommentLike = async (jobId, commentId) => {
    if (isFakeJobId(jobId)) {
      setJobs((prevJobs) =>
        prevJobs.map((job) => {
          const updateComments = (comments = []) =>
            comments.map((comment) => {
              if (comment._id?.toString() !== commentId) return comment;

              const nextLikes = (comment.likes || []).includes(currentUserId)
                ? comment.likes.filter((id) => id !== currentUserId)
                : [...(comment.likes || []), currentUserId];

              return {
                ...comment,
                likes: nextLikes,
              };
            });

          if (job._id === jobId) {
            return { ...job, comments: updateComments(job.comments) };
          }

          if (job.repostOf?._id === jobId) {
            return {
              ...job,
              repostOf: {
                ...job.repostOf,
                comments: updateComments(job.repostOf.comments),
              },
            };
          }

          return job;
        })
      );
      return;
    }

    try {
      const res = await API.patch(`/jobs/${jobId}/comments/${commentId}/like`);
      replaceJobInState(res.data);
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to like comment", "error");
    }
  };

  const handleCommentReply = async (jobId, commentId, text) => {
    if (isFakeJobId(jobId)) {
      const newReply = {
        _id: `fake-reply-${Date.now()}`,
        text,
        createdAt: new Date().toISOString(),
        likes: [],
        user: {
          _id: currentUserId,
          name: currentUser?.name || "You",
          profileImage: currentUser?.profileImage || "",
        },
      };

      setJobs((prevJobs) =>
        prevJobs.map((job) => {
          const updateComments = (comments = []) =>
            comments.map((comment) =>
              comment._id?.toString() === commentId
                ? {
                  ...comment,
                  replies: [...(comment.replies || []), newReply],
                }
                : comment
            );

          if (job._id === jobId) {
            return { ...job, comments: updateComments(job.comments) };
          }

          if (job.repostOf?._id === jobId) {
            return {
              ...job,
              repostOf: {
                ...job.repostOf,
                comments: updateComments(job.repostOf.comments),
              },
            };
          }

          return job;
        })
      );
      showToast("Reply added");
      return;
    }

    try {
      const res = await API.patch(`/jobs/${jobId}/comments/${commentId}/reply`, { text });
      replaceJobInState(res.data);
      showToast("Reply added");
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to reply", "error");
    }
  };

  const handleReplyEdit = async (jobId, commentId, replyId, text) => {
    if (isFakeJobId(jobId)) {
      setJobs((prevJobs) =>
        prevJobs.map((job) => {
          const updateComments = (comments = []) =>
            comments.map((comment) =>
              comment._id?.toString() === commentId
                ? {
                  ...comment,
                  replies: (comment.replies || []).map((reply) =>
                    reply._id?.toString() === replyId
                      ? { ...reply, text }
                      : reply
                  ),
                }
                : comment
            );

          if (job._id === jobId) {
            return { ...job, comments: updateComments(job.comments) };
          }

          if (job.repostOf?._id === jobId) {
            return {
              ...job,
              repostOf: {
                ...job.repostOf,
                comments: updateComments(job.repostOf.comments),
              },
            };
          }

          return job;
        })
      );
      showToast("Reply updated");
      return;
    }

    try {
      const res = await API.patch(
        `/jobs/${jobId}/comments/${commentId}/replies/${replyId}`,
        { text }
      );
      replaceJobInState(res.data);
      showToast("Reply updated");
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to edit reply", "error");
    }
  };

  const handleReplyDelete = async (jobId, commentId, replyId) => {
    if (isFakeJobId(jobId)) {
      setJobs((prevJobs) =>
        prevJobs.map((job) => {
          const updateComments = (comments = []) =>
            comments.map((comment) =>
              comment._id?.toString() === commentId
                ? {
                  ...comment,
                  replies: (comment.replies || []).filter(
                    (reply) => reply._id?.toString() !== replyId
                  ),
                }
                : comment
            );

          if (job._id === jobId) {
            return { ...job, comments: updateComments(job.comments) };
          }

          if (job.repostOf?._id === jobId) {
            return {
              ...job,
              repostOf: {
                ...job.repostOf,
                comments: updateComments(job.repostOf.comments),
              },
            };
          }

          return job;
        })
      );
      showToast("Reply deleted");
      return;
    }

    try {
      const res = await API.delete(
        `/jobs/${jobId}/comments/${commentId}/replies/${replyId}`
      );
      replaceJobInState(res.data);
      showToast("Reply deleted");
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to delete reply", "error");
    }
  };

  const handleReplyLike = async (jobId, commentId, replyId) => {
    if (isFakeJobId(jobId)) {
      setJobs((prevJobs) =>
        prevJobs.map((job) => {
          const updateComments = (comments = []) =>
            comments.map((comment) =>
              comment._id?.toString() === commentId
                ? {
                  ...comment,
                  replies: (comment.replies || []).map((reply) => {
                    if (reply._id?.toString() !== replyId) return reply;

                    const nextLikes = (reply.likes || []).includes(currentUserId)
                      ? reply.likes.filter((id) => id !== currentUserId)
                      : [...(reply.likes || []), currentUserId];

                    return {
                      ...reply,
                      likes: nextLikes,
                    };
                  }),
                }
                : comment
            );

          if (job._id === jobId) {
            return { ...job, comments: updateComments(job.comments) };
          }

          if (job.repostOf?._id === jobId) {
            return {
              ...job,
              repostOf: {
                ...job.repostOf,
                comments: updateComments(job.repostOf.comments),
              },
            };
          }

          return job;
        })
      );
      return;
    }

    try {
      const res = await API.patch(
        `/jobs/${jobId}/comments/${commentId}/replies/${replyId}/like`
      );
      replaceJobInState(res.data);
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to like reply", "error");
    }
  };

  const handleRepost = async (jobData) => {
    const sourceJobId = (jobData?.repostOf?._id || jobData?._id)?.toString();

    if (isFakeJobId(sourceJobId)) {
      setJobs((prevJobs) =>
        prevJobs.map((job) => {
          if (job._id?.toString() !== sourceJobId) {
            return job;
          }

          const nextReposts = (job.reposts || []).includes(currentUserId)
            ? job.reposts.filter((id) => id !== currentUserId)
            : [...(job.reposts || []), currentUserId];

          return {
            ...job,
            reposts: nextReposts,
          };
        })
      );
      return;
    }

    const clickedRepostCardId = jobData?.repostOf ? jobData?._id?.toString() : null;
    const currentReposts = jobData?.repostOf?.reposts || jobData?.reposts || [];
    const isRemovingRepost = currentReposts.some(
      (id) => id?.toString() === currentUserId
    );

    setJobs((prevJobs) =>
      prevJobs
        .map((job) => {
          if (job._id?.toString() === sourceJobId) {
            const nextReposts = isRemovingRepost
              ? (job.reposts || []).filter((id) => id?.toString() !== currentUserId)
              : [...(job.reposts || []), currentUserId];

            return {
              ...job,
              reposts: nextReposts,
            };
          }

          if (job.repostOf?._id?.toString() === sourceJobId) {
            if (job.postedBy?._id?.toString() === currentUserId && isRemovingRepost) {
              return null;
            }

            const nextReposts = isRemovingRepost
              ? (job.repostOf?.reposts || []).filter(
                (id) => id?.toString() !== currentUserId
              )
              : [...(job.repostOf?.reposts || []), currentUserId];

            return {
              ...job,
              repostOf: {
                ...job.repostOf,
                reposts: nextReposts,
              },
            };
          }

          return job;
        })
        .filter((job) => job && job._id?.toString() !== clickedRepostCardId)
    );

    try {
      await API.patch(`/jobs/${sourceJobId}/repost`);
      await fetchJobs();
    } catch (err) {
      await fetchJobs();
      showToast(err.response?.data?.message || "Unable to repost", "error");
    }
  };

  const handleShare = async (job) => {
    if (isFakeJobId(job._id)) {
      const shareText = `${job.title}\n${window.location.origin}/dashboard`;

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
        showToast("Demo post copied");
      }

      return;
    }

    try {
      const res = await API.patch(`/jobs/${job._id}/share`);
      replaceJobInState(res.data);

      const shareText = `${job.title}\n${window.location.origin}/dashboard`;
      if (navigator.share) {
        try {
          await navigator.share({
            title: "HireHub post",
            text: shareText,
          });
        } catch {
          // user may cancel native share; notification/share state is already updated
        }
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
        showToast("Post text copied");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Unable to share post", "error");
    }
  };

  const notificationParams = useMemo(
    () => new URLSearchParams(location.search),
    [location.search]
  );
  const targetPostId = notificationParams.get("post") || "";
  const targetCommentId = notificationParams.get("comment") || "";
  const targetReplyId = notificationParams.get("reply") || "";
  const isNotificationPostView = Boolean(targetPostId);
  const repostLookup = useMemo(() => {
    const lookup = new Map();

    jobs.forEach((job) => {
      const sourceId = job.repostOf?._id?.toString();
      const repostId = job._id?.toString();
      const repostOwnerId = job.postedBy?._id?.toString();

      if (!sourceId || !repostId || repostOwnerId !== currentUserId) {
        return;
      }

      lookup.set(sourceId, repostId);
    });

    return lookup;
  }, [jobs, currentUserId]);

  const filteredJobs = jobs.filter((job) => {
    const sourceJobId = (job.repostOf?._id || job._id)?.toString();
    const directJobId = job._id?.toString();
    const hasDirectTargetMatch = targetPostId
      ? jobs.some((entry) => entry._id?.toString() === targetPostId)
      : false;

    if (
      targetPostId &&
      (hasDirectTargetMatch ? directJobId !== targetPostId : sourceJobId !== targetPostId)
    ) {
      return false;
    }

    if (!job.postedBy?._id) {
      return false;
    }

    if (
      !isNotificationPostView &&
      hiddenPostIds.includes(job._id?.toString()) &&
      !notInterestedNoticeIds.includes(job._id?.toString())
    ) {
      return false;
    }

    const value = search.toLowerCase();

    return (
      (job.title || "").toLowerCase().includes(value) ||
      (job.company || "").toLowerCase().includes(value) ||
      (job.postedBy?.name || "").toLowerCase().includes(value)
    );
  });

  const handleSearch = async (value) => {
    setSearch(value);

    if (!value.trim()) {
      setUsers([]);
      setIsSearching(false);
      return;
    }

    try {
      setIsSearching(true);
      const userRes = await API.get(`/users/search?search=${value}`);
      setUsers(userRes.data);
    } catch (err) {
      console.log(err);
    } finally {
      setIsSearching(false);
    }
  };

  const toggleFollow = async (userId) => {
    try {
      const res = await API.patch(`/users/${userId}/follow`, {});
      setFollowing(res.data.following || []);
      const isNowFollowing = (res.data.following || []).includes(userId);
      showToast(isNowFollowing ? "User followed" : "User unfollowed");
      fetchSuggestedUsers();
    } catch (err) {
      showToast(err.response?.data?.message || "Follow failed", "error");
      console.error(err);
    }
  };

  const nextPage = () => {
    navigate("/dashboard");
  }

  const handleMessageUser = (userId) => {
    if (!userId) return;
    navigate(`/messages/${userId}`);
  };

  const handleHidePost = (postId) => {
    const idStr = postId?.toString();
    if (!idStr) return;

    setHiddenPostIds((prev) => {
      if (prev.includes(idStr)) return prev;
      const next = [...prev, idStr];
      try {
        localStorage.setItem(hiddenStorageKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
    setNotInterestedNoticeIds((prev) =>
      prev.includes(idStr) ? prev : [...prev, idStr]
    );
  };

  const handleUnhidePost = (postId) => {
    const idStr = postId?.toString();
    setHiddenPostIds((prev) => {
      const next = prev.filter((id) => id !== idStr);
      try {
        localStorage.setItem(hiddenStorageKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
    setNotInterestedNoticeIds((prev) => prev.filter((id) => id !== idStr));
    showToast("Post restored to feed");
  };

  const handleToggleSavePost = (postId) => {
    const idStr = postId?.toString();
    if (!idStr) return;

    setSavedPostIds((prev) => {
      const exists = prev.includes(idStr);
      const next = exists
        ? prev.filter((id) => id !== idStr)
        : [...prev, idStr];
      try {
        localStorage.setItem(savedStorageKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      showToast(exists ? "Removed from saved items" : "Saved to your items");
      return next;
    });
  };

  const handleReportPost = (postId, reportPayload) => {
    const idStr = postId?.toString();
    if (!idStr) return;

    try {
      const raw = localStorage.getItem("hirehub_reported_posts");
      const existing = raw ? JSON.parse(raw) : [];
      localStorage.setItem(
        "hirehub_reported_posts",
        JSON.stringify([
          ...existing,
          { postId: idStr, ...reportPayload, reportedAt: new Date().toISOString() },
        ])
      );
    } catch {
      // ignore storage errors
    }

    handleHidePost(idStr);
    showToast("Report submitted. Thank you for keeping HireHub safe.");
  };

  const hiddenPosts = useMemo(
    () =>
      jobs.filter((job) => hiddenPostIds.includes(job._id?.toString())),
    [jobs, hiddenPostIds]
  );

  const savedPosts = useMemo(
    () =>
      jobs.filter((job) => savedPostIds.includes(job._id?.toString())),
    [jobs, savedPostIds]
  );
  return (
    <>
      <div className="dashboard-page dashboard-home">
        {toast ? (
          <div className={`app-toast app-toast-${toast.type}`}>
            {toast.message}
          </div>
        ) : null}

        {/* Navbar */}
        <AppTopbar
          onBrandClick={nextPage}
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

        {/* Add job */}
        <div className="dashboard-main">
          <div
            className={`dashboard-container ${
              isNotificationPostView ? "is-single-post-view" : ""
            }`}
          >

            {!isNotificationPostView ? (
              <DashboardProfileCard
                currentUser={currentUser}
                currentUserName={currentUserName}
                followerCount={followerCount}
                followingCount={followingCount}
                savedCount={savedPosts.length}
                hiddenCount={hiddenPosts.length}
                onOpenSavedPosts={() => setIsSavedModalOpen(true)}
                onOpenHiddenPosts={() => setIsHiddenModalOpen(true)}
                renderAvatar={renderAvatar}
                onOpenProfile={handleOpenProfile}
              />
            ) : null}
            <div className="dashboard-center-column">
              {isNotificationPostView ? (
                <div className="dashboard-single-post-bar">
                  <button
                    type="button"
                    className="dashboard-back-feed-btn"
                    onClick={() => navigate("/dashboard")}
                  >
                    ← Back to feed
                  </button>
                </div>
              ) : null}

              {!isNotificationPostView ? (
                editJob ? (
                  <AddJob
                    editJob={editJob}
                    onUpdate={handleUpdate}
                    currentUser={currentUser}
                    onOpenProfile={handleOpenProfile}
                  />
                ) : (
                  <AddJob
                    onCreateJob={handleCreateJob}
                    onJobAdded={handleJobAdded}
                    currentUser={currentUser}
                    onOpenProfile={handleOpenProfile}
                  />
                )
              ) : null}

              <div className="jobList-flex dashboard-new-posts-card">
                {isLoading ? (
                  <CircleLoader label="Loading feed..." />
                ) : isNotificationPostView && filteredJobs.length === 0 ? (
                  <div className="dashboard-empty">This post is unavailable</div>
                ) : filteredJobs.length === 0 ? (
                  <div className="dashboard-empty">No posts available</div>
                ) : (
                  filteredJobs.map((job) => (
                    <DashboardPostCard
                      key={job._id}
                      job={job}
                      currentUser={currentUser}
                      currentUserId={currentUserId}
                      now={now}
                      renderAvatar={renderAvatar}
                      getRelativePostTime={getRelativePostTime}
                      onOpenProfile={handleOpenProfile}
                      onEdit={setEditJob}
                      onDelete={handleDelete}
                      onHide={handleHidePost}
                      onUndoHide={handleUnhidePost}
                      isHiddenNotice={notInterestedNoticeIds.includes(
                        job._id?.toString()
                      )}
                      isSaved={savedPostIds.includes(job._id?.toString())}
                      onToggleSave={handleToggleSavePost}
                      onReport={handleReportPost}
                      onLike={handleLike}
                      onComment={handleComment}
                      onCommentEdit={handleCommentEdit}
                      onCommentDelete={handleCommentDelete}
                      onCommentLike={handleCommentLike}
                      onCommentReply={handleCommentReply}
                      onReplyEdit={handleReplyEdit}
                      onReplyDelete={handleReplyDelete}
                      onReplyLike={handleReplyLike}
                      onRepost={handleRepost}
                      onShare={handleShare}
                      onMessageUser={handleMessageUser}
                      onToggleFollow={toggleFollow}
                      followingIds={following}
                      repostTargetId={repostLookup.get((job.repostOf?._id || job._id)?.toString()) || ""}
                      onOpenPost={(postId) => navigate(`/dashboard?post=${postId}`)}
                      forceOpenComments={Boolean(targetCommentId || targetReplyId)}
                      highlightedCommentId={targetCommentId}
                      highlightedReplyId={targetReplyId}
                    />
                  ))
                )}
              </div>
            </div>

            {!isNotificationPostView ? (
              <div className="dashboard-right-column">
                <DashboardSuggestedPeople
                  suggestedUsers={suggestedUsers}
                  following={following}
                  renderAvatar={renderAvatar}
                  onOpenProfile={handleOpenProfile}
                  onToggleFollow={toggleFollow}
                />
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {isSavedModalOpen ? (
        <div className="hidden-posts-backdrop">
          <div
            className="hidden-posts-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Saved items"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="hidden-posts-header">
              <div>
                <h2>Saved items</h2>
                <p>Posts you bookmarked for later.</p>
              </div>
              <button
                type="button"
                className="hidden-posts-close"
                onClick={() => setIsSavedModalOpen(false)}
                aria-label="Close saved items"
              >
                <X size={18} />
              </button>
            </div>

            <div className="hidden-posts-list">
              {savedPosts.length ? (
                savedPosts.map((post) => {
                  const display = post.repostOf || post;
                  return (
                    <div key={post._id} className="hidden-post-item">
                      <button
                        type="button"
                        className="hidden-post-main hidden-post-main-btn"
                        onClick={() => {
                          setIsSavedModalOpen(false);
                          navigate(`/dashboard?post=${post._id}`);
                        }}
                      >
                        {renderAvatar(
                          display.postedBy?.name || "User",
                          display.postedBy?.profileImage,
                          "hidden-post-avatar"
                        )}
                        <div className="hidden-post-copy">
                          <strong>{display.postedBy?.name || "User"}</strong>
                          <p>{display.title}</p>
                        </div>
                      </button>
                      <button
                        type="button"
                        className="hidden-post-unhide-btn"
                        onClick={() => handleToggleSavePost(post._id)}
                      >
                        <Bookmark size={15} />
                        <span>Unsave</span>
                      </button>
                    </div>
                  );
                })
              ) : (
                <div className="hidden-posts-empty">
                  No saved items yet. Use the three-dot menu on any post to save
                  it.
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {isHiddenModalOpen ? (
        <div className="hidden-posts-backdrop">
          <div
            className="hidden-posts-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Hidden posts"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="hidden-posts-header">
              <div>
                <h2>Hidden posts</h2>
                <p>Posts you hid from your feed appear here.</p>
              </div>
              <button
                type="button"
                className="hidden-posts-close"
                onClick={() => setIsHiddenModalOpen(false)}
                aria-label="Close hidden posts"
              >
                <X size={18} />
              </button>
            </div>

            <div className="hidden-posts-list">
              {hiddenPosts.length ? (
                hiddenPosts.map((post) => {
                  const display = post.repostOf || post;
                  return (
                    <div key={post._id} className="hidden-post-item">
                      <div className="hidden-post-main">
                        {renderAvatar(
                          display.postedBy?.name || "User",
                          display.postedBy?.profileImage,
                          "hidden-post-avatar"
                        )}
                        <div className="hidden-post-copy">
                          <strong>{display.postedBy?.name || "User"}</strong>
                          <p>{display.title}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="hidden-post-unhide-btn"
                        onClick={() => handleUnhidePost(post._id)}
                      >
                        <Eye size={15} />
                        <span>Unhide</span>
                      </button>
                    </div>
                  );
                })
              ) : (
                <div className="hidden-posts-empty">
                  No hidden posts right now.
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};

export default Dashboard;
