import {readFile,writeFile,mkdir,readdir,copyFile,stat} from 'node:fs/promises';
import {homedir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import * as re from 'resedit';
import sharp from 'sharp';
import {copyFilm} from './feature-film.mjs';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const version='45.5.0';
const archiveName='electron-v'+version+'-win32-x64.zip';
const input='tmp/desktop',stage='tmp/win-x64',target=join(stage,'resources/app');
const name='梦隙之书';
const game=JSON.parse(await readFile('package.json','utf8'));
const parts=game.version.split('.').map(Number);
if(!/^\d+\.\d+\.\d+$/.test(game.version)||parts.some(v=>v>65535))throw Error('Expected a three-part Windows application version');
for(const dir of [input,stage,target,'dist',join(stage,'locales')])await mkdir(dir,{recursive:true});
await writeFile('tmp/version.nsh','!define GAME_VERSION "'+game.version+'"\r\n!define GAME_VERSION_QUAD "'+game.version+'.0"\r\n');

async function locate(){
  if(process.env.REVERIE_ELECTRON_ZIP)return resolve(process.env.REVERIE_ELECTRON_ZIP);
  for(const dir of [process.env.LOCALAPPDATA,join(homedir(),'AppData/Local')].filter(Boolean)){
    const cache=join(dir,'electron/Cache');
    for(const d of await readdir(cache).catch(()=>[])){
      const p=join(cache,d,archiveName);
      if(await stat(p).then(s=>s.isFile()).catch(()=>false))return p;
    }
  }
  throw Error('Set REVERIE_ELECTRON_ZIP to the official '+archiveName+' archive.');
}
const zip=await locate();
const hash=createHash('sha256').update(await readFile(zip)).digest('hex');
if(hash!=='20155c8b8aa5b1f575f3757bdf21490e0bac2f19a65a26ce9ba99bcf9f2c69bd')throw Error('Unexpected runtime archive, verify the pinned Electron version.');
execFileSync('tar.exe',['-xf',zip,'-C',input,'--exclude=resources/default_app.asar']);
for(const item of await readdir(input,{withFileTypes:true})){
  if(item.isFile() && item.name!=='electron.exe')await copyFile(join(input,item.name),join(stage,item.name));
}
for(const locale of ['en-US','zh-CN','zh-TW'])await copyFile(join(input,'locales',locale+'.pak'),join(stage,'locales',locale+'.pak'));

const sizes=[16,24,32,48,64,128,256];
const bitmaps=await Promise.all(sizes.map(size=>sharp('desktop/icon.svg',{density:192}).resize(size,size).ensureAlpha().png().toBuffer()));
const hdr=Buffer.alloc(6+16*bitmaps.length);
hdr.writeUInt16LE(1,2);hdr.writeUInt16LE(bitmaps.length,4);
let dataAt=hdr.length;
for(let i=0;i<sizes.length;i++){
  const addr=6+i*16;
  hdr[addr]=hdr[addr+1]=sizes[i]%256;
  hdr.writeUInt16LE(1,addr+4);
  hdr.writeUInt16LE(32,addr+6);
  hdr.writeUInt32LE(bitmaps[i].length,addr+8);
  hdr.writeUInt32LE(dataAt,addr+12);dataAt+=bitmaps[i].length;
}
const ico=Buffer.concat([hdr,...bitmaps]);
await writeFile(join(target,'game.ico'),ico);
const exe=re.NtExecutable.from(await readFile(join(input,'electron.exe')));
const res=re.NtExecutableResource.from(exe);
const icons=re.Data.IconFile.from(ico).icons.map(i=>i.data);
for(const group of re.Resource.IconGroupEntry.fromEntries(res.entries))
  re.Resource.IconGroupEntry.replaceIconsForResource(res.entries,group.id,group.lang,icons);
for(const info of re.Resource.VersionInfo.fromEntries(res.entries)){
  info.setFileVersion(...parts,0,1033);
  info.setProductVersion(...parts,0,1033);
  for(const loc of info.getAllLanguagesForStringValues())info.setStringValues(loc,{
    FileDescription:name+' · 第一人称解谜冒险',ProductName:name,
    OriginalFilename:name+'.exe',InternalName:'BookOfReverie',CompanyName:'Book of Reverie',
    LegalCopyright:'梦隙之书 · Electron and Chromium notices included'
  });
  info.outputToResourceEntries(res.entries);
}
res.outputResource(exe);
await writeFile(join(stage,name+'.exe'),Buffer.from(exe.generate()));
for(const file of ['main.cjs','preload.cjs','updates.cjs','github.cjs','repository.json','film.cjs'])await copyFile(join('desktop',file),join(target,file));
const desktopMeta=JSON.parse(await readFile('desktop/package.json','utf8'));
await writeFile(join(target,'package.json'),JSON.stringify({...desktopMeta,version:game.version},null,2));
await copyFile('index.html',join(target,'index.html'));
await copyFilm(target);
await copyFile('node_modules/three/LICENSE',join(stage,'LICENSE.three.txt'));
const removeList=[];
async function inventory(dir=''){
  for(const item of await readdir(join(stage,dir),{withFileTypes:true})){
    const child=join(dir,item.name);
    if(item.isDirectory())await inventory(child);
    else if(item.isFile())removeList.push('Delete "$INSTDIR\\'+child+'"');
  }
  if(dir)removeList.push('RMDir "$INSTDIR\\'+dir+'"');
}
await inventory();
await writeFile('tmp/removeFiles.nsh','\ufeff'+removeList.join('\r\n')+'\r\n');
console.log('Desktop game files ready:',resolve(stage));
