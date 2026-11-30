const { app, core, imaging, constants } = require("photoshop");
const { entrypoints, storage } = require("uxp");
const { encodeIco } = require("./ico.js");

const sizes = [256, 128, 64, 48, 32, 24, 16];
let exporting = false;

async function renderIcons(source) {
    const frames = [];
    await core.executeAsModal(async (context) => {
        const copy = await source.duplicate("ICO Export Preview", true);
        await context.hostControl.registerAutoCloseDocument(copy.id);
        const longestSide = Math.max(copy.width, copy.height);
        const widthRatio = copy.width / longestSide;
        const heightRatio = copy.height / longestSide;

        for (const size of sizes) {
            const width = Math.max(1, Math.round(size * widthRatio));
            const height = Math.max(1, Math.round(size * heightRatio));
            if (copy.width !== width || copy.height !== height) {
                await copy.resizeImage(width, height, copy.resolution, constants.ResampleMethod.BICUBIC);
            }

            const { imageData, sourceBounds } = await imaging.getPixels({
                documentID: copy.id,
                sourceBounds: { left: 0, top: 0, right: width, bottom: height },
                componentSize: 8,
                colorSpace: "RGB",
                colorProfile: "sRGB IEC61966-2.1",
                applyAlpha: false
            });
            try {
                frames.push({
                    size,
                    left: Math.floor((size - width) / 2) + sourceBounds.left,
                    top: Math.floor((size - height) / 2) + sourceBounds.top,
                    width: imageData.width,
                    height: imageData.height,
                    components: imageData.components,
                    pixels: await imageData.getData({ chunky: true })
                });
            } finally {
                imageData.dispose();
            }
        }
    }, { commandName: "Export as ICO" });
    return frames;
}

async function exportIco() {
    if (exporting) return;
    exporting = true;
    try {
        if (!app.documents.length) {
            await app.showAlert("Open an image in Photoshop, then choose Export as ICO.");
            return;
        }
        const source = app.activeDocument;
        const stem = source.title.replace(/\.[^.]+$/, "").replace(/[<>:"/\\|?*]/g, "_");
        const frames = await renderIcons(source);
        const file = await storage.localFileSystem.getFileForSaving(
            (stem || "icon") + ".ico", { types: ["ico"] }
        );
        if (!file) return;
        if (!/\.ico$/i.test(file.name)) {
            await app.showAlert("Use a filename ending in .ico and run Export as ICO again.");
            return;
        }
        await file.write(encodeIco(frames), { format: storage.formats.binary });
    } catch (error) {
        await app.showAlert("Could not export ICO. " + (error.message || String(error)));
    } finally {
        exporting = false;
    }
}

entrypoints.setup({ commands: { exportIco } });
