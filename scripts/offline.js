import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
const source=new URL('../src/',import.meta.url), out=new URL('../dist/',import.meta.url);
const game=new URL('games/lantern-garden/',source);
const readGame=file=>readFile(new URL(file,game),'utf8');
const [html,css,engine,levels,progress,app]=await Promise.all(['index.html','style.css','engine.js','levels.js','progress.js','app.js'].map(readGame));
const js=[engine,levels,progress,app].map(code=>code.replace(/^import .*;\r?$/gm,'').replace(/^export /gm,'')).join('\n');
if(/<\/script/i.test(js))throw new Error('Inline script terminator unexpected.');
const bundle=html.replace('<link rel="stylesheet" href="./style.css">',()=>`<style>${css}</style>`).replace('<script type="module" src="./app.js"></script>',()=>`<script type="module">\n${js}\n</script>`);
// A standalone download has no shelf; the multi-file portable edition keeps both directions working.
const standalone=bundle.replace(/^.*class="shelf-link".*\r?\n/m,'');
await writeFile(new URL('Aftershift.html',out),standalone);
const portable=new URL('portable/',out), portableGame=new URL('games/lantern-garden/',portable);
await mkdir(portableGame,{recursive:true});
await Promise.all(['index.html','shelf.css','art'].map(file=>cp(new URL(file,source),new URL(file,portable),{recursive:true})));
await writeFile(new URL('index.html',portableGame),bundle);
console.log('Standalone game: dist/Aftershift.html. Open dist/portable/index.html for the offline shelf.');
