import { build } from 'esbuild';
import sharp from 'sharp';
import { readFile,writeFile,mkdir,stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {keeperLines} from '../src/keeper-lines.js';

const root=fileURLToPath(new URL('..',import.meta.url));
process.chdir(root);
const mode=process.argv[2]||'release';
const gameVersion=JSON.parse(await readFile('package.json','utf8')).version;
const lab=mode==='lab';
const dev=mode!=='release';
const assets={};
await mkdir('tmp/maps',{recursive:true});
for (const name of ['pages','sky','rug','woodland','canopy','moss','bark','fern','blooms','soil','paradise','wisteria','sakura','roses','mosaic']){
  const file='assets/'+name+'.png',cache='tmp/maps/'+name+'.webp';
  const valid=await stat(cache).catch(()=>null);
  const webp=valid&&valid.mtimeMs>(await stat(file)).mtimeMs?await readFile(cache):await sharp(file)
    .webp({quality:name==='pages'?94:91,effort:4,alphaQuality:94}).toBuffer();
  if(!valid||valid.mtimeMs<=(await stat(file)).mtimeMs)await writeFile(cache,webp);
  assets[name]='data:image/webp;base64,'+webp.toString('base64');
}
// Embed the short mono takes in both builds. Decode only the line being played.
const voices={};
for(const id of Object.keys(keeperLines)){
  voices[id]=(await readFile('assets/keeper/'+id+'.ogg')).toString('base64');
}
const {outputFiles}=await build({
  entryPoints:[lab?'tmp/lab.js':'src/main.js'],
  bundle:true,format:'iife',platform:'browser',target:'es2020',
  charset:'utf8',minify:!dev,legalComments:'none',write:false,
  define:{ __TEST__:dev?'true':'false', __GAME_VERSION__:JSON.stringify(gameVersion) }
});
const js=outputFiles[0].text;
const css=lab?'body{margin:0;background:#161628}canvas{display:block}':await readFile('src/style.css','utf8');
const html=lab?'<!doctype html><meta charset="utf-8"><style>/*style*/</style><body><!--game--></body>':await readFile('src/shell.html','utf8');
const license=await readFile('node_modules/three/LICENSE','utf8');
const code='<script>\n/* Three.js\n'+license+'*/\nconst GAME_ART='+JSON.stringify(assets)+';\nconst KEEPER_VOICE='+JSON.stringify(voices)+';\n'+js.replaceAll('</script','<\\/script')+'\n</script>';
const output=html.replace('/*style*/',()=>css).replace('<!--game-->',()=>code);
if(dev)await mkdir('tmp',{recursive:true});
const dest=dev?'tmp/'+mode+'.html':'index.html';
await writeFile(dest,output);
console.log('Built '+path.resolve(dest)+'  '+(Buffer.byteLength(output)/1048576).toFixed(2)+' MiB');
