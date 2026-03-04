import { useState } from "react";
import {
  BatteryFull,
  Clapperboard,
  Compass,
  FileText,
  House,
  Search,
  Signal,
  SquareUserRound,
  Wifi,
} from "lucide-react";

const topIcons = [Search, Signal, Wifi, BatteryFull];
const bottomIcons = [House, Compass, Clapperboard, SquareUserRound];

const feedItems = [
  {
    id: "pitch-1",
    founderName: "Maya Chen",
    startupName: "Fluxnote",
    caption: "AI meeting memory that turns loose conversations into searchable product decisions.",
    videoSrc: "/videos/1.mp4",
    deckPdfSrc: "/decks/1.pdf",
  },
  {
    id: "pitch-2",
    founderName: "Daniel Brooks",
    startupName: "Cinder Health",
    caption: "A patient follow-up layer that closes care gaps with personalized post-visit flows.",
    videoSrc: "/videos/2.mp4",
    deckPdfSrc: "/decks/2.pdf",
  },
  {
    id: "pitch-3",
    founderName: "Amara Singh",
    startupName: "Parcel OS",
    caption: "One command center for modern logistics teams balancing cost, speed, and margin.",
    videoSrc: "/videos/3.mp4",
    deckPdfSrc: "/decks/3.pdf",
  },
];

const Index = () => {
  const [failedVideos, setFailedVideos] = useState<Record<string, boolean>>({});

  const handleVideoError = (id: string) => {
    setFailedVideos((current) => (current[id] ? current : { ...current, [id]: true }));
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
                      <span className="icon-chip" key={index}>
                        <Icon className="phone-icon" aria-hidden="true" />
                      </span>
                    ))}
                  </div>
                </header>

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

                          <div className="feed-meta">
                            <div className="video-badge">
                              <Clapperboard className="video-badge-icon" aria-hidden="true" />
                              <span>Founder reel</span>
                            </div>

                            <div className="feed-copy">
                              <div className="feed-heading-row">
                                <div>
                                  <p className="feed-founder">{item.founderName}</p>
                                  <p className="feed-startup">{item.startupName}</p>
                                </div>

                                <a className="deck-pill" href={item.deckPdfSrc} target="_blank" rel="noreferrer">
                                  <FileText className="video-badge-icon" aria-hidden="true" />
                                  <span>Deck</span>
                                </a>
                              </div>

                              <p className="feed-caption">{item.caption}</p>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <nav className="phone-navbar phone-navbar-overlay" aria-label="Bottom navigation placeholder">
                  {bottomIcons.map((Icon, index) => (
                    <button className="nav-pill" key={index} type="button" aria-label={`Navigation placeholder ${index + 1}`}>
                      <Icon className="phone-icon" aria-hidden="true" />
                    </button>
                  ))}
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
