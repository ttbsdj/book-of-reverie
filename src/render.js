import * as T from 'three';

const quadVertex = [
  'varying vec2 vUv;',
  'void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}'
].join('\n');
const preamble = [
  'varying vec2 vUv; uniform sampler2D frame, zTex; uniform vec2 px, proj; uniform float zNear,zFar;',
  'float viewDepth(vec2 uv){float z=texture2D(zTex,uv).r;return zNear*zFar/(zFar-z*(zFar-zNear));}',
  'vec3 viewPos(vec2 uv){return vec3((uv*2.-1.)*proj,-1.)*viewDepth(uv);}',
  'float luma(vec3 c){return dot(c,vec3(.26,.64,.10));}'
].join('\n');
// View-space obscurance. Pick the closer neighbour when reconstructing normals,
// avoiding a dark rim along the silhouette of the book and small props.
const occlusion = preamble + [
  'void main(){',
  ' vec2 x=vec2(px.x,0.), y=vec2(0.,px.y);vec3 c=viewPos(vUv);',
  ' vec3 right=viewPos(vUv+x)-c, left=c-viewPos(vUv-x);',
  ' vec3 up=viewPos(vUv+y)-c, down=c-viewPos(vUv-y);',
  ' vec3 norm=normalize(cross(abs(right.z)<abs(left.z)?right:left,abs(up.z)<abs(down.z)?up:down));',
  ' float d=-c.z;float ao=0.;',
  ' if(d<11.){',
  '  float phase=6.283*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));',
  '  vec2 dir=vec2(cos(phase),sin(phase)); float rad=min(.18,.23/d);',
  '  for(int j=0;j<20;j++){',
  '   float f=(float(j)+.6)/20.;vec2 diff=dir*(f*f*.86+f*.14)*rad/proj;',
  '   vec3 v=viewPos(vUv+diff)-c; float dd=length(v);',
  '   float occ=max(0.,dot(norm,v)-.0022-.00065*d)/(dd+.008);',
  '   ao+=occ*(1.-smoothstep(.06,.53,dd));',
  '   dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;',
  '  }',
  ' }',
  ' gl_FragColor=vec4(clamp(ao*.137,0.,.75),d,0.,1.);',
  '}'
].join('\n');
const bloomPick=preamble+[
  'vec3 bright(vec2 uv){vec3 a=texture2D(frame,uv).rgb;return min(a,vec3(3.5))*smoothstep(.55,1.37,luma(a));}',
  'void main(){vec2 d=1.65*px;gl_FragColor=vec4((bright(vUv+d)+bright(vUv-d)+bright(vUv+vec2(d.x,-d.y))+bright(vUv+vec2(-d.x,d.y)))*.25,1.);}'
].join('\n');
const gaussian=[
  'varying vec2 vUv;uniform vec2 stepUV;uniform sampler2D source;',
  'void main(){',
  ' vec3 v=texture2D(source,vUv).rgb*.15317;',
  ' for(int i=1;i<=6;i++){float f=float(i);vec2 o=stepUV*f;v+=(texture2D(source,vUv-o).rgb+texture2D(source,vUv+o).rgb)*.15317*exp(-.072*f*f);}',
  ' gl_FragColor=vec4(v,1.);}'
].join('\n');
const finish = preamble + [
  'uniform sampler2D aoTex, bloom;uniform vec2 aoStep;uniform float lens, strength, focal, fade;',
  'float blurAO(float z){',
  ' float val=0., weight=.00001;',
  ' for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){',
  '  vec2 c=texture2D(aoTex,vUv+vec2(float(i),float(j))*aoStep).rg;',
  '  float w=1.-smoothstep(.018,.046+z*.021,abs(c.g-z));val+=w*c.r;weight+=w;',
  ' }return val/weight;',
  '}',
  'void main(){',
  ' float z=viewDepth(vUv);vec3 c=texture2D(frame,vUv).rgb;',
  ' float blur=lens+strength*smoothstep(focal,focal+.85,z);',
  ' if(blur>.06){',
  '   vec2 dir=vec2(1.,0.);vec3 v=c;float w=1.;',
  '   for(int i=0;i<18;i++){dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;',
  '     float r=sqrt(float(i)+.9)*.235;vec2 uv=vUv+px*dir*r*blur;',
  '     vec3 b=texture2D(frame,uv).rgb;float a=1.+min(.6,luma(b)*.7);v+=b*a;w+=a;',
  '   } c=v/w;',
  ' }',
  ' float ao=blurAO(z);c*=max(vec3(.265),1.-ao*vec3(.925,.966,1.0));',
  ' vec3 bloomColor=texture2D(bloom,vUv).rgb;',
  ' c+=bloomColor*vec3(.226,.168,.102);',
  ' float l=luma(c);c=mix(vec3(l),c,1.04);',
  ' c=max(vec3(.0),c);',
  ' c=pow(c,vec3(1.034,1.027,1.009))*vec3(1.019,1.013,1.032);',
  ' c+=vec3(.003,.004,.009)*max(0.,1.-l*2.);',
  ' c=min(c,vec3(.799))+vec3(.25)*(1.-exp(-max(vec3(0.),c-.799)*4.));',
  ' vec2 d=(vUv-.5)*2.;float vig=smoothstep(.18,2.,dot(d,d));',
  ' c*=1.-vec3(.26,.248,.18)*vig;',
  ' gl_FragColor=vec4(c*fade,1.);',
  ' #include <colorspace_fragment>',
  '}'
].join('\n');

export function createRenderer(canvas) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false,stencil:false});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  const supported=renderer.extensions.has('EXT_color_buffer_float');
  const makeRT=(d=false,samples=0)=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:d,samples});
  const hdr=makeRT(true,4);
  hdr.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
  const ao=makeRT(),b=makeRT(),tmp=makeRT();
  const u={
    frame:{value:hdr.texture},zTex:{value:hdr.depthTexture},
    px:{value:new T.Vector2()},zNear:{value:.035},zFar:{value:80},proj:{value:new T.Vector2()},
    stepUV:{value:new T.Vector2()},source:{value:b.texture},aoStep:{value:new T.Vector2()},
    bloom:{value:b.texture},aoTex:{value:ao.texture},strength:{value:0},lens:{value:0},focal:{value:1.84},fade:{value:1}
  };
  function shader(fragmentShader){
    return new T.ShaderMaterial({vertexShader:quadVertex,fragmentShader,uniforms:u,depthTest:false,depthWrite:false});
  }
  const materials=[occlusion,bloomPick,gaussian,finish].map(shader);
  const camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),materials[0]);
  quad.frustumCulled=false;
  let high=supported;
  let ratio=1;
  let actualQuality='high';
  function pass(index,dest) {
    quad.material=materials[index];renderer.setRenderTarget(dest);
    renderer.render(quad,camera);
  }
  function resize(w,h,quality='high'){
    actualQuality=quality;
    high=supported && quality!=='low';
    const maxP=quality==='high'?2_820_000:quality==='medium'?1_545_000:1_040_000;
    ratio=Math.min(devicePixelRatio||1,1.66,Math.sqrt(maxP/(w*h)));
    const x=Math.max(4,Math.round(w*ratio)),y=Math.max(4,Math.round(h*ratio));
    renderer.setSize(x,y,false);
    if(!high)return;
    hdr.samples=quality==='high'?4:0;
    hdr.setSize(x,y);
    ao.setSize(Math.round(x*.625),Math.round(y*.625));
    b.setSize(Math.max(1,Math.round(x/6)),Math.max(1,Math.round(y/6)));tmp.setSize(b.width,b.height);
    u.px.value.set(1/x,1/y);u.aoStep.value.set(1.22/ao.width,1.22/ao.height);
  }
  function render(scene,cam,fx={}){
    if(!high){
      renderer.setRenderTarget(null);renderer.render(scene,cam);return;
    }
    u.zNear.value=cam.near;u.zFar.value=cam.far;
    const hh=Math.tan(cam.fov*Math.PI/360);
    u.proj.value.set(hh*cam.aspect,hh);
    u.strength.value=(fx.dof||0)*ratio;
    u.focal.value=fx.focal??1.87;
    u.lens.value=(fx.blur||0)*ratio;
    u.fade.value=fx.fade??1;
    renderer.setRenderTarget(hdr);
    renderer.render(scene,cam);
    pass(0,ao);pass(1,b);
    u.source.value=b.texture;u.stepUV.value.set(1/b.width,0);
    pass(2,tmp);u.source.value=tmp.texture;u.stepUV.value.set(0,1/b.height);
    pass(2,b);pass(3,null);
  }
  return {renderer,resize,render,supported,shadows(){renderer.shadowMap.needsUpdate=true;},get quality(){return actualQuality}};
}
