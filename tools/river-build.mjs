import {build} from 'esbuild';
import sharp from 'sharp';
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const dev=process.argv[2]==='debug';
const {version}=JSON.parse(await readFile('package.json','utf8'));
const out=dev?'tmp/river.html':'dist/梦隙之书-渡河试玩.html';
const assets={};
for(const id of ['riverSky','riverNight','riverWillow','riverPine','riverActors','bronze','plaster','timber','pave','flowers','pages','bark','sakura','wisteria','moss','blooms','fern','canopy']){
  const folder=['pages','bark','sakura','wisteria','moss','blooms','fern','canopy'].includes(id)?'':'folio/';
  const file='assets/'+folder+id+'.png';
  const cache='tmp/maps/'+folder+id+'.webp';
  const ok=await stat(cache).catch(()=>null);
  let data;
  if(ok&&ok.mtimeMs>(await stat(file)).mtimeMs)data=await readFile(cache);
  else{
    await mkdir('tmp/maps/'+folder,{recursive:true});
    data=await sharp(file).webp({quality:id==='pages'?94:91,effort:4,alphaQuality:94}).toBuffer();
    await writeFile(cache,data);
  }
  assets[id]='data:image/webp;base64,'+data.toString('base64');
}
const {outputFiles}=await build({entryPoints:['src/river-preview.js'],bundle:true,format:'iife',platform:'browser',target:'es2020',
  define:{__TEST__:String(dev)},minify:!dev,charset:'utf8',write:false,legalComments:'none'});
const css=await readFile('src/river.css','utf8');
const license=await readFile('node_modules/three/LICENSE','utf8');
const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>梦隙之书 · 渡河 | v${version}</title>
<style>*{box-sizing:border-box}body{margin:0;overflow:hidden;background:#102633;color:#fff3d7;font-family:"Microsoft YaHei",sans-serif}#world{position:fixed;inset:0;display:block;width:100%;height:100%}#loading{position:absolute;top:45%;width:100%;text-align:center;letter-spacing:.22em}button{border:0;background:none;font:inherit;color:inherit;cursor:pointer}
${css}</style><body><canvas id="world"></canvas><div id="loading">正在展开画卷…</div>
<script>/* Three.js ${license} */
const GAME_ART=${JSON.stringify(assets)};
${outputFiles[0].text.replaceAll('</script','<\\/script')}</script></body></html>`;
await mkdir(dev?'tmp':'dist',{recursive:true});await writeFile(out,html);
console.log(out,(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB');