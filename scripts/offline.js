import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
const source=new URL('../src/',import.meta.url), out=new URL('../dist/',import.meta.url);
const portable=new URL('portable/',out);
const games=[
 {slug:'lantern-garden',file:'Aftershift.html',scripts:['engine.js','levels.js','progress.js','app.js']},
 {slug:'vanta-mile',file:'VantaMile.html',scripts:['drive.js','render.js','audio.js','app.js']}
];
await mkdir(portable,{recursive:true});
await Promise.all(['index.html','shelf.css','art'].map(file=>cp(new URL(file,source),new URL(file,portable),{recursive:true})));
for(const {slug,file,scripts} of games){
 const game=new URL(`games/${slug}/`,source), target=new URL(`games/${slug}/`,portable);
 const readGame=name=>readFile(new URL(name,game),'utf8');
 const [html,css,...modules]=await Promise.all(['index.html','style.css',...scripts].map(readGame));
 const js=modules.map(code=>code.replace(/^import .*;\r?$/gm,'').replace(/^export /gm,'')).join('\n');
 if(/<\/script/i.test(js))throw new Error(`Inline script terminator in ${slug}`);
 const bundle=html.replace('<link rel="stylesheet" href="./style.css">',()=>`<style>${css}</style>`).replace('<script type="module" src="./app.js"></script>',()=>`<script type="module">\n${js}\n</script>`);
 // A standalone game has no shelf; the portable edition retains both directions.
 const standalone=bundle.replace(/^.*class="shelf-link".*\r?\n/m,'');
 await writeFile(new URL(file,out),standalone);
 await mkdir(target,{recursive:true});
 await writeFile(new URL('index.html',target),bundle);
}
console.log('Standalone games are in dist/. Open dist/portable/index.html for the offline shelf.');
