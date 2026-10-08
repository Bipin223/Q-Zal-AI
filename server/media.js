import { AIError, providerRequest } from './ai.js';
export async function transcribe(form, suppliedKey) {
  const key = typeof suppliedKey === 'string' ? suppliedKey.trim() : '';
  if (!key) throw new AIError('Add a Groq API key in Settings to transcribe audio.', 400, 'KEY_REQUIRED');
  const file = form.get('file');
  if (!file || typeof file.arrayBuffer !== 'function' || !file.size) throw new AIError('Choose an audio recording first.');
  if (file.size > 25 * 1024 * 1024) throw new AIError('Audio must be under 25 MB.', 413, 'FILE_TOO_LARGE');
  if (!/\.(mp3|mp4|mpeg|mpga|m4a|wav|webm|ogg|flac)$/i.test(file.name)) throw new AIError('Use MP3, M4A, WAV, WebM, OGG, FLAC or MP4 audio.');
  const model=form.get('model');
  if(typeof model!=='string'||!/^[\w./-]{1,120}$/.test(model)||!/whisper|transcri/i.test(model))throw new AIError('Select a discovered Groq transcription model in Settings first.',400,'INVALID_MODEL');
  const body = new FormData(); body.append('file', file, file.name); body.append('model', model); body.append('response_format', 'json');
  const data = await providerRequest('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: `Bearer ${key}` }, body }, 'Groq');
  if (!data.text?.trim()) throw new AIError('No speech was detected in this recording. Try a clearer recording.', 422, 'NO_SPEECH');
  return { text: data.text };
}
export function videoId(value) {
  let url; try { url = new URL(value); } catch { throw new AIError('Enter a valid YouTube video URL.'); }
  if (url.protocol !== 'https:' || !['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'].includes(url.hostname)) throw new AIError('Use an HTTPS YouTube video URL.');
  const id = url.hostname === 'youtu.be' ? url.pathname.split('/')[1] : url.pathname === '/watch' ? url.searchParams.get('v') : /^\/(shorts|embed)\//.test(url.pathname) ? url.pathname.split('/')[2] : '';
  if (!/^[\w-]{11}$/.test(id || '')) throw new AIError('This link does not identify a YouTube video.');
  return id;
}
function decodeEntities(text) { return text.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>'); }
export async function youtubeTranscript(value) {
  const id = videoId(value);
  // Only fixed YouTube hosts are fetched; no arbitrary URL/proxy or private-video access.
  let html;
  try { const response = await fetch(`https://www.youtube.com/watch?v=${id}`, { signal: AbortSignal.timeout(15000), headers: { 'Accept-Language': 'en-US,en;q=0.9' }, redirect: 'error' }); if (!response.ok) throw new Error(); html = await response.text(); } catch { throw new AIError('Could not reach this video. Paste its transcript below instead.', 422, 'CAPTIONS_UNAVAILABLE'); }
  const match = html.match(/"captionTracks":(\[.*?\])/s);
  let tracks; try { tracks = JSON.parse(match?.[1] || '[]'); } catch { tracks = []; }
  const track = tracks.find(t => t.languageCode === 'en' && t.kind !== 'asr') || tracks.find(t => t.languageCode?.startsWith('en')) || tracks[0];
  if (!track?.baseUrl) throw new AIError('Captions are unavailable to this server. Use YouTube’s Show transcript and paste the text below.', 422, 'CAPTIONS_UNAVAILABLE');
  const captionUrl = new URL(track.baseUrl);
  if (captionUrl.protocol !== 'https:' || !['www.youtube.com', 'youtube.com'].includes(captionUrl.hostname) || captionUrl.pathname !== '/api/timedtext') throw new AIError('This caption source is unsupported. Paste the transcript instead.', 422, 'CAPTIONS_UNAVAILABLE');
  let text;
  try { captionUrl.searchParams.set('fmt', 'json3'); const r = await fetch(captionUrl, { signal: AbortSignal.timeout(15000), redirect: 'error' }); if (!r.ok) throw new Error(); const data = await r.json(); text = data.events?.map(e => e.segs?.map(s => s.utf8 || '').join('') || '').join('\n').trim(); } catch { throw new AIError('YouTube did not return captions. Paste the transcript below instead.', 422, 'CAPTIONS_UNAVAILABLE'); }
  if (!text) throw new AIError('No caption text was found. Paste a transcript instead.', 422, 'CAPTIONS_UNAVAILABLE');
  const title = decodeEntities(html.match(/<meta name="title" content="([^"]+)"/)?.[1] || `YouTube study · ${id}`);
  return { text: text.slice(0, 200000), title, url: `https://www.youtube.com/watch?v=${id}` };
}
export async function readRequest(req, limit = 27 * 1024 * 1024) { let size = 0; const chunks = []; for await (const chunk of req) { size += chunk.length; if (size > limit) throw new AIError('This upload is too large.', 413, 'FILE_TOO_LARGE'); chunks.push(chunk); } return Buffer.concat(chunks); }
export async function audioForm(req) { const type = req.headers['content-type'] || ''; if (!type.startsWith('multipart/form-data;')) throw new AIError('Send an audio file as multipart/form-data.', 415); try { return await new Response(await readRequest(req), { headers: { 'Content-Type': type } }).formData(); } catch (error) { if (error instanceof AIError) throw error; throw new AIError('Could not read this audio upload. Try selecting the file again.'); } }
