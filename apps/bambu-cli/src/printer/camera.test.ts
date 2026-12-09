import { describe, expect, it } from "vite-plus/test";
import { liveFrame } from "./camera.ts";

function frame(jpeg: string): Buffer {
  const header = Buffer.alloc(16);
  header.writeUInt32LE(jpeg.length, 0);
  return Buffer.concat([header, Buffer.from(jpeg)]);
}

describe("liveFrame", () => {
  it("skips the cached first frame and returns the second", () => {
    const stream = Buffer.concat([frame("stale"), frame("live"), frame("later")]);
    expect(liveFrame(stream)?.toString()).toBe("live");
  });

  it("waits until the second frame has fully arrived", () => {
    const stream = Buffer.concat([frame("stale"), frame("live")]);
    expect(liveFrame(stream.subarray(0, stream.length - 1))).toBeUndefined();
  });

  it("rejects a header that cannot be a frame", () => {
    const header = Buffer.alloc(16);
    header.writeUInt32LE(0xffffffff, 0);
    expect(() => liveFrame(header)).toThrow(/byte frame/);
  });
});
