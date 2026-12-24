import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';

// Keep the feature outside the JS bundle. This is the 1080p emotional dub,
// with the exact original soundtrack and keyframes every two seconds.
export const filmFile='media/last-show.mp4';
export const filmHash='5463ceb8f998973141dd0c0d55367dac3a0d8091dc88ae9076b8ce8c208cd253';
export async function verifyFilm(stream=createReadStream(filmFile)){
  const h=createHash('sha256');
  for await(const chunk of stream)h.update(chunk);
  if(h.digest('hex')!==filmHash)throw Error('《留两个座》的文件校验失败，请检查 '+filmFile);
  return filmHash;
}
export async function copyFilm(dir){
  const dest=join(dir,filmFile);
  await mkdir(dirname(dest),{recursive:true});
  await copyFile(filmFile,dest);
  await verifyFilm(createReadStream(dest));
}
