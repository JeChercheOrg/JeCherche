const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const sharp = require("sharp");
const ts = require("typescript");

const source = readFileSync(join(__dirname, "../lib/image-processing.server.ts"), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
}).outputText;
const exportsForTest = {};
vm.runInNewContext(compiled, {
  exports: exportsForTest,
  require: (name) => name === "server-only" ? {} : require(name),
});
const { processUploadedImage } = exportsForTest;

const formatCases = [["jpeg", "jpg"], ["png", "png"], ["webp", "webp"]];
const imageFile = (data, type) => new File([data], "untrusted-name.bin", { type });
const solidImage = (width, height) => sharp({
  create: { width, height, channels: 4, background: { r: 210, g: 15, b: 55, alpha: 0.5 } },
});

test("re-encodes JPEG, PNG and WebP without upscaling or losing transparency", async () => {
  for (const [format, extension] of formatCases) {
    const type = `image/${format}`;
    const bytes = await solidImage(36, 24).toFormat(format).toBuffer();
    const result = await processUploadedImage(imageFile(bytes, type));

    assert.equal(result.ok, true, format);
    assert.equal(result.contentType, type);
    assert.equal(result.extension, extension);
    const output = await sharp(result.data).metadata();
    assert.equal(output.format, format);
    assert.equal(output.width, 36);
    assert.equal(output.height, 24);
    if (format !== "jpeg") assert.equal(output.hasAlpha, true);
  }
});

test("applies EXIF orientation, fits within 1920 px, and removes GPS metadata", async () => {
  const blue = await sharp({
    create: { width: 1200, height: 1200, channels: 3, background: "blue" },
  }).png().toBuffer();
  const bytes = await sharp({
    create: { width: 2400, height: 1200, channels: 3, background: "red" },
  }).composite([{ input: blue, left: 1200, top: 0 }]).jpeg().withMetadata({ orientation: 6 }).withExifMerge({
    IFD3: { GPSLatitudeRef: "N", GPSLatitude: "48/1 51/1 24/1" },
  }).toBuffer();
  const original = await sharp(bytes).metadata();
  assert.equal(original.orientation, 6);
  assert.ok(original.exif.includes(Buffer.from([0x25, 0x88])) ||
    original.exif.includes(Buffer.from([0x88, 0x25])), "fixture contains a GPS IFD");

  const result = await processUploadedImage(imageFile(bytes, "image/jpeg"));

  assert.equal(result.ok, true);
  const output = await sharp(result.data).metadata();
  assert.equal(output.width, 960);
  assert.equal(output.height, 1920);
  assert.equal(output.exif, undefined);
  assert.equal(output.orientation, undefined);
  const pixelAt = (top) => sharp(result.data).extract({ left: 480, top, width: 1, height: 1 }).raw().toBuffer();
  const [top, bottom] = await Promise.all([pixelAt(100), pixelAt(1800)]);
  assert.ok(top[0] > 200 && top[2] < 30, "the left red half moved to the top");
  assert.ok(bottom[2] > 200 && bottom[0] < 30, "the right blue half moved to the bottom");
});

test("rejects empty files, type mismatches, unsupported formats and truncated payloads", async () => {
  const jpeg = await solidImage(36, 24).jpeg().toBuffer();
  const gif = await solidImage(36, 24).gif().toBuffer();
  const files = [
    imageFile(Buffer.alloc(0), "image/jpeg"),
    imageFile(jpeg, "image/png"),
    imageFile(gif, "image/gif"),
    imageFile(gif, "image/jpeg"),
    imageFile(jpeg.subarray(0, 3), "image/jpeg"),
  ];
  for (const [format] of formatCases) {
    const bytes = await solidImage(300, 240).toFormat(format).toBuffer();
    files.push(imageFile(bytes.subarray(0, -20), `image/${format}`));
    if (format === "png") files.push(imageFile(bytes.subarray(0, -1), "image/png"));
  }
  for (const file of files) {
    const result = await processUploadedImage(file);
    assert.equal(result.ok, false, `${file.type}, ${file.size} bytes`);
    assert.equal(result.reason, "invalid-image");
  }
});

test("rejects files over 5 MiB before reading and bounds decoded pixels independently", async () => {
  let wasRead = false;
  const oversized = {
    size: 5 * 1024 * 1024 + 1,
    type: "image/png",
    async arrayBuffer() {
      wasRead = true;
      throw new Error("Too large to read");
    },
  };
  assert.equal((await processUploadedImage(oversized)).reason, "file-too-large");
  assert.equal(wasRead, false);

  const bytes = await solidImage(5001, 5000).png().toBuffer();
  assert.ok(bytes.length < 5 * 1024 * 1024);
  const result = await processUploadedImage(imageFile(bytes, "image/png"));
  assert.equal(result.ok, false);
  assert.equal(result.reason, "invalid-image");
});
