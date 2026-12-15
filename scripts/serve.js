import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const files=new Map([['/',['index.html','text/html']],['/index.html',['index.html','text/html']],['/Aftershift.html',['Aftershift.html','text/html']],['/style.css',['style.css','text/css']],...['app','engine','levels','progress'].map(s=>[`/${s}.js`,[`${s}.js`,'text/javascript']])]);
const flag=name=>{const i=process.argv.indexOf(name);return i===-1?undefined:process.argv[i+1];};
const host=flag('--host')||process.env.HOST||'127.0.0.1',port=Number(flag('--port')||process.env.PORT||4173);
createServer(async(req,res)=>{
 const file=files.get(req.url?.split('?')[0]);
 if(!file||!['GET','HEAD'].includes(req.method)){res.writeHead(404).end('Not found');return;}
 try{const data=await readFile(new URL(file[0],new URL('../dist/',import.meta.url)));res.writeHead(200,{'Content-Type':file[1]+'; charset=utf-8','Cache-Control':'no-store'}).end(req.method==='HEAD'?undefined:data);}
 catch{res.writeHead(503).end('Run npm run build first.');}
}).listen(port,host,()=>console.log(`Local: http://localhost:${port}`));
