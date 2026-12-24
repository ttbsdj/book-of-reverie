import * as T from 'three';
import {group,box,cyl,ball,bar,curve,ring,mesh,grid,lit,mat,tex,plane,glow,star,PI,TAU} from './geometry.js';
import {seeded} from './motion.js';
import {inlay,lightShaft} from './artisan.js';
import {inscription} from './scenery.js';

export function bindingHall(w){
  const a=w.statics,rand=seeded(561);
  const bookcase=lit('#ffe3bb',.778,{map:tex.stacks});
  const patina=mat('#c6aa77',{map:tex.bronze,roughness:.3,metalness:.39});
  // Recessed type cases are behind the lamps. Leads, shelf edges, brass
  // drawer pulls, linen-bound signatures and rolls stand proud of the wall.
  for(const side of [-1,1]){
    for(let n=0;n<5;n++){
      const b=group(a,7.297*side,0,-6.946+n*3.39,-side*PI*.5);
      if(n%2===0){
        plane(b,bookcase,0,3.646,.065,3.365,3.479);
        for(let k=0;k<3;k++)box(b,'dark',-1.122+k*1.126,2.131,.128,1.093,.453,.18);
        for(let k=-4;k<=4;k++)box(b,'gold',.366*k,2.172,.256,.122,.047,.054);
        for(let y of [2.426,3.291,4.169,5.45])box(b,'walnut',0,y,.109,3.372,.057,.109);
        if(n!==4)glow(b,.377,4.432,.264,1.76,'#ffac49',.39);
      }else{
        for(const s of [-1,1]){
          const hose=group(b,s*1.091,0,.133);
          for(let j=0;j<3;j++){
            const x=j*.133*s;
            cyl(hose,patina,x,3.543,0,.059,3.443);
            for(const y of [2.496,3.018,4.283,5.049])cyl(hose,'gold',x,y,0,.077,.072);
          }
        }
        ring(b,'marine',0,4.254,.25,1.016,.107);
        ring(b,'gold',0,4.254,.288,1.016,.048);
        for(let j=-2;j<=2;j++)box(b,'gold',.372*j,4.123,.306,.023,1.98,.029);
        glow(b,0,4.159,.464,3.168,'#ffaa63',.235);
        inlay(b,0,2.133,.199,1.7,1.093);
      }
      box(b,'walnut',0,.936,.11,3.321,1.863,.161);
      for(let j=-2;j<=2;j++){
        for(let k=0;k<4;k++){
          const x=.642*j,y=.384+k*.387;
          box(b,'teal',x,y,.23,.612,.344,.116);
          box(b,'gold',x,y+.039,.302,.216,.096,.048);
          box(b,'sheet',x,y+.039,.332,.159,.059,.006);
          ball(b,'antique',x,y-.08,.316,.048,.033,.046,7);
        }
      }
      box(b,'antique',0,1.906,.183,3.366,.064,.37);
    }
  }
  for(const s of [-1,1]){
    const shelf=group(a,s*5.276,0,-8.289);
    plane(shelf,bookcase,0,2.241,.112,4.25,4.37);
    for(let n=-1;n<=1;n++)box(shelf,'walnut',n*1.382,2.228,.148,.069,4.358,.114);
    for(const y of [1.583,2.951,4.431])box(shelf,'antique',0,y,.208,4.301,.063,.191);
    for(let k=0;k<14;k++){
      const x=rand()*3.422-1.711;
      const file=group(shelf,x,.23+rand()*.117,.377,rand()*.33);
      for(let j=0;j<3;j++){
        const y=.14*j;
        box(file,'bookEdge',0,y,0,.527,.121,.398);
        for(let s of [-1,1])box(file,['teal','cherry','walnut'][j],0,y+s*.061,0,.562,.019,.42);
        box(file,'walnut',0,y,.207,.542,.131,.027);
        for(let s of [-1,1])box(file,'gold',s*.169,y,.232,.018,.131,.008);
      }
    }
  }
  for(let j=0;j<9;j++){
    const theta=PI*(j+1)/10,x=7.144*Math.cos(theta),y=5.611+3.103*Math.sin(theta);
    bar(a,'marine',[x,y,-9.028],[x,y,9.038],.052);
  }
  for(const z of [-7.25,-3.866,-.473,2.927,6.315]){
    for(const s of [-1,1]){
      const slat=group(a,6.433*s,5.416,z);
      for(let j=0;j<3;j++)curve(slat,'gold',[[s*.666,-1.419+.246*j,0],[s*.33,-.628+.13*j,0],[-s*.334,0,0],[-s*(.69+.233*j),.411+.05*j,0]],.026,18);
      for(let k=0;k<6;k++){
        const x=6.114*s-k*.637*s;
        const h=5.604+3.011*Math.sqrt(1-(x/7.082)**2);
        box(a,'antique',x,(5.5+h)*.5,z,.036,h-5.5,.045);
        if(k%2===1)star(a,'gold',x,5.879,z,.146,.266,6);
      }
      const lamp=group(a,5.176*s,4.393,z);
      bar(lamp,'antique',[0,.254,0],[0,1.036,0],.019);
      cyl(lamp,'teal',0,.108,0,.132,.316,.448);
      cyl(lamp,'gold',0,-.033,0,.459,.024,.469);
      ball(lamp,lit('#ffcb6d',2.652),0,-.042,0,.279,.151,.279,14);
      glow(lamp,0,-.143,0,1.996,'#ff9c37',.459);
      const cone=lightShaft(group(w.scene,5.176*s,4.317,z),.223,1.41,4.628,.136);
      cone.rotation.x=PI/2;
    }
  }
  const runner=mesh(a,grid(2,20,(u,v)=>[(u-.5)*2.872,.016,-.623-v*6.863,u,1.286*v]),mat('#dfc4ab',{map:tex.velvet}));
  runner.castShadow=false;
  for(let j=0;j<52;j++){
    const x=(rand()>.5?1:-1)*(4.513+rand()*2.065),z=(rand()-.5)*14.351;
    const print=group(a,x,.023,z,rand()*PI);
    const paper=mat('#fff9e8',{map:tex.plaster});
    plane(print,paper,0,0,0,.271,.414,-PI/2);
    for(let k=0;k<4;k++)plane(print,'dark',-.033,.002,-.112+k*.034,.168-.031*rand(),.008,-PI/2);
    plane(print,'red',.066,.002,.101,.032,.032,-PI/2);
  }
}

export function printerTrim(a){
  for(let s of [-1,1]){
    for(let x of [.609,1.777]){
      for(let z of [-.71,.873]){
        const post=group(a,s*x,0,z);
        cyl(post,'antique',0,.514,0,.042,.979,.036,12);
        for(const h of [.092,.18,.852,.923])cyl(post,'gold',0,h,0,.071,.047);
      }
    }
    const wheel=group(a,s*1.943,1.662,0,s*PI/2);
    ring(wheel,'walnut',0,0,0,.572,.071);
    ring(wheel,'gold',0,0,.063,.552,.022);
    cyl(wheel,'antique',0,0,-.136,.207,.522).rotation.x=PI/2;
    for(let n=0;n<9;n++){
      const u=n/9*TAU;
      bar(wheel,'antique',[0,0,0],[.525*Math.sin(u),.525*Math.cos(u),0],.037,.022);
      ball(wheel,'gold',.547*Math.sin(u),.547*Math.cos(u),.061,.033);
    }
    const conduit=group(a,s*1.512,2.576,-.083);
    for(let k=0;k<3;k++){
      const x=.045*k;
      curve(conduit,'gold',[[s*.126,0,x],[s*.484,.071,x],[s*.574,.356,x],[s*.339,.579,x],[s*.158,.526,x]],.02);
    }
    for(let i=0;i<6;i++)box(a,'antique',s*1.516,2.718-i*.073,.154,.378,.021,.059);
  }
  for(let i=-1;i<=1;i++){
    const x=1.179*i;
    box(a,'antique',x,.48,.853,.335,.164,.026);
    box(a,'cream',x,.48,.872,.275,.111,.021);
    inscription(a,['胶　片','接　片','磁　带'][i+1],x,.48,.888,.282,.126,0,{border:false});
    for(let s of [-1,1]){
      box(a,'gold',x+.433*s,.571,.864,.016,.564,.018);
      box(a,'gold',x,.571+s*.281,.864,.859,.016,.018);
    }
  }
}
