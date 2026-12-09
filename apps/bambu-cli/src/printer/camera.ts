// Frames from the camera stream on port 6000: each is a 16-byte header whose
// first 4 bytes are the JPEG size, then the JPEG.

// A camera frame is a JPEG of a few hundred KB; anything past this is not one.
const MAX_FRAME_BYTES = 16 * 1024 * 1024;

// The first frame on a new connection is whatever the camera captured the last
// time anything read it, which can be hours old (a finished print, a plate since
// removed). Frames after it are live.
const LIVE_FRAME = 1;

// The first live JPEG in what the stream has sent so far, or undefined until it
// has fully arrived. Throws on a header that cannot be a frame.
export function liveFrame(stream: Buffer): Buffer | undefined {
  let offset = 0;
  for (let index = 0; stream.length >= offset + 16; index++) {
    const size = stream.readUInt32LE(offset);
    if (size > MAX_FRAME_BYTES) throw new Error(`camera announced a ${size} byte frame`);
    const end = offset + 16 + size;
    if (stream.length < end) return undefined;
    if (index === LIVE_FRAME) return stream.subarray(offset + 16, end);
    offset = end;
  }
  return undefined;
}
