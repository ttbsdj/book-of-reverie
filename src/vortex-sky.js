import * as T from 'three';
import {mesh,TAU,PI} from './geometry.js';
import {seeded} from './motion.js';

// A cylindrical sky is projected from the viewing ray. Its texture repeats at
// the seam; translating through it changes the clouds' parallax as well as hue.
export function vortexSky(w){
  const clock={value:0},rng=seeded(6062);
  const data=new Uint8Array(256*256);
  for(let i=0;i<data.length;i++)data[i]=rng()*255;
  const texture=new T.DataTexture(data,256,256,T.RedFormat);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.magFilter=T.LinearFilter;
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.generateMipmaps=true;texture.needsUpdate=true;
  const sky=mesh(w.scene,new T.SphereGeometry(1,28,14),new T.ShaderMaterial({
    uniforms:{t:clock,cloud:{value:texture}},side:T.BackSide,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
      }`,
    fragmentShader:`
      varying vec3 ray;
      uniform float t;
      uniform sampler2D cloud;
      float noise(vec2 p){return texture2D(cloud,p/256.).r;}
      float fbm(vec2 p){
        float s=0.,a=.51;
        for(int i=0;i<6;i++){
          s+=a*noise(p);
          p=mat2(1.7,1.1,-1.1,1.7)*p+vec2(23.,17.);
          a*=.504;
        }
        return s;
      }
      void main(){
        vec3 d=normalize(ray);
        vec2 u=normalize(d.xz+vec2(.00001,0.));
        float y=d.y/max(.084,length(d.xz))+.042*cameraPosition.y;
        float a=y*.394-.018*t;
        vec2 v=mat2(cos(a),sin(a),-sin(a),cos(a))*u;
        float depth=smoothstep(1.,68.,-cameraPosition.y);
        float haze=fbm(v*4.72+vec2(.54,1.11)*y+.006*t);
        float mist=fbm(v*7.45+vec2(2.31,-.91)*y+haze*2.4);
        float gas=fbm(v*2.19+vec2(1.21,.53)*y+mist);
        float wave=v.y+.43*sin(y*2.1)+.34*(haze-.5);
        float veil=exp(-abs(wave)*3.8)*(.18+.94*haze);
        float ribbon=exp(-abs(wave)*23.)*(.12+.58*mist);
        vec3 blue=vec3(.02,.29,.70),teal=vec3(.04,.72,.74);
        vec3 hue=mix(vec3(.34,.12,.65),blue,smoothstep(.005,.87,mist+depth*.35));
        vec3 base=mix(vec3(.004,.003,.029),vec3(.002,.027,.075),depth);
        vec3 color=base+vec3(.021,.031,.13)*haze*haze;
        color+=hue*(.13*gas+.8*pow(1.-gas,3.))*mist;
        color+=mix(vec3(.62,.24,.87),teal,.51+.43*v.x)*(veil*.46+ribbon*.17);
        color+=vec3(.78,.54,1.)*pow(mist,5.)*(.13+veil+gas*.56);
        float stars=fbm(v*53.+vec2(11.42,7.62)*y);
        color+=vec3(.44,.57,1.)*smoothstep(.63,.92,stars)*pow(mist,3.);
        float pole=1.-smoothstep(.0,.39,length(d.xz));
        color=mix(color,mix(vec3(.015,.04,.165),vec3(.22,.72,1.),pole*pole),pole);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.frustumCulled=false;sky.renderOrder=30;

  // The light shafts and stardust occupy real positions at several radii.
  const aurora=new T.ShaderMaterial({
    uniforms:{t:clock,cloud:{value:texture}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.BackSide,
    vertexShader:`
      varying vec2 p;
      void main(){
        p=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      uniform sampler2D cloud;
      uniform float t;
      float stripe(float x,float y){return texture2D(cloud,vec2(x,y)).r;}
      void main(){
        float x=p.x+.15*p.y+.023*sin(p.y*14.-.074*t);
        float line=stripe(3.*x,.046)+.44*stripe(x,.033);
        float soft=stripe(x+.008*t,.068)*stripe(x,.21*p.y+.005*t);
        float light=.054*pow(line,2.)+.43*smoothstep(1.24,1.33,line);
        float fade=smoothstep(.0,.15,p.y)*(1.-smoothstep(.85,1.,p.y));
        vec3 color=mix(vec3(.20,.92,.84),vec3(.43,.27,1.),p.y);
        gl_FragColor=vec4(color,fade*soft*light);
        #include <colorspace_fragment>
      }`
  });
  mesh(w.scene,new T.CylinderGeometry(14.6,14.6,124,80,1,true),aurora,0,-36,0);
  const dust=new T.BufferGeometry(),spots=[],hues=[],phases=[];
  for(let i=0;i<9300;i++){
    const a=TAU*rng(),r=i<8400?7+Math.pow(rng(),.52)*14:1+rng()*7;
    const color=new T.Color(rng()<.56?'#b6eeff':rng()<.5?'#ffcd80':'#ffefff');
    spots.push(Math.sin(a)*r,19-rng()*102,Math.cos(a)*r);
    hues.push(...color.toArray());phases.push(rng());
  }
  dust.setAttribute('position',new T.Float32BufferAttribute(spots,3));
  dust.setAttribute('color',new T.Float32BufferAttribute(hues,3));
  dust.setAttribute('phase',new T.Float32BufferAttribute(phases,1));
  const stars=new T.Points(dust,new T.ShaderMaterial({
    uniforms:{t:clock},depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float t;
      attribute vec3 color;
      attribute float phase;
      varying vec3 tint;
      void main(){
        vec3 v=position;
        float q=phase*1997.;
        v.y+=.6*sin(q+.4*t);
        v.xz+=.22*vec2(cos(.4*t+q),sin(.26*t+q));
        vec4 p=projectionMatrix*modelViewMatrix*vec4(v,1.);
        gl_Position=p;
        float k=pow(phase,6.);
        gl_PointSize=clamp((32.+k*165.)/max(.32,p.w),2.4,28.);
        float lum=(.84+.42*sin(t*1.6+q))*(.43+.89*phase);
        tint=color*lum*smoothstep(.2,2.,p.w)*(1.-smoothstep(27.,56.,p.w));
      }`,
    fragmentShader:`
      varying vec3 tint;
      void main(){
        vec2 d=abs(gl_PointCoord-.5);
        float r=length(d);
        float s=2.*exp(-47.*r*r)+.5*exp(-min(d.x,d.y)*45.)*(1.-smoothstep(.05,.46,r));
        gl_FragColor=vec4(tint*s,1.);
        #include <colorspace_fragment>
      }`
  }));
  w.scene.add(stars);
  w.updates.push(t=>clock.value=t);
}

// The exit has its own vanishing point, readable between the moving doors.
export function seaLight(parent,clock){
  const surface=new T.ShaderMaterial({
    uniforms:{t:clock},
    vertexShader:`
      varying vec2 p;
      void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      uniform float t;
      varying vec2 p;
      float fish(vec2 v){
        vec2 body=vec2(1.09*v.x,v.y*2.72);
        float tail=(v.x+1.564)*.85+abs(v.y);
        float shape=min(length(body)-1.,max(tail-.566,-1.564-v.x));
        return 1.-smoothstep(-.069,.069,shape);
      }
      void main(){
        vec2 v=p-.5;
        float beam=atan(v.x,.86-v.y);
        float streak=.5+.14*sin(beam*95.+t)+.18*sin(beam*48.-.65*t)+.18*cos(beam*113.+.38*t);
        float swell=sin(v.y*19.-.81*t+sin(v.x*7.));
        vec3 horizon=mix(vec3(.003,.12,.42),vec3(.063,1.28,1.6),p.y+.12*swell);
        horizon+=vec3(.53,1.3,1.2)*streak*pow(p.y,1.4);
        horizon+=vec3(.61,1.1,1.56)*exp(-4.3*length(v-vec2(0,.14)));
        vec2 school=p+vec2(-.085*t,.006*sin(t*2.7));
        for(int j=0;j<5;j++){
          float i=float(j);
          vec2 f=school-vec2(.085*i,.375+.11*sin(i*2.76));
          f.x=mod(f.x+.8,1.6)-.8;
          f.y+=.036*sin(2.*i+.81*t);
          float shape=fish(f*vec2(1.,1.36)/(.032+.008*cos(i)));
          horizon*=1.-.57*shape;
        }
        for(int j=0;j<13;j++){
          float i=float(j);
          vec2 b=vec2(.51+.444*sin(41.75*i)+.012*cos(2.*i+t),fract(i*.618+t*(.051+.027*sin(i))));
          float d=length((p-b)*vec2(1.,1.36));
          float r=.009+.006*cos(5.4*i);
          horizon+=vec3(.56,.89,1.)*(1.-smoothstep(.0,.003,abs(d-r)))*.57;
        }
        gl_FragColor=vec4(horizon,1.);
        #include <colorspace_fragment>
      }`
  });
  const arch=new T.Shape();
  arch.moveTo(-1.755,0);arch.lineTo(1.755,0);
  arch.absarc(0,3.017,1.755,0,PI,false);arch.closePath();
  const water=new T.ShapeGeometry(arch,40),uv=water.getAttribute('uv');
  for(let j=0;j<uv.count;j++)uv.setXY(j,.5+uv.getX(j)/3.51,uv.getY(j)/4.772);
  mesh(parent,water,surface,0,0,-.31);
}
