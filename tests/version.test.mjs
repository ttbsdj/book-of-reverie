import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {bumpPatch,nextPatch,readVersions} from '../tools/version.mjs';

test('game, desktop, and both lockfile versions are synchronized',async()=>{
  const {version}=await readVersions();
  assert.match(version,/^1\.0\.\d+$/);
});
test('increment only the patch, even after .9, and never wrap Windows version fields',()=>{
  assert.equal(nextPatch('1.0.0'),'1.0.1');
  assert.equal(nextPatch('1.0.9'),'1.0.10');
  for(const v of ['0.1.11','1.0.09','1.0.65535','0.2.0','1.1.0','1.5.0','2.0.0'])assert.throws(()=>nextPatch(v));
});
test('bumping synchronizes all manifests without changing dependency versions',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'ReverieVersion-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  await mkdir(join(dir,'desktop'));
  const version='1.0.0';
  const files={
    'package.json':{version,scripts:{example:'test'}},
    'desktop/package.json':{version,main:'main.cjs'},
    'package-lock.json':{version,packages:{'':{version},'node_modules/example':{version}}}
  };
  for(const [name,data] of Object.entries(files))await writeFile(join(dir,name),JSON.stringify(data));
  assert.equal(await bumpPatch(dir),'1.0.1');
  const {game,desktop,lock}=await readVersions(dir);
  assert.equal(game.version,'1.0.1');
  assert.equal(game.scripts.example,'test');
  assert.equal(desktop.main,'main.cjs');
  assert.equal(lock.packages['node_modules/example'].version,'1.0.0');
  lock.packages[''].version='1.0.0';
  await writeFile(join(dir,'package-lock.json'),JSON.stringify(lock));
  await assert.rejects(bumpPatch(dir),/不一致/);
  assert.deepEqual(JSON.parse(await readFile(join(dir,'package.json'),'utf8')),game);
});