'use strict';
const {createReadStream,promises:fs}=require('node:fs');
const {Readable}=require('node:stream');
const {join}=require('node:path');

const file=join(__dirname,'media','last-show.mp4');

// The movie player requests a single byte range when jumping on the
// timeline. The source is always the packaged file, never a request path.
async function filmResponse(request,source=file){
  if(request.method!=='GET'&&request.method!=='HEAD')
    return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  const info=await fs.stat(source).catch(()=>null);
  if(!info?.isFile()||!info.size)return new Response(null,{status:404});
  const size=info.size;
  const headers={'Content-Type':'video/mp4','Accept-Ranges':'bytes','Cache-Control':'no-store'};
  const range=request.headers.get('range');
  let start=0,end=size-1;
  if(range!==null){
    const span=/^bytes=(\d*)-(\d*)$/i.exec(range.trim());
    const bad=()=>new Response(null,{status:416,headers:{...headers,'Content-Range':'bytes */'+size}});
    if(!span||(!span[1]&&!span[2]))return bad();
    if(!span[1])start=Math.max(0,size-Number(span[2]));
    else {
      start=Number(span[1]);
      if(span[2])end=Math.min(end,Number(span[2]));
    }
    if(start>end||start>=size)return bad();
    headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
  }
  headers['Content-Length']=String(end-start+1);
  const body=request.method==='HEAD'?null:Readable.toWeb(
    createReadStream(source,{start,end,signal:request.signal}),
    {strategy:{highWaterMark:256*1024,size:chunk=>chunk.byteLength}}
  );
  return new Response(body,{headers,status:range===null?200:206});
}
module.exports={filmResponse};
