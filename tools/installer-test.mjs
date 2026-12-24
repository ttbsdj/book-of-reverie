// Windows-only integration test. Build a tiny copy of the actual installer
// containing a self-test payload. --reverie-check avoids shell/registry changes.
import {execFileSync} from 'node:child_process';
import {copyFileSync,existsSync,mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {homedir} from 'node:os';
import assert from 'node:assert/strict';

process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const cache=join(homedir(),'AppData/Local/electron-builder/Cache/nsis-3.0.4.1/nsis-3.0.4.1-1mx3n/makensis.exe');
const compiler=process.env.MAKENSIS || (existsSync(cache)?cache:'makensis.exe');
const game='梦隙之书.exe',setup='梦隙之书-安装包.exe';
const {version}=JSON.parse(readFileSync('package.json','utf8'));
mkdirSync('tmp',{recursive:true});
const dir=mkdtempSync(join(process.cwd(),'tmp/installer-'));
for(const sub of ['desktop','dist','tmp/win-x64/resources/app/media'])mkdirSync(join(dir,sub),{recursive:true});
for(const file of ['desktop/InstallLocation.nsh','desktop/GameFiles.nsh','desktop/installer.nsi'])copyFileSync(file,join(dir,file));
writeFileSync(join(dir,'tmp/win-x64/resources/app/media/last-show.mp4'),'film fixture');
copyFileSync('tools/installer-test.nsi',join(dir,'desktop/installer-test.nsi'));
copyFileSync('tmp/win-x64/resources/app/game.ico',join(dir,'tmp/win-x64/resources/app/game.ico'));
writeFileSync(join(dir,'tmp/version.nsh'),'!define GAME_VERSION "'+version+'"\n!define GAME_VERSION_QUAD "'+version+'.0"\n');
writeFileSync(join(dir,'tmp/removeFiles.nsh'),'\ufeffDelete "$INSTDIR\\'+game+'"\n');
const compile=file=>execFileSync(compiler,['/INPUTCHARSET','UTF8','/V3',file],{cwd:dir,windowsHide:true,encoding:'utf8',timeout:30000});
compile('desktop/installer-test.nsi');
copyFileSync(join(dir,'desktop/fixture-game.exe'),join(dir,'tmp/win-x64',game));
const output=compile('desktop/installer.nsi');
assert.match(output,/Install: 4 pages/);
console.log('OK  Compiled the installer with welcome, directory, install and finish pages');
execFileSync(join(dir,'dist',setup),['--reverie-check'],{cwd:dir,windowsHide:true,timeout:20000});
console.log('PASS  Temporary extraction and directory validation including Unicode, empty, occupied and locked targets');
