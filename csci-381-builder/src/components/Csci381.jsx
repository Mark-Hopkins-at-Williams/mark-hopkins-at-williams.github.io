import { useEffect, useState } from "react";
import courseData from "./csci381.json";
import PdfSlideshowViewer, { isPdfLink } from "./PdfSlideshowViewer";

function toEmbedUrl(link) {
  if (!link) return link;
  const match = link.match(
    /^https:\/\/drive\.google\.com\/file\/d\/([^/]+)\/view/,
  );
  if (match) return `https://drive.google.com/file/d/${match[1]}/preview`;
  // Drive folders can't be framed directly; use the embeddable folder view.
  const folder = link.match(
    /^https:\/\/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/([^/?#]+)/,
  );
  if (folder)
    return `https://drive.google.com/embeddedfolderview?id=${folder[1]}#list`;
  return link;
}

function getVisualViewportRect() {
  const vv = window.visualViewport;
  return vv
    ? {
        left: vv.offsetLeft,
        top: vv.offsetTop,
        width: vv.width,
        height: vv.height,
      }
    : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
}

const SlidePreviewModal = ({ title, link, onClose }) => {
  const [viewportRect, setViewportRect] = useState(getVisualViewportRect);

  useEffect(() => {
    const scrollY = window.scrollY;
    const { position, top, width, overflow } = document.body.style;

    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.position = position;
      document.body.style.top = top;
      document.body.style.width = width;
      document.body.style.overflow = overflow;
      window.scrollTo(0, scrollY);
    };
  }, []);

  // iOS Safari resizes/pans the *visual* viewport (address bar collapsing,
  // pinch-zoom) independently of the layout viewport that `position: fixed`
  // sizes against, which can push a plain inset:0 overlay's controls outside
  // what's actually visible. Track the visual viewport explicitly instead.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => setViewportRect(getVisualViewportRect());
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        left: viewportRect.left,
        top: viewportRect.top,
        width: viewportRect.width,
        height: viewportRect.height,
        background: "rgba(0, 0, 0, 0.75)",
        zIndex: 1000,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        boxSizing: "border-box",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(1100px, 100%)",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "rgb(40, 40, 50)",
          borderRadius: "8px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "10px 16px",
            color: "white",
          }}
        >
          <span className="csci381-text">{title}</span>
          <div>
            <a
              href={link}
              target="_blank"
              rel="noreferrer"
              className="csci381-text csci381-textlink"
              style={{ marginRight: "16px" }}
            >
              open in new tab
            </a>
            <button
              onClick={onClose}
              className="csci381-text"
              style={{
                background: "none",
                border: "none",
                color: "white",
                cursor: "pointer",
                fontSize: "18px",
              }}
            >
              ✕ close
            </button>
          </div>
        </div>
        {isPdfLink(link) ? (
          <PdfSlideshowViewer url={link} />
        ) : (
          <iframe
            src={toEmbedUrl(link)}
            title={title}
            style={{ flexGrow: 1, border: "none", background: "white" }}
          />
        )}
      </div>
    </div>
  );
};

function getNow() {
  //return new Date("Jan 1 2030"); // uncomment to unlock all content
  return new Date(Date.now());
}

const Welcome = () => {
  return (
    <div
      className="welcome"
      style={{
        display: "flex",
        flexFlow: "row nowrap",
        justifyContent: "center",
      }}
    >
      {/* no background of its own: the wave is drawn by the whole header */}
      <div
        style={{
          display: "flex",
          flexFlow: "row nowrap",
          alignItems: "center",
          gap: "calc(20 * var(--u))",
          padding: "calc(32 * var(--u)) calc(36 * var(--u))",
          borderRadius: "calc(28 * var(--u))",
        }}
      >
        <div
          className="csci381-welcome-logo"
          style={{ fontSize: "calc(100 * var(--u))" }}
        >
          381
        </div>
        <img
          src="images/deep_learning_logo_cutout.png"
          alt="deep learning logo"
          // mirrored so the diver heads right, out toward the deep water
          style={{ height: "calc(140 * var(--u))", transform: "scaleX(-1)" }}
        />
        <div
          className="csci381-welcome"
          style={{ fontSize: "calc(50 * var(--u))", whiteSpace: "nowrap" }}
        >
          deep learning
        </div>
      </div>
    </div>
  );
};

const TeachingAssistant = ({
  image,
  name,
  hours,
  hours2,
  hours3,
  where,
  link,
}) => {
  const photo = (
    <img
      src={image}
      style={{
        borderStyle: "solid",
        borderColor: "var(--csci381-blue)",
        width: "calc(100 * var(--u))",
        height: "calc(100 * var(--u))",
        objectFit: "cover",
        display: "block",
      }}
    />
  );

  return (
    <div
      className="csci381-subtitle"
      style={{
        display: "flex",
        flexFlow: "column nowrap",
        justifyContent: "stretch",
        fontSize: "calc(14 * var(--u))",
      }}
    >
      {link ? (
        <a href={link} target="_blank">
          {photo}
        </a>
      ) : (
        photo
      )}
      <div
        style={{
          width: "calc(100 * var(--u))",
          fontFamily: '"Zalando Sans", "sans-serif',
          fontWeight: "bold",
          fontSize: "calc(26 * var(--u))",
        }}
      >
        {name.toLowerCase()}
      </div>
      <div>{hours.toLowerCase()}</div>
      {hours2 ? <div>{hours2.toLowerCase()}</div> : <div></div>}
      {hours3 ? <div>{hours3.toLowerCase()}</div> : <div></div>}
      <div>{where.toLowerCase()}</div>
    </div>
  );
};

const TeachingAssistants = () => {
  return (
    <div className="teaching-assistants csci381-ta-card">
      <div
        style={{
          display: "flex",
          flexFlow: "column nowrap",
          justifyContent: "stretch",
          height: "100%",
        }}
      >
        <div style={{ flexGrow: 1, flexShrink: 1 }}></div>
        <div
          style={{
            display: "flex",
            flexFlow: "row nowrap",
            justifyContent: "space-evenly",
            gap: "calc(20 * var(--u))",
          }}
        >
          <TeachingAssistant
            image="images/mark.jpg"
            name="Mark"
            hours="m 1-3pm"
            hours2="f 1-215pm"
            where="tcl 307"
            link="https://www.cs.williams.edu/~hopkins/"
          />

          <TeachingAssistant
            image="images/charlie.jpg"
            name="Charlie"
            hours="su 8-10pm"
            hours2="m 8-10pm"
            hours3="tu 8-10pm"
            where="unix lab"
          />
        </div>
        <div style={{ flexGrow: 1, flexShrink: 1 }}></div>
      </div>
    </div>
  );
};

// How a schedule card looks:
//   "off"    - a day off (spring break etc.): washed-out column color
//   "static" - nothing to link to (released or not): full column color, no hover
//   "locked" - has a link but not yet released: washed-out column color
//   "linked" - released with a link: full column color, highlights on hover
function cardState({ off, link, release }) {
  if (off) return "off";
  if (!link) return "static";
  const released = release ? getNow() > new Date(release) : false;
  return released ? "linked" : "locked";
}

const WeekItem = ({ title }) => {
  const renderContent = () => {
    return (
      <div
        className={"csci381-text csci381-weeklabel"}
        style={{
          padding: "2px",
          alignContent: "center",
        }}
      >
        <span>{title}</span>
      </div>
    );
  };

  return renderContent();
};

const LabAssignment = ({ title, link, release, off }) => {
  const state = cardState({ off, link, release });
  const stateClass = {
    off: "csci381-locked",
    locked: "csci381-locked",
    static: "csci381-static",
    linked: "csci381-lab",
  }[state];

  const renderContent = () => {
    return (
      <div
        className={`csci381-lab-text ${stateClass}`}
        style={{
          margin: "0",
          padding: "16px 2px",
          width: "100%",
          height: "100%",
          boxSizing: "border-box",
          alignContent: "center",
        }}
      >
        <span>{title}</span>
      </div>
    );
  };

  return state === "linked" ? (
    <a href={link} target="_blank">
      {renderContent()}
    </a>
  ) : (
    renderContent()
  );
};

const SlideDeck = ({ type, title, link, release, off }) => {
  const [previewOpen, setPreviewOpen] = useState(false);
  const state = cardState({ off, link, release });
  const stateClass = {
    off: "csci381-locked",
    locked: "csci381-locked",
    static: "csci381-static",
    linked: "csci381-button",
  }[state];
  const iconMap = {
    lecture: "👨‍🏫",
    activity: "✍️",
    kahoot: "🏆",
    holiday: "🏖️",
    movie: "🍿",
    workshop: "🔧",
    quiz: "💪",
  };

  // content with nothing to link to yet gets a lock instead of its type icon
  const icon = state === "static" ? "🔒" : (iconMap[type] ?? "");

  const renderContent = () => {
    return (
      <div
        className={`csci381-text ${stateClass}`}
        style={{
          padding: "2px",
        }}
      >
        <span>
          {icon} {title}
        </span>{" "}
      </div>
    );
  };

  if (state !== "linked") return renderContent();

  if (type === "lecture") {
    return (
      <>
        <div onClick={() => setPreviewOpen(true)} style={{ cursor: "pointer" }}>
          {renderContent()}
        </div>
        {previewOpen && (
          <SlidePreviewModal
            title={title}
            link={link}
            onClose={() => setPreviewOpen(false)}
          />
        )}
      </>
    );
  }

  return (
    <a href={link} target="_blank">
      {renderContent()}
    </a>
  );
};

const Schedule = () => {
  const columnProportions = "1fr 2fr 2fr 2fr";
  // Spring 2027: classes begin Wed Feb 3; spring break (weeks 8-9) is Mar 20 - Apr 4.
  const startMonday = new Date(2027, 1, 1); // Feb is month 1 (0-based!)

  const weeks = [];

  for (let week = 1; week <= 20; week++) {
    const monday = new Date(startMonday);
    monday.setDate(startMonday.getDate() + (week - 1) * 7);

    const friday = new Date(monday);
    friday.setDate(monday.getDate() + 4);

    weeks.push({
      week,
      monday,
      friday,
    });
  }

  return (
    <div className="csci381-colorblock">
      <div
        style={{
          display: "flex",
          flexFlow: "column",
          justifyContent: "stretch",
          height: "100%",
        }}
      >
        <div
          className="csci381-schedule-row"
          style={{
            display: "grid",
            gridTemplateColumns: columnProportions,
          }}
        >
          <div className="csci381-schedule-header">week</div>
          <div className="csci381-schedule-header">mon</div>
          <div className="csci381-schedule-header">thu</div>
          <div className="csci381-schedule-header">lab</div>
        </div>
        <div
          style={{
            display: "flex",
            flexFlow: "column nowrap",
            justifyContent: "stretch",
            height: "100%",
          }}
        >
          {courseData.schedule.map((week) => (
            <div
              key={week.week}
              className="csci381-schedule-row csci381-week"
              style={{
                display: "grid",
                gridTemplateColumns: columnProportions,
              }}
            >
              <WeekItem
                title={`${weeks[week.week - 1].monday.toDateString().toLowerCase()} – ${weeks[week.week - 1].friday.toDateString().toLowerCase()}`}
              />
              <div
                style={{
                  display: "flex",
                  flexFlow: "column nowrap",
                  justifyContent: "stretch",
                  gap: "var(--week-gap)",
                  height: "100%",
                }}
              >
                {week.mon.map((content) => (
                  <SlideDeck
                    type={content.type}
                    title={content.title}
                    link={content.link}
                    release={content.release}
                    off={content.off}
                  />
                ))}
              </div>
              <div
                style={{
                  display: "flex",
                  flexFlow: "column nowrap",
                  justifyContent: "stretch",
                  gap: "var(--week-gap)",
                  height: "100%",
                }}
              >
                {week.thu.map((content) => (
                  <SlideDeck
                    type={content.type}
                    title={content.title}
                    link={content.link}
                    release={content.release}
                    off={content.off}
                  />
                ))}
              </div>
              <LabAssignment
                title={week.lab.title}
                link={week.lab.link}
                release={week.lab.release}
                off={week.lab.off}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const Information = () => {
  return (
    <div
      style={{
        display: "flex",
        flexFlow: "row wrap",
        justifyContent: "space-around",
        gap: "20px",
        height: "auto",
        padding: "10px",
        borderStyle: "solid",
      }}
    >
      {courseData.info.map((content) => (
        <Info title={content.title} link={content.link} />
      ))}
    </div>
  );
};

const Info = ({ title, link }) => {
  const renderContent = () => {
    return (
      <div
        className={"csci381-info"}
        style={{
          margin: "2px",
          padding: "2px",
        }}
      >
        <span>{title}</span>{" "}
      </div>
    );
  };

  return (
    <a href={link} target="_blank">
      {renderContent()}
    </a>
  );
};

function csci381() {
  return (
    <div>
      <div
        className="csci381"
        style={{
          display: "flex",
          flexFlow: "column nowrap",
          justifyContent: "center",
          alignItems: "stretch",
          gap: "20px",
          height: "auto",
          paddingBottom: "20px",
        }}
      >
        {/* the wave runs across the whole header; the TAs sit on a white card on top */}
        <div
          className="csci381-header csci381-welcome-box csci381-welcome-box-wide"
          style={{
            display: "flex",
            flexFlow: "row nowrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "calc(40 * var(--u))",
          }}
        >
          <Welcome />
          <TeachingAssistants />
        </div>
        <Information />
        <div
          style={{
            flexGrow: 1,
            display: "flex",
            flexFlow: "column nowrap",
            justifyContent: "stretch",
            gap: "20px",
            height: "auto",
          }}
        >
          <div
            style={{
              display: "flex",
              flexFlow: "row nowrap",
              flexGrow: 1,
              flexShrink: 1,
              justifyContent: "stretch",
              gap: "20px",
            }}
          >
            <Schedule />
          </div>
        </div>
      </div>
    </div>
  );
}

export default csci381;
