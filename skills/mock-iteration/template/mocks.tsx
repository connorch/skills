// This session's surfaces, options, and frames. Import the app's components
// (`~/components/...`) to reuse them as they are; copy one into this folder to
// change it. Wrap the page in whatever providers those components need.
import { freezeClock, MockPage, type Session, Tap } from "./kit";

// The moment every clock on the page shows.
freezeClock("2026-12-15T22:40");

const session = {
  title: "Device setup",
  focus: 2,
  surfaces: [
    {
      n: 1,
      title: "Status indicator",
      locked: "1B",
      options: [{ id: "1B", title: "header, right", frames: [{ node: <div>mock</div> }] }],
    },
    {
      n: 2,
      title: "Device modal",
      options: [
        {
          id: "2B",
          title: "bottom drawer",
          frames: [
            {
              caption: "Step 1: tap Add device",
              step: true,
              size: [390, 844],
              node: (
                <Tap>
                  <button>Add device</button>
                </Tap>
              ),
            },
            { caption: "Step 2: the drawer opens", step: true, size: [390, 844], node: <div>mock</div> },
          ],
        },
        {
          id: "2C",
          title: "inline panel",
          frames: [
            { caption: "Default", node: <div>mock</div> },
            { caption: "Loading", node: <div>mock</div> },
          ],
        },
      ],
    },
  ],
} satisfies Session;

export default function Mocks() {
  return <MockPage {...session} />;
}
