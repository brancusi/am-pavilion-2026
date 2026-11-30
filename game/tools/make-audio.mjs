// THE STUDIO's sound: generate what game/audio/sounds.json lists with the ElevenLabs CLI, once, and make it
// web-ready with ffmpeg. `npm run game:audio` (or node game/tools/make-audio.mjs [ids…]). Needs `elevenlabs` signed in
// (ELEVENLABS_API_KEY or `elevenlabs auth login`) and ffmpeg. Raw downloads stay in game/audio/raw/ (ignored by git);
// the game plays game/audio/<id>.mp3. A file that exists is skipped: delete it to make it again.
//
// Loudness: every file is brought to the integrated loudness in its `gain` (LUFS) by one static gain (measured with
// loudnorm, then a limiter for peaks), so loops stay seamless. One-shots and chatter are trimmed of silence and mono.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const dir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../audio');
const raw = path.join(dir, 'raw');
fs.mkdirSync(raw, { recursive: true });
const S = JSON.parse(fs.readFileSync(path.join(dir, 'sounds.json'), 'utf8'));
const only = process.argv.slice(2);
const want = id => !only.length || only.includes(id);
const run = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }).toString();
const el = (args, json, out, intent) => run('elevenlabs', [...args, '--json', JSON.stringify(json), '-o', out, '--intent', intent]);

// ffmpeg prints the loudnorm report on stderr; capture it.
const measure = (src, af) => spawnSync('ffmpeg', ['-hide_banner', '-i', src, '-af', af, '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
function finish2(src, out, o) {
  const pre = o.trim ? 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,' : '';
  // Measure (padded, so a short click still gets a reading), then apply one static gain: loops stay seamless.
  const r = measure(src, `${pre}apad=pad_dur=0.6,loudnorm=I=${o.gain}:TP=-2:print_format=json`);
  const j = JSON.parse(r.slice(r.lastIndexOf('{'), r.lastIndexOf('}') + 1));
  const db = Number.isFinite(+j.input_i) ? Math.min(24, o.gain - +j.input_i) : 0;
  run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', src, '-af', `${pre}volume=${db.toFixed(2)}dB,alimiter=limit=0.89:level=false`, '-ar', '44100', '-ac', o.mono ? '1' : '2', '-b:a', `${o.kbps}k`, out]);
}
const done = [];
for (const s of S.sfx) {
  const out = path.join(dir, s.id + '.mp3'), src = path.join(raw, s.id + '.mp3');
  if (!want(s.id) || fs.existsSync(out)) continue;
  if (!fs.existsSync(src)) el(['text-to-sound-effects', 'convert'], { text: s.text, duration_seconds: s.seconds, loop: !!s.loop, prompt_influence: 0.5, model_id: 'eleven_text_to_sound_v2' }, src, 'sound effect for a browser game set in Venice');
  finish2(src, out, { gain: s.gain, mono: !s.loop, trim: !s.loop, kbps: s.loop ? 96 : 64 });
  done.push(s.id);
}
const C = S.chatter;
C.voices.forEach(([voice, kind], v) => {
  for (let k = 0; k < 3; k++) {
    const id = `chat-${v}${k}`, line = C.lines[(v * 2 + k * 5) % C.lines.length];
    const out = path.join(dir, id + '.mp3'), src = path.join(raw, id + '.mp3');
    if (!want(id) && !want('chatter') || fs.existsSync(out)) continue;
    if (!fs.existsSync(src)) el(['text-to-speech', 'convert', '--params', JSON.stringify({ voice_id: voice })], { text: line, model_id: C.model, voice_settings: { stability: 0.3, similarity_boost: 0.6, style: 0.5, speed: 1.1 } }, src, 'nonsense crowd chatter for a browser game, deliberately unintelligible');
    finish2(src, out, { gain: -19, mono: true, trim: true, kbps: 48 });
    done.push(id + ' (' + kind + ')');
  }
});
for (const m of S.music) {
  const out = path.join(dir, m.id + '.mp3'), src = path.join(raw, m.id + '.mp3');
  if (!want(m.id) || fs.existsSync(out)) continue;
  if (!fs.existsSync(src)) el(['music', 'compose'], { prompt: m.prompt, music_length_ms: m.ms, force_instrumental: true }, src, 'background music for a browser game set in Venice');
  finish2(src, out, { gain: m.gain, mono: false, trim: false, kbps: 112 });
  done.push(m.id);
}
console.log(done.length ? 'made: ' + done.join(', ') : 'nothing to make');
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.mp3')).sort()) {
  const d = run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(dir, f)]).trim();
  console.log(f.padEnd(20), (+d).toFixed(2) + 's', (fs.statSync(path.join(dir, f)).size / 1024).toFixed(0) + ' KB');
}
