// Puts Google's vision files where two projects expect them. They are too large to keep in the repository.
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';

const PACKAGE = 'node_modules/@mediapipe/tasks-vision/', BAR = 'public/set-the-bar/vendor/', SEEN = 'public/seen-before/vendor/';
const MODELS = 'https://storage.googleapis.com/mediapipe-models/';
const models = [
  { to: `${BAR}person.tflite`, from: 'object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite', sha: '4b59100025bea1235a84c1038879a6cccc9f6c49f5e41144e91e74d99e780993' },
  { to: `${SEEN}photo.tflite`, from: 'image_embedder/mobilenet_v3_small/float32/1/mobilenet_v3_small.tflite', sha: 'bbbb4c51a55a53905af1daec995ca1aae355046f8839bb8c9f5ce9271394bc40' },
];
const matches = (bytes, sha) => createHash('sha256').update(bytes).digest('hex') === sha;

copyFileSync(`${PACKAGE}vision_bundle.mjs`, `${BAR}vision.mjs`);
for (const f of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']) copyFileSync(`${PACKAGE}wasm/${f}`, BAR + f);
for (const { to, from, sha } of models) {
  if (existsSync(to) && matches(readFileSync(to), sha)) continue;
  const reply = await fetch(MODELS + from);
  if (!reply.ok) throw new Error(`${reply.status} from ${MODELS}${from}`);
  const bytes = Buffer.from(await reply.arrayBuffer());
  if (!matches(bytes, sha)) throw new Error(`${from} is not the file these projects were tested with`);
  writeFileSync(to, bytes);
}
console.log('Vision files are ready');
