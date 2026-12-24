import { build } from 'esbuild';
import sharp from 'sharp';
import { readFile,writeFile,mkdir,stat,readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { filmFile } from './feature-film.mjs';

const root=fileURLToPath(new URL('..',import.meta.url));
process.chdir(root);
const mode=process.argv[2]||'release';
const gameVersion=JSON.parse(await readFile('package.json','utf8')).version;
const lab=mode==='lab';
const preview=mode==='station';
const story=mode==='story';
const tour=mode==='tour'||story;
const dev=mode!=='release'&&!preview&&!tour;
const assets={};
await mkdir('tmp/maps',{recursive:true});
const paintings=(await readdir('assets/folio')).filter(f=>f.endsWith('.png')).sort().map(f=>'folio/'+f.slice(0,-4));
await mkdir('tmp/maps/folio',{recursive:true});
for (const name of [...paintings,'pages','sky','rug','woodland','canopy','moss','bark','fern','blooms','soil','paradise','wisteria','sakura','roses','mosaic']){
  const file='assets/'+name+'.png',cache='tmp/maps/'+name+'.webp';
  const valid=await stat(cache).catch(()=>null);
  const webp=valid&&valid.mtimeMs>(await stat(file)).mtimeMs?await readFile(cache):await sharp(file)
    .webp({quality:name==='pages'?94:91,effort:4,alphaQuality:94}).toBuffer();
  if(!valid||valid.mtimeMs<=(await stat(file)).mtimeMs)await writeFile(cache,webp);
  assets[path.basename(name)]='data:image/webp;base64,'+webp.toString('base64');
}
const {outputFiles}=await build({
  entryPoints:[lab?'tmp/lab.js':'src/main.js'],
  bundle:true,format:'iife',platform:'browser',target:'es2020',
  charset:'utf8',minify:!dev,legalComments:'none',write:false,
  define:{ __TEST__:dev?'true':'false', __STORY_PREVIEW__:String(story), __STATION_PREVIEW__:String(preview), __TOUR_PREVIEW__:String(tour), __GAME_VERSION__:JSON.stringify(gameVersion),
    __FEATURE_PATH__:JSON.stringify((dev?'../':'')+filmFile) }
});
const js=outputFiles[0].text;
const css=lab?'body{margin:0;background:#161628}canvas{display:block}':(await Promise.all(['style','folio','evidence','story-film','river'].map(name=>readFile('src/'+name+'.css','utf8')))).join('\n');
const extraCSS=story?await readFile('src/story-preview.css','utf8'):'';
const html=lab?'<!doctype html><meta charset="utf-8"><style>/*style*/</style><body><!--game--></body>':await readFile('src/shell.html','utf8');
const license=await readFile('node_modules/three/LICENSE','utf8');
const code='<script>\n/* Three.js\n'+license+'*/\nconst GAME_ART='+JSON.stringify(assets)+';\n'+js.replaceAll('</script','<\\/script')+'\n</script>';
const output=html.replace('/*style*/',()=>css+extraCSS).replace('<!--game-->',()=>code);
if(dev)await mkdir('tmp',{recursive:true});
if(preview||tour)await mkdir('dist',{recursive:true});
const dest=story?'dist/梦隙之书-v'+gameVersion+'-故事试玩.html':tour?'dist/梦隙之书-全关卡试玩.html':preview?'dist/梦隙之书-第二关试玩.html':dev?'tmp/'+mode+'.html':'index.html';
await writeFile(dest,output);
console.log('Built '+path.resolve(dest)+'  '+(Buffer.byteLength(output)/1048576).toFixed(2)+' MiB');