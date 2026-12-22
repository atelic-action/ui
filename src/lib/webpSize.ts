/**
 * A WebP file's own width and height, read from its header, so the picture
 * cuts and their tests need no image library. Reads the three encodings a
 * WebP may carry: lossy (`VP8 `), lossless (`VP8L`), and extended (`VP8X`).
 * Anything else is not a WebP and reads as undefined.
 */
export function webpSize(bytes: Uint8Array): { width: number; height: number } | undefined {
	const text = (at: number, length: number) =>
		String.fromCharCode(...bytes.subarray(at, at + length));
	if (bytes.length < 30 || text(0, 4) !== "RIFF" || text(8, 4) !== "WEBP") return undefined;
	const chunk = text(12, 4);
	const u16 = (at: number) => bytes[at] | (bytes[at + 1] << 8);
	const u24 = (at: number) => bytes[at] | (bytes[at + 1] << 8) | (bytes[at + 2] << 16);
	if (chunk === "VP8X") return { width: 1 + u24(24), height: 1 + u24(27) };
	if (chunk === "VP8 ") return { width: u16(26) & 0x3fff, height: u16(28) & 0x3fff };
	if (chunk === "VP8L" && bytes[20] === 0x2f) {
		const [b0, b1, b2, b3] = [bytes[21], bytes[22], bytes[23], bytes[24]];
		return {
			width: 1 + (b0 | ((b1 & 0x3f) << 8)),
			height: 1 + ((b1 >> 6) | (b2 << 2) | ((b3 & 0x0f) << 10)),
		};
	}
	return undefined;
}
