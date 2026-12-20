import {writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import updates from '../desktop/updates.cjs';
import {readJSON,root} from './pack.mjs';

// Change only when a new release series is explicitly requested.
export const seriesStart='0.1.5';
const prefix=seriesStart.slice(0,seriesStart.lastIndexOf('.')+1);
export function validateVersion(version){
  if(updates.compare(version,seriesStart)<0||!version.startsWith(prefix))
    throw Error('当前发布系列从 '+seriesStart+' 开始，只允许递增末段。');
}
export function nextPatch(version){
  validateVersion(version);
  const patch=Number(version.slice(prefix.length));
  if(patch===65535)throw Error('版本末段已达到 Windows 上限，不能自动换段。');
  return prefix+(patch+1);
}

const paths=['package.json','desktop/package.json','package-lock.json'];
export async function readVersions(dir=root){
  const [game,desktop,lock]=await Promise.all(paths.map(path=>readJSON(join(dir,path))));
  const {version}=game;
  validateVersion(version);
  if(desktop.version!==version||lock.version!==version||lock.packages?.['']?.version!==version)
    throw Error('项目、桌面端和锁文件中的版本号不一致。');
  return {version,game,desktop,lock};
}
export async function bumpPatch(dir=root){
  const {version,game,desktop,lock}=await readVersions(dir);
  const next=nextPatch(version);
  game.version=desktop.version=lock.version=lock.packages[''].version=next;
  for(const [i,manifest] of [game,desktop,lock].entries()){
    await writeFile(join(dir,paths[i]),JSON.stringify(manifest,null,2)+'\n');
  }
  return next;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  if(process.argv.length!==2)throw Error('请直接运行 npm run bump:patch，无需指定版本号。');
  console.log('版本已同步至 '+await bumpPatch()+'。');
}
