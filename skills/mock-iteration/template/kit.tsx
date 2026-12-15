// The living page's structure. A session describes its surfaces as data, and
// the kit derives everything kept in sync by hand before: frame labels (2C.1),
// arrows between steps, the Decisions table, and each surface's Decided/Open tag.
import { type MouseEvent, type ReactNode, useEffect, useState } from "react";

export type Frame = {
  node: ReactNode;
  /** Shown after the frame's label: "Step 1: tap a Room", or a state such as "Loading". */
  caption?: string;
  /** A step in an ordered flow. Consecutive steps get an arrow between them. */
  step?: boolean;
  /** Render inside a box of this size, for screens laid out against a viewport. */
  size?: readonly [width: number, height: number];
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

// Sized frames show at most this wide on the page; full screen shows them whole.
const SIZED_FRAME_MAX = 420;

type Expanded = { frame: Frame; width: number; height: number };

export function MockPage({ title, focus, surfaces }: Session) {
  const [open, setOpen] = useState(() => new Set([focus]));
  const [expanded, setExpanded] = useState<Expanded | null>(null);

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
      <h1>{title}</h1>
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
            const locked = surface.options.find((o) => o.id === surface.locked);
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
        <details key={surface.n} open={open.has(surface.n)}>
          <summary onClick={(event) => toggle(surface.n, event)}>
            {surfaceLabel(surface)} <Tag decided={surface.locked !== undefined} />
          </summary>
          <div className="mk-options">
            {surface.options.map((option) => (
              <section key={option.id} className="mk-option">
                <h3>
                  Option {option.id} - {option.title}
                </h3>
                <div className="mk-frames">
                  {option.frames.map((frame, i) => (
                    <FrameView
                      key={i}
                      frame={frame}
                      label={option.frames.length > 1 ? `${option.id}.${i + 1}` : undefined}
                      arrow={!!frame.step && !!option.frames[i + 1]?.step}
                      onExpand={setExpanded}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </details>
      ))}
      {expanded && <FullScreen {...expanded} onClose={() => setExpanded(null)} />}
    </main>
  );
}

const surfaceLabel = (surface: Surface) => `Surface ${surface.n}: ${surface.title}`;

function Tag({ decided }: { decided: boolean }) {
  return <span className={decided ? "mk-tag mk-decided" : "mk-tag mk-open"}>{decided ? "Decided" : "Open"}</span>;
}

// One picture of an option. Frames are inert: a click opens it full screen.
function FrameView({
  frame,
  label,
  arrow,
  onExpand,
}: {
  frame: Frame;
  label?: string;
  arrow: boolean;
  onExpand: (expanded: Expanded) => void;
}) {
  const caption = [label, frame.caption].filter(Boolean).join(" ");
  const zoom = frame.size ? Math.min(1, SIZED_FRAME_MAX / frame.size[0]) : 1;
  return (
    <>
      <figure
        className="mk-frame"
        onClick={(event) => {
          const box = event.currentTarget.querySelector(".mk-canvas")!.getBoundingClientRect();
          const [width, height] = frame.size ?? [box.width, box.height];
          onExpand({ frame, width, height });
        }}
      >
        {caption && <figcaption>{caption}</figcaption>}
        <div className="mk-canvas" inert style={frame.size && { width: frame.size[0], height: frame.size[1], zoom }}>
          {frame.node}
        </div>
      </figure>
      {arrow && <span className="mk-arrow">→</span>}
    </>
  );
}

// Renders the frame again at its own size, scaled with a transform to fit the
// screen, so its layout is exactly what the page shows. A click or Escape closes it.
function FullScreen({ frame, width, height, onClose }: Expanded & { onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose]);
  const scale = Math.min((innerWidth * 0.95) / width, (innerHeight * 0.95) / height);
  return (
    <div className="mk-fullscreen" onClick={onClose}>
      <div inert style={{ width, height, flex: "none", transform: `scale(${scale})` }}>
        {frame.node}
      </div>
    </div>
  );
}
