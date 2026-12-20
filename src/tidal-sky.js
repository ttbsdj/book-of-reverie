import * as T from 'three';
import {V, group, mesh, box, ball, lathe, cyl, ring, bar, lit, glow, PI, TAU, batch, noCast} from './geometry.js';
import {seeded} from './motion.js';

// The horizon and the sea share the same viewing ray, so there is no visible
// edge even from the end of the jetty or while looking straight down.
export function nightSea(world,well){
  const clock={value:0};
  const aperture=well?V(well.x,well.z,well.radius):V();
  const sky=new T.Mesh(new T.SphereGeometry(1,32,16),new T.ShaderMaterial({
    uniforms:{time:clock,aperture:{value:aperture}},side:T.BackSide,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        vec4 h=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=h.xyww;
      }`,
    fragmentShader:`
      varying vec3 ray;
      uniform float time;
      uniform vec3 aperture;
      float hash(vec2 p){
        vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      float n(vec2 p){
        vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
      }
      float fbm(vec2 p){
        float a=.55,v=0.;
        for(int i=0;i<5;i++){
          v+=a*n(p);p=mat2(1.61,1.17,-1.17,1.61)*p+vec2(9.1,12.5);a*=.5;
        }
        return v;
      }
      const vec3 moonDir=vec3(.195,.286,-1.);
      vec3 heavens(vec3 d){
        vec2 p=d.xz/(.65+d.y);
        vec3 base=mix(vec3(.004,.009,.048),vec3(.035,.095,.29),exp(-4.8*d.y));
        float horizon=exp(-d.y*14.);
        base+=horizon*mix(vec3(.21,.11,.165),vec3(.17,.37,.52),.5+.5*cos(d.x*6.-1.));
        float r=length(d-normalize(moonDir));
        base+=vec3(.16,.28,.37)*exp(-r*5.4);
        // Polar lights, folded across the vault in an arc.
        vec2 u=p*vec2(3.,2.8);
        float bend=n(u*.78+.04*time)*.36+n(u*2.5-.028*time)*.073;
        float band=p.y+.52-.37*sin(3.*p.x+.07*time)-bend;
        float streak=n(vec2(p.x*200.-14.*p.y+time*.52,p.y*7.))*.34+.68;
        vec3 light=mix(vec3(.025,.65,.58),vec3(.35,.12,.65),smoothstep(-.06,.29,band));
        base+=light*(.53*exp(-abs(band)*6.)+.39*exp(-abs(band)*29.))*streak*smoothstep(.05,.32,d.y);
        // Broken backlit clouds and a distant bank of rose vapour.
        vec2 q=d.xz/(.22+d.y)*vec2(1.8,2.6)+time*.006;
        float cloud=fbm(q+fbm(q*1.59));
        float fluff=smoothstep(.49,.81,cloud)*(1.-smoothstep(.11,.58,d.y));
        base=mix(base,vec3(.115,.12,.26)+vec3(.45,.24,.26)*horizon,fluff*.68);
        base+=vec3(.34,.27,.55)*fluff*(1.-smoothstep(.58,.7,cloud));
        float edge=1.-smoothstep(.088,.090,r);
        if(r<.091){
          float crater=fbm(d.xy*31.);
          base=mix(base,vec3(.93,1.,1.08)*(.89+.16*crater)-vec3(.52,.43,.32)*smoothstep(.51,.76,crater),edge);
        }
        base+=vec3(.31,.52,.73)*exp(-abs(.089-r)*41.)*(1.-edge*.74);
        return base;
      }
      vec3 sea(vec3 d){
        float dist=(cameraPosition.y+1.065)/max(-d.y,.0001);
        vec2 pos=cameraPosition.xz+d.xz*dist;
        vec2 p=pos*vec2(1.95,5.7);
        float a=n(p*.24-time*.21);
        float b=n(p+2.4*a+time*.37);
        float ripple=n(p*2.6+2.3*b-vec2(.32,.72)*time);
        float h=.28*a+.45*b+.27*ripple;
        float nearSea=smoothstep(0.,.61,-d.y);
        vec3 deep=mix(vec3(.016,.077,.165),vec3(.003,.18,.19),nearSea);
        vec3 col=deep*(.35+1.23*h)+vec3(.005,.036,.08)*smoothstep(.55,.82,h);
        float shore=exp(-max(0.,max(abs(pos.x)-4.4,abs(pos.y)-6.9))*.69);
        float foam=smoothstep(.54,.96,.4*a+.4*b+.2*ripple);
        col+=vec3(.04,1.15,.99)*foam*(.16+shore);
        float moon=dot(normalize(d.xz),normalize(moonDir.xz));
        float shaft=exp(-max(0.,1.-moon)*55.);
        col+=vec3(.22,.58,.77)*shaft*(.8+.2*a)*smoothstep(.29,.82,h);
        float glint=(.7*h+.3*ripple)-.33*clamp(1.-moon,0.,.2);
        col+=vec3(.89,1.2,1.37)*smoothstep(.62,.803,glint)*pow(shaft,2.);
        float glass=pow(max(0.,dot(normalize(d.xz),normalize(vec2(-15.,-24.)))),56.);
        col+=vec3(1.,.6,.16)*glass*smoothstep(.56,.84,glint);
        return mix(col,vec3(.092,.201,.36),smoothstep(-.07,0.,d.y));
      }
      void main(){
        vec3 d=normalize(ray);
        // The well passes through the sea plane. Preserve its geometry
        // along rays that enter the opening in the deck.
        if(d.y<0. && aperture.z>0.){
          vec2 deck=cameraPosition.xz-d.xz*max(cameraPosition.y,0.)/d.y;
          if(distance(deck,aperture.xy)<aperture.z)discard;
        }
        vec3 color=d.y>0.?heavens(d):sea(d);
        gl_FragDepth=1.;
        if(d.y<0.){
          float z=(cameraPosition.y+1.065)*(mat3(viewMatrix)*d).z/d.y;
          gl_FragDepth=min(1.,(1.-.035/max(.035,z))*80./79.965);
        }
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.frustumCulled=false;sky.renderOrder=20;world.scene.add(sky);
  const rng=seeded(8014);
  const xyz=[],colors=[],brightness=[];
  for(let i=0;i<3950;i++){
    const v=V().setFromSphericalCoords(1,Math.acos(.065+rng()*.93),rng()*TAU);
    if(v.distanceTo(V(.195,.286,-1).normalize())<.097)continue;
    const c=new T.Color(rng()>.25?'#d3f7ff':'#ffda8e');
    xyz.push(v.x,v.y,v.z);colors.push(c.r,c.g,c.b);brightness.push(rng());
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setAttribute('mag',new T.Float32BufferAttribute(brightness,1));
  const stars=new T.Points(geo,new T.ShaderMaterial({
    uniforms:{time:clock},blending:T.AdditiveBlending,transparent:true,depthWrite:false,
    vertexShader:`
      uniform float time;
      attribute vec3 color;
      attribute float mag;
      varying vec3 tint;
      void main(){
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
        float s=(.77+.22*sin(time*1.46+mag*2013.))*smoothstep(.065,.27,position.y);
        gl_PointSize=1.8+pow(mag,6.)*9.;
        tint=color*s*(.39+mag*1.3);
      }`,
    fragmentShader:`
      varying vec3 tint;
      void main(){
        vec2 xy=abs(gl_PointCoord-.5);
        float sparkle=exp(-44.*dot(xy,xy))+.33*exp(-min(xy.x,xy.y)*33.)*(1.-smoothstep(.05,.47,length(xy)));
        gl_FragColor=vec4(tint*sparkle,1.);
        #include <colorspace_fragment>
      }`
  }));
  stars.frustumCulled=false;world.scene.add(stars);
  world.updates.push(t=>clock.value=t);
}


export function islands(w){
  const rng=seeded(2397),g=group(w.scene),fire=lit('#ffbf67',1.35);
  const hues=['#344975','#2a416d','#394167','#263765'];
  // Distinctive stepped lights trace the waterline.
  for(const j of [1,5,7,11,16,19,23,25]){
    const a=TAU*(j+.39)/27;
    const range=47+9*rng(),height=1.8+4.1*rng();
    const island=group(g,Math.sin(a)*range,-1.14,Math.cos(a)*range,a);
    const mountain=lit(hues[j%4]);
    for(let i=0;i<7;i++){
      const x=i*2.63-7.5;
      const h=height*(.45+.55*rng())*(1-.006*x*x);
      const rock=ball(island,mountain,x,-.28,0,2+4*rng(),h,2.5,7);
      rock.rotation.z=rng()*.25-.125;
      for(let k=0;k<4;k++){
        const h2=.35+1.4*rng();
        cyl(island,mountain,x+rng()*2.,h-.56+.4*h2,0,.02,h2,h2*.22,5);
      }
      if(i%2===0){
        const cottage=group(island,x,.06,-3.87);
        box(cottage,mountain,0,.31,0,1.13,.79,1.);
        cyl(cottage,mountain,0,.93,0,.05,.67,.893,4).rotation.y=.785;
        for(const k of [-1,1])box(cottage,fire,k*.24,.48,-.51,.17,.18,.03);
      }
    }
  }
  const head=group(g,16,-1.14,-22);
  for(let i=0;i<27;i++){
    const a=i*2.4,r=1+rng()*3.1;
    ball(head,lit(hues[i%4]),Math.sin(a)*r,.16,Math.cos(a)*r,1.46,1.56-.17*r,1.41,6);
  }
  const light=group(head,0,1.19,0);
  const ivory=lit('#93a7cd'),red=lit('#9b455c'),ink=lit('#253150');
  for(let i=0;i<4;i++){
    cyl(light,i%2?ivory:red,0,i*1.35+.675,0,1.09-i*.124,1.35,1.214-i*.124,20);
    for(let j=0;j<4;j++){
      const g=group(light,0,i*1.35+.7,0,j*PI*.5+.24);
      box(g,ink,0,0,1.14-i*.124,.3,.49,.14);
      box(g,fire,0,0,1.219-i*.124,.154,.37,.06);
    }
  }
  for(const h of [5.32,5.53,6.81])cyl(light,ink,0,h,0,1.18,.14);
  cyl(light,fire,0,6.15,0,.72,1.29);
  cyl(light,ink,0,7.22,0,.24,.72,1.13);
  cyl(light,ivory,0,7.75,0,.035,.68,.092,9);
  for(let i=0;i<12;i++){
    const g=group(light,0,0,0,i*PI/6);
    box(g,ink,0,6.15,.78,.074,1.34,.072);
    box(g,ink,0,5.86,1.1,.056,.62,.056);
  }
  ring(light,ink,0,6.17,0,1.1,.045,PI/2);
  const lamp=glow(light,0,6.16,.87,6.87,'#ffd5a0',.89);
  const beam=group(w.scene,16,6.2,-22);
  const b=mesh(beam,new T.CylinderGeometry(1.57,.25,21,18,1,true),new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.98,.75,.44,.063*pow(1.-v.y,2.));}'
  }),0,0,10.5);b.rotation.x=PI/2;
  noCast(beam);batch(g);noCast(g);
  w.updates.push(t=>{
    beam.rotation.y=t*.429;
    lamp.material.opacity=.52+.51*Math.max(0,Math.cos(.429*t+.599))**12;
  });
}
