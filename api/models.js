import {listModels} from '../server/models.js';
import {errorResponse} from '../server/ai.js';
export default async function handler(req,res){res.setHeader('Cache-Control','no-store');if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});try{return res.status(200).json(await listModels(req.body?.provider,req.headers['x-qzal-ai-key']))}catch(error){const result=errorResponse(error);return res.status(result.status).json(result.body)}}
