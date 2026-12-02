import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(fileURLToPath(new URL('./game', import.meta.url)));
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.css':'text/css'};
const port = Number(process.argv[process.argv.indexOf('--port')+1]) || 8080;
createServer((req,res)=>{try{const u=new URL(req.url??'/',`http://localhost:${port}`);let p=decodeURIComponent(u.pathname);if(p.endsWith('/'))p+='index.html';const file=resolve(join(root,p));if(file!==root&&!file.startsWith(root+sep)){res.writeHead(403);res.end();return}const st=statSync(file);res.writeHead(200,{'content-type':mime[extname(file)]??'application/octet-stream','content-length':st.size});createReadStream(file).pipe(res);}catch{res.writeHead(404);res.end('not found');}}).listen(port,()=>console.log(`Neon Apex Circuit on http://localhost:${port}/`));
