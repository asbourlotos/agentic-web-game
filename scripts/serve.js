import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const mime={html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml'};
const games={'lantern-garden':['index.html','style.css','app.js','engine.js','levels.js','progress.js'],'vanta-mile':['index.html','style.css','app.js','drive.js','render.js','audio.js']};
const routes=new Map([['/','index.html'],...['index.html','shelf.css','art/lantern-garden.svg','art/vanta-mile.svg','Aftershift.html','VantaMile.html'].map(f=>['/'+f,f])]);
for(const [slug,assets] of Object.entries(games)){
 const dir='games/'+slug+'/';
 routes.set('/'+dir,dir+'index.html');
 for(const asset of assets)routes.set('/'+dir+asset,dir+asset);
}
for(const [route,file] of [...routes])if(!["Aftershift.html","VantaMile.html"].includes(file)&&!file.endsWith(".js")&&file.split("/").at(-1)!=="style.css")routes.set("/portable"+route,"portable/"+file);
const flag=name=>{const i=process.argv.indexOf(name);return i===-1?undefined:process.argv[i+1];};
const host=flag('--host')||process.env.HOST||'127.0.0.1',port=Number(flag('--port')||process.env.PORT||4173);
createServer(async(req,res)=>{
 const file=routes.get(req.url?.split('?')[0]);
 if(!file||!['GET','HEAD'].includes(req.method)){res.writeHead(404).end('Not found');return;}
 try{
  const data=await readFile(new URL('../dist/'+file,import.meta.url));
  res.writeHead(200,{'Content-Type':mime[file.split('.').at(-1)]+'; charset=utf-8','Cache-Control':'no-store'});
  res.end(req.method==='HEAD'?undefined:data);
 }catch{res.writeHead(503).end('Run npm run build first.');}
}).listen(port,host,()=>console.log(`Local: http://localhost:${port}`));
