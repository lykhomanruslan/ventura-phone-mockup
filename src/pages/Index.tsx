import { Play, Search, Signal, Wifi, BatteryFull, SquareUserRound, Compass, Clapperboard, House } from "lucide-react";

const topIcons = [Search, Signal, Wifi, BatteryFull];
const bottomIcons = [House, Compass, Clapperboard, SquareUserRound];

const Index = () => {
  return (
    <main className="page-shell">
      <div className="ambient-orb ambient-orb-left" aria-hidden="true" />
      <div className="ambient-orb ambient-orb-right" aria-hidden="true" />

      <section className="content-wrap">
        <div className="intro-copy">
          <p className="eyebrow">Responsive mockup</p>
          <h1 className="hero-title">Centered iPhone frame with a clean pitch-video layout.</h1>
          <p className="hero-description">
            A single-page, CSS-drawn phone shell with a notch, bezel, top bar, video placeholder, and bottom nav ready for icons later.
          </p>
        </div>

        <div className="phone-stage">
          <div className="phone-glow" aria-hidden="true" />
          <div className="phone-device" role="img" aria-label="iPhone frame mockup with top bar, pitch video placeholder, and bottom navigation placeholders">
            <div className="phone-notch" aria-hidden="true" />
            <div className="phone-side-button phone-side-button-top" aria-hidden="true" />
            <div className="phone-side-button phone-side-button-bottom" aria-hidden="true" />
            <div className="phone-power-button" aria-hidden="true" />

            <div className="phone-screen">
              <header className="phone-topbar" aria-label="Top bar placeholder">
                <span className="topbar-time">9:41</span>
                <div className="icon-row">
                  {topIcons.map((Icon, index) => (
                    <span className="icon-chip" key={index}>
                      <Icon className="phone-icon" aria-hidden="true" />
                    </span>
                  ))}
                </div>
              </header>

              <section className="video-panel" aria-label="Video placeholder">
                <div className="video-badge">
                  <Play className="video-badge-icon" aria-hidden="true" />
                  <span>Placeholder</span>
                </div>

                <div className="video-copy">
                  <p className="video-kicker">9:16 video area</p>
                  <h2 className="video-title">Pitch Video 1</h2>
                </div>
              </section>

              <nav className="phone-navbar" aria-label="Bottom navigation placeholder">
                {bottomIcons.map((Icon, index) => (
                  <button className="nav-pill" key={index} type="button" aria-label={`Navigation placeholder ${index + 1}`}>
                    <Icon className="phone-icon" aria-hidden="true" />
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Index;
