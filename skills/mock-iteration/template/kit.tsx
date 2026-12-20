// The living page's structure. A session describes its surfaces as data, and
// the kit derives the rest: frame labels (2C.1), arrows between steps, the
// Decisions table, each surface's Decided/Open tag, and full screen.
import { type CSSProperties, type MouseEvent, type ReactNode, useEffect, useRef, useState } from "react";

export type Frame = {
  node: ReactNode;
  /** Shown after the frame's label: "Step 1: tap a Room", or a state such as "Loading". */
  caption?: string;
  /** A step in an ordered flow. Consecutive steps get an arrow between them. */
  step?: boolean;
  /** A device screen of this size, such as [1280, 800] or [390, 844]. Fixed and
   * absolute children stay inside it, and viewport-height classes fill it; other
   * viewport units and breakpoints follow the browser window. */
  size?: Size;
};

export type Option = {
  /** The surface number plus a letter, such as "2C". */
  id: string;
  title: string;
  frames: readonly Frame[];
};

export type Surface = {
  n: number;
  title: string;
  options: readonly Option[];
  /** The locked option's id. A locked surface is Decided. */
  locked?: string;
};

export type Session = {
  title: string;
  /** The surface under discussion this round: the only one expanded on load. */
  focus: number;
  surfaces: readonly Surface[];
};

type Size = readonly [width: number, height: number];

/** Inline styles that also set the kit's CSS variables (--mk-*). */
type Style = CSSProperties & Record<`--mk-${string}`, string | number>;

// Device screens show at most this big on the page, so a Panel and a phone sit
// together at similar heights; full screen shows them whole.
const SCREEN_MAX = [420, 520] as const;

type ExpandedFrame = { frame: Frame; size: Size; id: string; label: string };

export function MockPage({ title, focus, surfaces }: Session) {
  const [open, setOpen] = useState(() => new Set([focus]));
  const [expanded, setExpanded] = useState<ExpandedFrame | null>(null);

  useEffect(() => {
    document.title = title;
  }, [title]);

  const toggle = (n: number, event: MouseEvent) => {
    event.preventDefault();
    // Cmd-click (Ctrl-click off macOS) expands or collapses every surface.
    if (event.metaKey || event.ctrlKey) {
      setOpen(open.has(n) ? new Set() : new Set(surfaces.map((s) => s.n)));
      return;
    }
    const next = new Set(open);
    if (!next.delete(n)) next.add(n);
    setOpen(next);
  };

  return (
    <main className="mk-page">
      <h1 className="mk-title">{title}</h1>
      <table className="mk-decisions">
        <thead>
          <tr>
            <th>Surface</th>
            <th>State</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {surfaces.map((surface) => {
            const locked = lockedOption(surface);
            return (
              <tr key={surface.n}>
                <td>{surfaceLabel(surface)}</td>
                <td>
                  {locked
                    ? `${locked.id} - ${locked.title}`
                    : surface.options.map((o) => o.id).join(", ")}
                </td>
                <td>
                  <Tag decided={!!locked} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {surfaces.map((surface) => (
        <details key={surface.n} className="mk-surface" open={open.has(surface.n)}>
          <summary onClick={(event) => toggle(surface.n, event)}>
            {surfaceLabel(surface)} <Tag decided={!!lockedOption(surface)} />
          </summary>
          {surface.options.map((option) => (
            <section key={option.id} className="mk-option">
              <h3 className="mk-option-title">
                Option {option.id} - {option.title}
              </h3>
              <div className="mk-frames">
                {option.frames.map((frame, i) => {
                  const frameId = option.frames.length > 1 ? `${option.id}.${i + 1}` : undefined;
                  return (
                    <FrameView
                      key={frameId ?? option.id}
                      frame={frame}
                      caption={[frameId, frame.caption].filter(Boolean).join(" ")}
                      arrow={!!frame.step && !!option.frames[i + 1]?.step}
                      onExpand={(size) => setExpanded({
                        frame,
                        size,
                        id: frameId ?? option.id,
                        label: [surface.title, option.title, frame.caption].filter(Boolean).join(" · "),
                      })}
                    />
                  );
                })}
              </div>
            </section>
          ))}
        </details>
      ))}
      {expanded && <FullScreen {...expanded} onClose={() => setExpanded(null)} />}
    </main>
  );
}

const surfaceLabel = (surface: Surface) => `Surface ${surface.n}: ${surface.title}`;

// A surface is Decided when `locked` names one of its options.
const lockedOption = (surface: Surface) => surface.options.find((o) => o.id === surface.locked);

function Tag({ decided }: { decided: boolean }) {
  return <span className={decided ? "mk-tag mk-decided" : "mk-tag mk-open"}>{decided ? "Decided" : "Open"}</span>;
}

/** Marks where a step's tap lands: wrap the tapped element. */
export function Tap({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className ? `mk-tap ${className}` : "mk-tap"}>{children}</div>;
}

/**
 * Stops the clock at one moment, so components that read the time while they
 * render (`Date.now()`, `new Date()`) show it and import as they are. Call it
 * once, at the top of mocks.tsx; a module that reads the time as it loads runs
 * before it.
 */
export function freezeClock(at: string) {
  const now = new Date(at).getTime();
  Date.now = () => now;
  globalThis.Date = new Proxy(Date, {
    construct: (RealDate, args) => Reflect.construct(RealDate, args.length ? args : [now]),
  });
}

// One picture of an option, with its arrow kept beside it. A click opens it full screen.
function FrameView({
  frame,
  caption,
  arrow,
  onExpand,
}: {
  frame: Frame;
  caption: string;
  arrow: boolean;
  onExpand: (size: Size) => void;
}) {
  const canvas = useRef<HTMLDivElement>(null);
  const style =
    frame.size && screenStyle(frame.size, Math.min(1, SCREEN_MAX[0] / frame.size[0], SCREEN_MAX[1] / frame.size[1]));
  return (
    <div className="mk-step">
      <figure
        className="mk-frame"
        onClick={() => onExpand(frame.size ?? [canvas.current!.offsetWidth, canvas.current!.offsetHeight])}
      >
        {caption && <figcaption>{caption}</figcaption>}
        <div ref={canvas} className={frame.size ? "mk-canvas mk-screen" : "mk-canvas"} inert style={style}>
          {frame.node}
        </div>
      </figure>
      {arrow && <span className="mk-arrow">→</span>}
    </div>
  );
}

// A frame's box at its own size, shrunk by `zoom`. --mk-zoom keeps the Tap marker
// a constant size, and --mk-screen-h is the height viewport-height classes take
// inside a screen (kit.css).
function screenStyle([width, height]: Size, zoom = 1): Style {
  return { width, height, zoom, "--mk-zoom": zoom, "--mk-screen-h": `${height}px` };
}

function viewportSize(): Size {
  return [document.documentElement.clientWidth, document.documentElement.clientHeight];
}

// Renders the frame again at its own size, scaled with a transform to fit the
// space below the one-line label (at most 4x, so a small component stays a sensible size).
// Its layout stays the same. A click or Escape closes it.
function FullScreen({ frame, size: [width, height], id, label, onClose }: ExpandedFrame & { onClose: () => void }) {
  const labelSpace = 28; // 20px line plus an 8px gap.
  const [[vw, vh], setViewport] = useState(viewportSize);
  useEffect(() => {
    const resize = () => setViewport(viewportSize());
    addEventListener("resize", resize);
    return () => removeEventListener("resize", resize);
  }, []);
  const scale = Math.min(4, (vw * 0.95) / width, ((vh - labelSpace) * 0.95) / height);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose]);
  // The page's own background (body's, else html's, else the browser default),
  // which a transparent frame shows through on the page.
  const background =
    [document.body, document.documentElement]
      .map((element) => getComputedStyle(element).backgroundColor)
      .find((color) => color !== "rgba(0, 0, 0, 0)") ?? "Canvas";
  return (
    <div className="mk-fullscreen" style={{ paddingTop: labelSpace }} onClick={onClose}>
      <div
        className="mk-fullscreen-label"
        style={{ left: (vw - width * scale) / 2, top: (vh - height * scale - labelSpace) / 2 }}
        title={`${id} ${label}`}
      >
        <b>{id}</b> <span>{label}</span>
      </div>
      <div
        className={frame.size ? "mk-canvas mk-screen" : "mk-canvas"}
        inert
        style={{ ...screenStyle([width, height]), flex: "none", transform: `scale(${scale})`, background }}
      >
        {frame.node}
      </div>
    </div>
  );
}
