import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { run, AIError, errorResponse } from './server/ai.js';
import { listModels } from './server/models.js';
import { audioForm, transcribe, youtubeTranscript, readRequest } from './server/media.js';
function localAI() {
  function install(server) {
    server.middlewares.use('/api/models',async(req,res)=>{
      res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');
      try{if(req.method!=='POST')throw new AIError('Method not allowed',405);let data;try{data=JSON.parse((await readRequest(req,4096)).toString())}catch(error){if(error instanceof AIError)throw error;throw new AIError('Invalid JSON request.',400,'INVALID_JSON')}res.end(JSON.stringify(await listModels(data.provider,req.headers['x-qzal-ai-key'])));}
      catch(error){const result=errorResponse(error);res.statusCode=result.status;res.end(JSON.stringify(result.body));}
    });
    for (const route of ['transcribe', 'youtube']) server.middlewares.use(`/api/${route}`, async (req, res) => {
      res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store');
      try { if(req.method!=='POST') throw new AIError('Method not allowed',405);
        let body;if(route==='transcribe'){body=await transcribe(await audioForm(req),req.headers['x-qzal-ai-key']);}else{let data;try{data=JSON.parse((await readRequest(req,4096)).toString())}catch(error){if(error instanceof AIError)throw error;throw new AIError('Invalid JSON request.',400,'INVALID_JSON')}body=await youtubeTranscript(data.url);}
        res.end(JSON.stringify(body));
      } catch(error) { const result=errorResponse(error);res.statusCode=result.status;res.end(JSON.stringify(result.body)); }
    });
    server.middlewares.use('/api/ai', async (req, res) => {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Cache-Control', 'no-store');
      function send(status, body) { res.statusCode = status; res.end(JSON.stringify(body)); }
      if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return send(405, { error: 'Method not allowed', code: 'METHOD_NOT_ALLOWED' }); }
      try {
        if (!(req.headers['content-type'] || '').includes('application/json')) throw new AIError('Send an application/json request.', 415, 'INVALID_CONTENT_TYPE');
        let raw = ''; for await (const chunk of req) { raw += chunk; if (Buffer.byteLength(raw) > 1024 * 1024) throw new AIError('This request is too large. Use less study material.', 413, 'REQUEST_TOO_LARGE'); }
        let body; try { body = JSON.parse(raw || '{}'); } catch { throw new AIError('Invalid JSON request.', 400, 'INVALID_JSON'); }
        return send(200, { text: await run(body, req.headers['x-qzal-ai-key']) });
      } catch (error) { const response = errorResponse(error); return send(response.status, response.body); }
    });
  }
  return { name: 'qzal-local-ai', configureServer: install, configurePreviewServer: install };
}
export default defineConfig({ plugins: [react(), localAI()], server: { host: '127.0.0.1', port: 5173, strictPort: true, allowedHosts: true } });
