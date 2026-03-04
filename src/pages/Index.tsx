import { useEffect, useState } from "react";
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

const actionItems = [
  { id: "Like", label: "Like", icon: Heart },
  { id: "Comment", label: "Comment", icon: MessageCircle },
  { id: "Share", label: "Share", icon: Send },
  { id: "Save", label: "Save", icon: Bookmark },
] as const;

const Index = () => {
  const [failedVideos, setFailedVideos] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<(typeof navItems)[number]["id"]>("Home");
  const [feedbackMessage, setFeedbackMessage] = useState("Home opened");

  useEffect(() => {
    const timer = window.setTimeout(() => setFeedbackMessage(""), 1600);

    return () => window.clearTimeout(timer);
  }, [feedbackMessage]);

  const handleVideoError = (id: string) => {
    setFailedVideos((current) => (current[id] ? current : { ...current, [id]: true }));
  };

  const handleNavClick = (tab: (typeof navItems)[number]["id"]) => {
    setActiveTab(tab);
    setFeedbackMessage(`${tab} opened`);
  };

  const handleActionClick = (action: (typeof actionItems)[number]["id"], startupName: string) => {
    setFeedbackMessage(`${action} tapped on ${startupName}`);
  };

  const handleTopIconClick = (index: number) => {
    setFeedbackMessage(`Top action ${index + 1} tapped`);
  };

  const handleDeckClick = (startupName: string) => {
    setFeedbackMessage(`${startupName} deck coming soon`);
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
                            {actionItems.map(({ id, label, icon: Icon }) => (
                              <button
                                className="action-pill"
                                key={`${item.id}-${id}`}
                                onClick={() => handleActionClick(id, item.startupName)}
                                type="button"
                                aria-label={`${label} ${item.startupName}`}
                              >
                                <Icon className="action-icon" aria-hidden="true" />
                                <span className="action-label">{label}</span>
                              </button>
                            ))}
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
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Index;
