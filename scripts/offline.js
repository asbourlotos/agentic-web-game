import {readFile,writeFile} from 'node:fs/promises';
const [html,css,engine,levels,progress,app]=await Promise.all(['index.html','style.css','engine.js','levels.js','progress.js','app.js'].map(file=>readFile(new URL('../src/'+file,import.meta.url),'utf8')));
const js=[engine,levels,progress,app].map(code=>code.replace(/^import .*;\r?$/gm,'').replace(/^export /gm,'')).join('\n');
if(/<\/script/i.test(js))throw new Error('Inline script terminator unexpected.');
const bundle=html.replace('<link rel="stylesheet" href="./style.css">',()=>`<style>${css}</style>`).replace('<script type="module" src="./app.js"></script>',()=>`<script type="module">\n${js}\n</script>`);
await writeFile(new URL('../dist/Aftershift.html',import.meta.url),bundle);
