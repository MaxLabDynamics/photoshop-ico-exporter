// Windows ICO directory followed by 32-bit DIBs with 1-bit transparency masks.
function encodeIco(frames) {
    const directorySize = 6 + 16 * frames.length;
    const layouts = frames.map(({ size }) => {
        const maskStride = Math.ceil(size / 32) * 4;
        return { maskStride, length: 40 + size * size * 4 + size * maskStride };
    });
    const buffer = new ArrayBuffer(
        directorySize + layouts.reduce((total, frame) => total + frame.length, 0)
    );
    const bytes = new Uint8Array(buffer);
    const view = new DataView(buffer);
    view.setUint16(2, 1, true);
    view.setUint16(4, frames.length, true);

    let offset = directorySize;
    for (let index = 0; index < frames.length; index++) {
        const { size, left, top, width, height, components, pixels } = frames[index];
        const { maskStride, length } = layouts[index];
        if (components !== 3 && components !== 4) {
            throw new Error("Photoshop did not return RGB pixels.");
        }
        const entry = 6 + index * 16;
        bytes[entry] = bytes[entry + 1] = size % 256;
        view.setUint16(entry + 4, 1, true);
        view.setUint16(entry + 6, 32, true);
        view.setUint32(entry + 8, length, true);
        view.setUint32(entry + 12, offset, true);

        view.setUint32(offset, 40, true);
        view.setInt32(offset + 4, size, true);
        view.setInt32(offset + 8, size * 2, true);
        view.setUint16(offset + 12, 1, true);
        view.setUint16(offset + 14, 32, true);

        const bitmap = offset + 40;
        const mask = bitmap + size * size * 4;
        for (let y = 0; y < size; y++) {
            const row = size - 1 - y;
            for (let x = 0; x < size; x++) {
                const dest = bitmap + (row * size + x) * 4;
                const inside = x >= left && x < left + width && y >= top && y < top + height;
                if (inside) {
                    const src = ((y - top) * width + x - left) * components;
                    bytes[dest] = pixels[src + 2];
                    bytes[dest + 1] = pixels[src + 1];
                    bytes[dest + 2] = pixels[src];
                    bytes[dest + 3] = components === 4 ? pixels[src + 3] : 255;
                }
                if (bytes[dest + 3] === 0) {
                    bytes[mask + row * maskStride + Math.floor(x / 8)] |= 128 >> (x % 8);
                }
            }
        }
        offset += length;
    }
    return buffer;
}

module.exports = { encodeIco };
