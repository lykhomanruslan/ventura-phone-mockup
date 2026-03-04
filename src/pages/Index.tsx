import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  BatteryFull,
  Bookmark,
  CirclePlus,
  Clapperboard,
  Compass,
  Heart,
  Inbox,
  MessageCircle,
  Search,
  Send,
  Signal,
  UserRound,
  Wifi,
  X,
} from "lucide-react";

const topIcons = [Search, Signal, Wifi, BatteryFull];

const feedItems = [
  {
    id: "pitch-1",
    founderName: "Maya Chen",
    startupName: "Fluxnote",
    handle: "@fluxnote.ai",
    caption: "AI meeting memory that turns loose conversations into searchable product decisions.",
    tags: ["#agentic-ai", "#founder-demo", "#productivity"],
    likeCount: 124,
    starterComments: ["Love how clear the problem framing is.", "Would absolutely want the full deck."],
    videoSrc: "/videos/1.mp4",
    deckPdfSrc: "/decks/1.pdf",
  },
  {
    id: "pitch-2",
    founderName: "Daniel Brooks",
    startupName: "Cinder Health",
    handle: "@cinder.health",
    caption: "A patient follow-up layer that closes care gaps with personalized post-visit flows.",
    tags: ["#healthtech", "#care-ops", "#seed"],
    likeCount: 86,
    starterComments: ["This feels urgent and useful.", "The patient journey angle is strong."],
    videoSrc: "/videos/2.mp4",
    deckPdfSrc: "/decks/2.pdf",
  },
  {
    id: "pitch-3",
    founderName: "Amara Singh",
    startupName: "Parcel OS",
    handle: "@parcel.os",
    caption: "One command center for modern logistics teams balancing cost, speed, and margin.",
    tags: ["#logistics", "#b2b-saas", "#ops"],
    likeCount: 203,
    starterComments: ["Ops people will get this instantly.", "Great wedge for mid-market teams."],
    videoSrc: "/videos/3.mp4",
    deckPdfSrc: "/decks/3.pdf",
  },
] as const;

const navItems = [
  { id: "Home", label: "Home", icon: Clapperboard },
  { id: "Discover", label: "Discover", icon: Compass },
  { id: "Post", label: "Post", icon: CirclePlus },
  { id: "Inbox", label: "Inbox", icon: Inbox },
  { id: "Profile", label: "Profile", icon: UserRound },
] as const;

type NavTab = (typeof navItems)[number]["id"];
type FeedItem = (typeof feedItems)[number];

const LIKED_STORAGE_KEY = "pitch-feed-liked";
const SAVED_STORAGE_KEY = "pitch-feed-saved";
const LIKE_COUNTS_STORAGE_KEY = "pitch-feed-like-counts";
const COMMENTS_STORAGE_KEY = "pitch-feed-comments";

const starterLikeCounts = Object.fromEntries(feedItems.map((item) => [item.id, item.likeCount]));
const starterComments = Object.fromEntries(feedItems.map((item) => [item.id, [...item.starterComments]]));

const Index = () => {
  const [failedVideos, setFailedVideos] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<NavTab>("Home");
  const [feedbackMessage, setFeedbackMessage] = useState("Home opened");
  const [likedVideos, setLikedVideos] = useState<Record<string, boolean>>({});
  const [savedVideos, setSavedVideos] = useState<Record<string, boolean>>({});
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>(starterLikeCounts);
  const [commentsByVideo, setCommentsByVideo] = useState<Record<string, string[]>>(starterComments);
  const [activeCommentVideoId, setActiveCommentVideoId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState("");

  const activeCommentVideo = useMemo(
    () => feedItems.find((item) => item.id === activeCommentVideoId) ?? null,
    [activeCommentVideoId],
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const storedLiked = window.localStorage.getItem(LIKED_STORAGE_KEY);
      const storedSaved = window.localStorage.getItem(SAVED_STORAGE_KEY);
      const storedLikeCounts = window.localStorage.getItem(LIKE_COUNTS_STORAGE_KEY);
      const storedComments = window.localStorage.getItem(COMMENTS_STORAGE_KEY);

      if (storedLiked) setLikedVideos(JSON.parse(storedLiked));
      if (storedSaved) setSavedVideos(JSON.parse(storedSaved));
      if (storedLikeCounts) setLikeCounts({ ...starterLikeCounts, ...JSON.parse(storedLikeCounts) });
      if (storedComments) setCommentsByVideo({ ...starterComments, ...JSON.parse(storedComments) });
    } catch {
      // ignore corrupted localStorage and keep defaults
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setFeedbackMessage(""), 1600);

    return () => window.clearTimeout(timer);
  }, [feedbackMessage]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(LIKED_STORAGE_KEY, JSON.stringify(likedVideos));
  }, [likedVideos]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedVideos));
  }, [savedVideos]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(LIKE_COUNTS_STORAGE_KEY, JSON.stringify(likeCounts));
  }, [likeCounts]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(commentsByVideo));
  }, [commentsByVideo]);

  useEffect(() => {
    if (!activeCommentVideoId) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveCommentVideoId(null);
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [activeCommentVideoId]);

  const handleVideoError = (id: string) => {
    setFailedVideos((current) => (current[id] ? current : { ...current, [id]: true }));
  };

  const handleNavClick = (tab: NavTab) => {
    setActiveTab(tab);
    setFeedbackMessage(`${tab} opened`);
  };

  const handleTopIconClick = (index: number) => {
    setFeedbackMessage(`Top action ${index + 1} tapped`);
  };

  const handleDeckClick = (startupName: string) => {
    setFeedbackMessage(`${startupName} deck coming soon`);
  };

  const handleLikeToggle = (item: FeedItem) => {
    const isLiked = Boolean(likedVideos[item.id]);

    setLikedVideos((current) => ({
      ...current,
      [item.id]: !isLiked,
    }));

    setLikeCounts((current) => ({
      ...current,
      [item.id]: Math.max((current[item.id] ?? item.likeCount) + (isLiked ? -1 : 1), 0),
    }));
  };

  const handleSaveToggle = (item: FeedItem) => {
    const nextSaved = !savedVideos[item.id];

    setSavedVideos((current) => ({
      ...current,
      [item.id]: nextSaved,
    }));

    setFeedbackMessage(nextSaved ? `${item.startupName} saved` : `${item.startupName} unsaved`);
  };

  const handleShare = async (item: FeedItem) => {
    const shareUrl = `${window.location.origin}/?v=${item.id}`;

    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Copied!");
      setFeedbackMessage("Copied!");
    } catch {
      toast.error("Copy failed");
      setFeedbackMessage("Copy failed");
    }
  };

  const handleOpenComments = (itemId: string) => {
    setActiveCommentVideoId(itemId);
    setCommentInput("");
  };

  const handleCloseComments = () => {
    setActiveCommentVideoId(null);
    setCommentInput("");
  };

  const handleAddComment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextComment = commentInput.trim();
    if (!activeCommentVideoId || !nextComment) return;

    setCommentsByVideo((current) => ({
      ...current,
      [activeCommentVideoId]: [...(current[activeCommentVideoId] ?? []), nextComment],
    }));

    setCommentInput("");
    toast.success("Comment added");
    setFeedbackMessage("Comment added");
  };

  return (
    <main className="page-shell">
      <h1 className="sr-only">Founder pitch video feed inside an iPhone frame</h1>
      <div className="ambient-orb ambient-orb-left" aria-hidden="true" />
      <div className="ambient-orb ambient-orb-right" aria-hidden="true" />

      <section className="content-wrap">
        <div className="phone-stage">
          <div className="phone-glow" aria-hidden="true" />
          <div className="phone-device" role="img" aria-label="iPhone frame with a vertical founder pitch video feed">
            <div className="phone-notch" aria-hidden="true" />
            <div className="phone-side-button phone-side-button-top" aria-hidden="true" />
            <div className="phone-side-button phone-side-button-bottom" aria-hidden="true" />
            <div className="phone-power-button" aria-hidden="true" />

            <div className="phone-screen">
              <div className="feed-shell">
                <header className="phone-topbar phone-topbar-overlay" aria-label="Top bar placeholder">
                  <span className="topbar-time">9:41</span>
                  <div className="icon-row">
                    {topIcons.map((Icon, index) => (
                      <button
                        className="icon-chip icon-chip-button"
                        key={index}
                        onClick={() => handleTopIconClick(index)}
                        type="button"
                        aria-label={`Top action ${index + 1}`}
                      >
                        <Icon className="phone-icon" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </header>

                {feedbackMessage ? (
                  <div className="feedback-pill" role="status" aria-live="polite">
                    {feedbackMessage}
                  </div>
                ) : null}

                <div className="feed-scroll" aria-label="Founder pitch feed">
                  {feedItems.map((item) => {
                    const videoFailed = failedVideos[item.id];
                    const isLiked = Boolean(likedVideos[item.id]);
                    const isSaved = Boolean(savedVideos[item.id]);
                    const commentCount = commentsByVideo[item.id]?.length ?? item.starterComments.length;

                    return (
                      <article className="feed-item" key={item.id}>
                        <div className="feed-media">
                          <div className="feed-gradient" aria-hidden="true" />
                          <video
                            autoPlay
                            className={videoFailed ? "feed-video feed-video-hidden" : "feed-video"}
                            loop
                            muted
                            onError={() => handleVideoError(item.id)}
                            playsInline
                            preload="metadata"
                            src={item.videoSrc}
                          />
                          <div className="feed-shade" aria-hidden="true" />

                          {videoFailed && (
                            <div className="feed-fallback" role="status" aria-live="polite">
                              <p className="feed-fallback-eyebrow">Fallback preview</p>
                              <h2 className="feed-fallback-title">{item.startupName}</h2>
                              <p className="feed-fallback-copy">Video unavailable — using placeholder source {item.videoSrc}</p>
                            </div>
                          )}

                          <div className="feed-actions" aria-label="Video actions">
                            <button
                              className={isLiked ? "action-pill action-pill-active" : "action-pill"}
                              onClick={() => handleLikeToggle(item)}
                              type="button"
                              aria-label={`Like ${item.startupName}`}
                              aria-pressed={isLiked}
                            >
                              <Heart className="action-icon" aria-hidden="true" fill={isLiked ? "currentColor" : "none"} />
                              <span className="action-count">{likeCounts[item.id] ?? item.likeCount}</span>
                              <span className="action-label">Like</span>
                            </button>

                            <button
                              className="action-pill"
                              onClick={() => handleOpenComments(item.id)}
                              type="button"
                              aria-label={`Comment on ${item.startupName}`}
                            >
                              <MessageCircle className="action-icon" aria-hidden="true" />
                              <span className="action-count">{commentCount}</span>
                              <span className="action-label">Comment</span>
                            </button>

                            <button
                              className="action-pill"
                              onClick={() => handleShare(item)}
                              type="button"
                              aria-label={`Share ${item.startupName}`}
                            >
                              <Send className="action-icon" aria-hidden="true" />
                              <span className="action-label">Share</span>
                            </button>

                            <button
                              className={isSaved ? "action-pill action-pill-active" : "action-pill"}
                              onClick={() => handleSaveToggle(item)}
                              type="button"
                              aria-label={`Save ${item.startupName}`}
                              aria-pressed={isSaved}
                            >
                              <Bookmark className="action-icon" aria-hidden="true" fill={isSaved ? "currentColor" : "none"} />
                              <span className="action-label">{isSaved ? "Saved" : "Save"}</span>
                            </button>
                          </div>

                          <div className="feed-meta">
                            <div className="video-badge">
                              <Clapperboard className="video-badge-icon" aria-hidden="true" />
                              <span>Founder reel</span>
                            </div>

                            <div className="feed-bottom-row">
                              <div className="feed-copy">
                                <div>
                                  <p className="feed-handle">{item.handle}</p>
                                  <p className="feed-founder">{item.founderName}</p>
                                  <p className="feed-startup">{item.startupName}</p>
                                </div>

                                <p className="feed-caption">{item.caption}</p>

                                <div className="tag-row" aria-label="Video tags">
                                  {item.tags.map((tag) => (
                                    <span className="tag-pill" key={tag}>
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              <button
                                className="deck-pill"
                                onClick={() => handleDeckClick(item.startupName)}
                                type="button"
                                aria-label={`Open ${item.startupName} deck`}
                              >
                                <span>DECK</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <nav className="phone-navbar phone-navbar-overlay" aria-label="Bottom navigation">
                  {navItems.map(({ id, label, icon: Icon }) => {
                    const isActive = activeTab === id;

                    return (
                      <button
                        className={isActive ? "nav-pill nav-pill-active" : "nav-pill"}
                        key={id}
                        onClick={() => handleNavClick(id)}
                        type="button"
                        aria-label={label}
                        aria-pressed={isActive}
                      >
                        <Icon className="phone-icon nav-icon" aria-hidden="true" />
                        <span className="nav-text">{label}</span>
                      </button>
                    );
                  })}
                </nav>

                {activeCommentVideo ? (
                  <div className="comment-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="comment-modal-title" onClick={handleCloseComments}>
                    <div className="comment-modal" onClick={(event) => event.stopPropagation()}>
                      <div className="comment-modal-header">
                        <div>
                          <p className="comment-modal-kicker">Comments</p>
                          <h2 className="comment-modal-title" id="comment-modal-title">
                            {activeCommentVideo.startupName}
                          </h2>
                        </div>

                        <button className="comment-close-button" onClick={handleCloseComments} type="button" aria-label="Close comments">
                          <X className="comment-close-icon" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="comment-list" aria-label="Comments list">
                        {(commentsByVideo[activeCommentVideo.id] ?? []).map((comment, index) => (
                          <div className="comment-card" key={`${activeCommentVideo.id}-${index}`}>
                            <span className="comment-author">Viewer {index + 1}</span>
                            <p className="comment-body">{comment}</p>
                          </div>
                        ))}
                      </div>

                      <form className="comment-form" onSubmit={handleAddComment}>
                        <label className="comment-label" htmlFor="comment-input">
                          Add comment
                        </label>
                        <textarea
                          className="comment-input"
                          id="comment-input"
                          onChange={(event) => setCommentInput(event.target.value)}
                          placeholder="Write a quick reaction..."
                          rows={3}
                          value={commentInput}
                        />
                        <div className="comment-form-actions">
                          <button className="comment-secondary-button" onClick={handleCloseComments} type="button">
                            Close
                          </button>
                          <button className="comment-primary-button" type="submit">
                            Add comment
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Index;
