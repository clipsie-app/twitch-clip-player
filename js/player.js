// What OBS shows. Plays a channel's clips one after the other through Twitch's own clip player, or waits for "!so name"
// in the public chat, which is read without an account. The settings come from the address, see README.md.
import { CLIPS, channelOf, order, shoutout } from './core.js';

const $ = (id) => document.getElementById(id);
const q = new URLSearchParams(location.search);
const channel = channelOf(q.get('c') || '');
const days = q.get('d') || '0';
const how = q.get('o') || (q.has('list') ? 'list' : 'random');
const silent = q.has('preview'); // on the settings page
const wait = (seconds) => new Promise((done) => setTimeout(done, seconds * 1000));

async function find(name, span) {
  try {
    const r = await fetch(q.has('list') ? 'clips.json' : `${CLIPS}?channel=${name}&days=${span}`);
    return r.ok ? await r.json() : null;
  } catch (_) { return null; }
}

async function play(clip, strong, soft) {
  const f = document.createElement('iframe');
  f.allow = 'autoplay';
  f.src = `https://clips.twitch.tv/embed?clip=${encodeURIComponent(clip.id)}&parent=${location.hostname}&autoplay=true&muted=${silent}`;
  const loaded = new Promise((done) => { f.onload = done; });
  document.body.classList.add('on'); // seen first, then loaded: Twitch's player doesn't run in a hidden or fading box
  $('video').replaceChildren(f);
  $('strong').textContent = strong;
  $('soft').textContent = soft;
  await Promise.race([loaded, wait(15)]);
  await wait(clip.seconds + 1.2); // the player needs about a second to start; much later its end screen would show
}

async function clear() {
  document.body.classList.add('off');
  await wait(0.4);
  document.body.classList.remove('on', 'off');
  $('video').replaceChildren();
}

async function breakScreen() {
  let last = '';
  for (;;) {
    const got = await find(channel, days);
    if (!got || !got.clips.length) { await clear(); await wait(60); continue; }
    for (const clip of order(got.clips, how, last)) {
      last = clip.id;
      await play(clip, clip.title || '', clip.by ? `Clipped by ${clip.by}` : '');
    }
  }
}

const queue = [];

async function shoutouts() {
  for (;;) {
    if (!queue.length) { await wait(0.3); continue; }
    const name = queue.shift();
    let got = await find(name, 90);
    if (got && !got.clips.length) got = await find(name, 0);
    if (!got || !got.clips.length) continue;
    const clip = order(got.clips.slice(0, 20), 'random')[0];
    await play(clip, `twitch.tv/${got.channel}`, clip.title);
    await clear();
  }
}

function readChat() {
  const ws = new WebSocket('wss://irc-ws.chat.twitch.tv:443');
  let last = Date.now();
  const alive = setInterval(() => { if (Date.now() - last > 11 * 60000) ws.close(); }, 30000); // Twitch pings every few minutes
  ws.onopen = () => {
    ws.send('CAP REQ :twitch.tv/tags');
    ws.send('NICK justinfan' + (10000 + Math.floor(Math.random() * 80000))); // Twitch's name for reading without an account
    ws.send('JOIN #' + channel);
  };
  ws.onmessage = (e) => {
    last = Date.now();
    for (const line of e.data.split('\r\n')) {
      if (line.startsWith('PING')) { ws.send('PONG :tmi.twitch.tv'); continue; }
      const name = shoutout(line);
      if (name && queue.length < 5 && !queue.includes(name)) queue.push(name);
    }
  };
  ws.onclose = () => { clearInterval(alive); setTimeout(readChat, 5000); };
}

if (channel && q.get('m') === 'so') { readChat(); shoutouts(); }
else if (channel || q.has('list')) breakScreen();
