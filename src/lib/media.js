export async function mediaRequest(route, { file, url, key, model, signal }) {
  let body, headers = {};
  if (file) { body = new FormData(); body.append('file', file, file.name); if(model)body.append('model',model); headers['x-qzal-ai-key'] = key?.trim() || ''; }
  else { body = JSON.stringify({ url }); headers['Content-Type'] = 'application/json'; }
  let response; try { response = await fetch(`/api/${route}`, { method: 'POST', headers, body, signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(60000)]) : AbortSignal.timeout(60000) }); } catch(e) { if(e.name==='AbortError')throw e;throw new Error('The media service could not be reached or timed out. Try again.'); }
  let data; try { data = JSON.parse(await response.text()); } catch { throw new Error(`The media endpoint returned a webpage (HTTP ${response.status}). This deployment must include /api/${route}.`); }
  if (!response.ok) throw new Error(data.error || 'Could not import this material.');
  return data;
}
