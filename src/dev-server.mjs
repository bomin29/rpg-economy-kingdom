import { createServer } from 'node:http';
import { readFile,writeFile,mkdir,rename } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { makeHandler } from './api.mjs';
const dir=resolve('data');await mkdir(dir,{recursive:true});
const store={
 async getWithMetadata(key){try{return JSON.parse(await readFile(join(dir,key+'.json'),'utf8'))}catch(e){if(e.code==='ENOENT')return null;throw e}},
 async setJSON(key,data,options){let release;const prev=queue;queue=new Promise(r=>release=r);await prev;try{const current=await this.getWithMetadata(key);if(options.onlyIfNew&&current||options.onlyIfMatch&&current?.etag!==options.onlyIfMatch)return {modified:false};const path=join(dir,key+'.json');const tmp=path+'.tmp';await writeFile(tmp,JSON.stringify({etag:randomUUID(),data}),{mode:0o600});await rename(tmp,path);return {modified:true}}finally{release()}}
};let queue=Promise.resolve();
const api=makeHandler(store);
const root=resolve('public');
createServer(async(req,res)=>{
 try{
 const path=new URL(req.url,'http://localhost').pathname;
 if(path==='/api/kingdom'){
  let body='';for await(const chunk of req){body+=chunk;if(body.length>12000){res.writeHead(413);res.end();return}}
  const response=await api(new Request('http://localhost/api/kingdom',{method:req.method,headers:req.headers,body:req.method==='POST'?body:undefined}));
  res.writeHead(response.status,Object.fromEntries(response.headers));res.end(await response.text());return;
 }
 const file=resolve(root,'.'+(path==='/'?'/index.html':path));if(!file.startsWith(root+'/')){res.writeHead(403);res.end();return}
 const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp'};
 const body=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file)]??'application/octet-stream','Cache-Control':'no-store'});res.end(body);
 }catch{res.writeHead(404);res.end('Not found')}
}).listen(Number(process.env.PORT)||8787,'0.0.0.0',()=>console.log('Development server: http://localhost:'+(process.env.PORT||8787)));
