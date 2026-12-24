var e=e=>new Promise((t,n)=>{let r=new Image;r.decoding=`async`,r.onload=()=>t(r),r.onerror=()=>n(Error(`图没有加载出来：${e}`)),r.src=e}),t=()=>performance.now()/1e3,n=2.4,r=1;async function i(i,a){let o=i.getContext(`webgl`,{premultipliedAlpha:!0,antialias:!1,alpha:!0});if(!o)throw Error(`no webgl`);let s=o,c=(e,t)=>{let n=s.createShader(e);if(s.shaderSource(n,t),s.compileShader(n),!s.getShaderParameter(n,s.COMPILE_STATUS))throw Error(s.getShaderInfoLog(n)??`shader`);return n},l=s.createProgram();if(s.attachShader(l,c(s.VERTEX_SHADER,`attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`)),s.attachShader(l,c(s.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D uC,uA,uB;uniform float uT,uP,uLv,uR,uFlash,uStep;uniform vec4 uG;uniform vec3 uDot;uniform vec2 uD[3];
float env(float p,float t0,float w){float d=(p-t0)/w;return exp(-d*d);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float spark(vec2 gp,float th,float sp){vec2 gi=floor(gp),gf=fract(gp)-.5;float r=h21(gi);vec2 o=(vec2(h21(gi+3.1),h21(gi+7.7))-.5)*.5;float tw=pow(.5+.5*sin(uT*sp*(1.+r*2.)+r*40.),9.);vec2 d=gf-o;
 return step(th,r)*tw*(smoothstep(.2,0.,length(d))+.6*(exp(-abs(d.x)*26.)*exp(-abs(d.y)*5.)+exp(-abs(d.y)*26.)*exp(-abs(d.x)*5.)));}
float rimS(vec2 p){float a=uR*.5-.5,r=.43,tot=4.*a+6.2832*r;vec2 d=p-vec2(uR*.5,.5);float s;
 if(abs(d.x)<=a){s=d.y<0.?d.x+a:2.*a+3.1416*r+(a-d.x);}else if(d.x>a){s=2.*a+(atan(d.y,d.x-a)+1.5708)*r;}else{float th=atan(d.y,d.x+a);s=4.*a+3.1416*r+(th>0.?th-1.5708:th+4.7124)*r;}
 return s/tot;}
// 一道流光：每次从不同的地方起，先慢后快再慢地滑过大半圈，淡进淡出；头是软的，后面拖一条长尾
float streak(float sN,float t,float period,float seed,float dir){float ph=t/period+seed,k=fract(ph),n=floor(ph);float e=k*k*(3.-2.*k);float s0=fract(h21(vec2(n,seed*7.3))+e*.62);
 float ds=fract((dir>0.?sN:1.-sN)-s0+.5)-.5;float g=ds>0.?exp(-ds*ds/.0005):exp(ds/.085);return g*pow(max(0.,sin(3.1416*k)),.8);}
void main(){
 vec4 c=texture2D(uC,v);vec3 a=texture2D(uA,v).rgb,b=texture2D(uB,v).rgb;int lv=int(uLv+.5);
 float tier=lv<=4?0.:lv<=7?1.:2.,gs=lv<=4?.76:.84;
 vec2 q=(v-uG.xy)/uG.zw/gs;float ang=atan(-q.y,q.x),rad=length(q);
 float L0=b.r,L1=a.r,L2=a.g,L3=a.b,glyph=max(max(L0,L1),max(L2,L3)),metal=b.g,field=b.b;
 // 遮罩里三颗小方钉都算金属；没亮的那几颗不该反光
 for(int i=0;i<3;i++){if(float(i)>=uStep){vec2 dd=abs(v-uD[i])/(uG.zw*.2);metal*=step(1.,max(dd.x,dd.y));}}
 float add=0.;vec3 tint=vec3(0.);vec3 base=c.rgb;
 float d=v.x+(.5-v.y)*.3/uR;
 // 平时：最上面一层轻轻呼吸；五级起隔几秒过一道光
 add+=L3*(.04+.08*(.5+.5*sin(uT*1.3)));
 if(tier>=1.){float s=fract(uT/6.5),pos=mix(-.3,1.3,smoothstep(0.,.3,s));add+=exp(-pow((d-pos)/.05,2.))*(metal*.55+glyph*.45+field*.1);}
 // 越往后，一直在动的东西越多。下面每一级在前面的基础上再加
 vec2 fq=(v-uG.xy)*vec2(uR,1.);float fa=atan(-fq.y,fq.x),fr=length(fq);vec2 pa=vec2(v.x*uR,v.y);
 float sd=length(vec2(max(abs(pa.x-uR*.5)-(uR*.5-.5),0.),pa.y-.5))-.48;
 float rimM=metal*step(-.15,sd),inner=1.-step(-.15,sd),letters=metal*inner*step(uG.x+uG.z*1.2,v.x);
 float sN=rimS(pa),lum=dot(c.rgb,vec3(.3,.5,.2)),rimL=rimM*(.3+lum*1.5);
 float well=step(max(abs(q.x),abs(q.y))*gs,.9)*(1.-glyph)*(1.-metal)*(1.-field);
 float spin1=pow(max(0.,cos((fa-uT*.28)*2.)),11.),spin2=pow(max(0.,cos((fa+uT*.22)*2.+1.)),11.);
 if(lv==1){float m=mod(uT,8.);add+=(L0*env(m,.6,.35)+L1*env(m,1.1,.35)+L2*env(m,1.6,.35)+L3*env(m,2.1,.35))*.26;}
 if(lv==2){float n=floor(uT/1.7),k=fract(uT/1.7);vec2 cell=clamp(floor((q*.5+.5)*3.),0.,2.);float pick=floor(h21(vec2(n,3.))*9.);add+=(L1+L2)*step(abs(cell.x+cell.y*3.-pick),.5)*sin(3.1416*k)*.42;}
 if(lv==3){float m=mod(uT,7.),x=q.x*.5+.5;add+=(L3*exp(-pow((x-(m-.4)/.9)/.16,2.))*step(.4,m)*step(m,1.5)+L2*exp(-pow((x-(m-1.5)/.9)/.16,2.))*step(1.5,m)*step(m,2.6))*.42;}
 if(lv==4){float k=uT/2.2;add+=(L1*pow(.5+.5*cos(6.2832*k),3.)+L2*pow(.5+.5*cos(6.2832*(k-.333)),3.)+L3*pow(.5+.5*cos(6.2832*(k-.667)),3.))*.3;float s=fract(uT/9.),pos=mix(-.3,1.3,smoothstep(0.,.25,s));add+=exp(-pow((d-pos)/.05,2.))*(metal*.4+glyph*.3);}
 if(lv==5){float m=mod(uT,7.);add+=(L1*env(m,.5,.3)+L2*env(m,.95,.3)+L3*env(m,1.4,.3))*.32;add+=well*pow(.5+.5*sin(fr*34.-uT*1.5),10.)*.3;}
 if(lv==6){float m=mod(uT,6.);add+=(L0*env(m,.4,.28)+L1*env(m,.8,.28)+L2*env(m,1.2,.28)+L3*env(m,1.6,.28))*.3;add+=field*spin1*.26;tint+=well*vec3(.85,.92,1.)*spark(v*vec2(uR,1.)*34.,.84,1.2)*.9;}
 if(lv==7){vec2 c1=q-vec2(-.27,0.),c2=q-vec2(.27,0.);add+=(L1*pow(max(0.,cos(atan(-c1.y,c1.x)-uT*1.1)),8.)+L2*pow(max(0.,cos(atan(-c2.y,c2.x)+uT*1.1)),8.))*.5;
  add+=field*(spin1+spin2*.6)*.24;tint+=(rimM+letters)*vec3(1.,.93,.75)*spark(v*vec2(uR,1.)*30.,.9,1.6)*.9;}
 if(lv==8){add+=L3*(.16+.16*sin(uT*2.2));float m=mod(uT,4.6);add+=(L3*env(m,.3,.2)+L2*env(m,.55,.2)+L1*env(m,.8,.2)+L0*env(m,1.05,.22))*.38;
  add+=field*(spin1*.3+pow(.5+.5*sin(fr*30.-uT*2.),9.)*.2);add+=(L1+L2)*pow(.5+.5*sin(q.y*9.+uT*1.7+sin(q.x*7.+uT)),4.)*.2;
  add+=letters*pow(.5+.5*sin(v.x*uR*26.-uT*2.2+sin(v.y*18.+uT*1.3)*1.4),7.)*.42;tint+=rimL*vec3(1.,.95,.8)*streak(sN,uT,5.2,.0,1.)*1.2;
  tint+=(rimM+letters)*vec3(1.,.95,.8)*spark(v*vec2(uR,1.)*30.,.92,1.5)*.8;}
 if(lv==9){float f1=pow(max(0.,cos(ang*4.-uT*1.5)),22.),f2=pow(max(0.,cos(ang*4.+uT*1.1+1.3)),22.);add+=(L1*f1+L2*f2+L0*(f1+f2)*.5)*.8;
  float star=(exp(-abs(q.x)*26.)*exp(-abs(q.y)*4.)+exp(-abs(q.y)*26.)*exp(-abs(q.x)*4.))*pow(.5+.5*sin(uT*2.1),4.);tint+=vec3(1.,.9,.86)*star*.95;
  add+=field*(spin1*.3+spin2*.26);tint+=rimL*vec3(1.,.94,.78)*(streak(sN,uT,4.8,.0,1.)+streak(sN,uT,6.1,.41,-1.))*1.2;
  tint+=(rimM+letters)*vec3(1.,.96,.86)*spark(v*vec2(uR,1.)*26.,.84,2.)*1.1;add+=letters*pow(.5+.5*sin(v.x*uR*22.+v.y*9.-uT*2.6),9.)*.45;add+=L3*(.1+.14*sin(uT*2.6));}
 if(lv==10){tint+=(field+well)*vec3(.82,.9,1.)*spark(v*vec2(uR,1.)*24.,.72,1.4)*1.3;
  base=mix(base,base*(.9+.2*cos(6.2832*(v.x*1.1+v.y*.4+uT*.06)+vec3(0.,2.1,4.2))),metal*.6);
  float m=mod(uT,3.8);add+=(L3*env(m,.25,.18)+L2*env(m,.45,.18)+L1*env(m,.65,.2)+L0*env(m,.85,.22))*.42;
  for(int i=0;i<2;i++){float s=fract(uT/5.5+float(i)*.47);if(s<.12){float k=s/.12;vec2 hp=mix(vec2(.36+float(i)*.12,.14),vec2(.95,.6+float(i)*.12),k);vec2 dv=(v-hp)*vec2(uR,1.);vec2 dir=normalize(vec2(.58*uR,.46));float al=dot(dv,dir),ac=abs(dot(dv,vec2(-dir.y,dir.x)));
   tint+=field*vec3(.9,.95,1.)*exp(-ac*140.)*smoothstep(-.5,0.,al)*step(al,0.)*sin(k*3.1416)*1.6;}}
  float au=exp(-pow((v.y-(.5+.22*sin(v.x*uR*1.7+uT*.5)))/.13,2.))*(.5+.5*sin(v.x*uR*3.-uT*.8));tint+=field*mix(vec3(.2,1.,.75),vec3(.7,.4,1.),.5+.5*sin(v.x*uR*2.+uT*.3))*au*.18;
  tint+=well*vec3(.9,.92,1.)*pow(max(0.,cos(ang*4.+uT*.5)),26.)*exp(-rad*1.5)*.8;
  tint+=rimL*(vec3(.7,.9,1.)*streak(sN,uT,4.4,.0,1.)+vec3(1.,.75,.95)*streak(sN,uT,5.7,.37,-1.)+vec3(.75,1.,.85)*streak(sN,uT,7.1,.71,1.))*1.35;
  add+=letters*pow(.5+.5*sin(v.x*uR*18.-uT*2.4+v.y*6.),6.)*.4;tint+=(rimM+letters)*vec3(.95,.95,1.)*spark(v*vec2(uR,1.)*28.,.88,2.2)*1.;}
 // 自己的动作：碰到、升级时放一遍
 if(uP>=0.){float p=uP;float t0=0.,t1=.2,t2=.4,t3=.6;
  if(lv==2){vec2 cell=clamp(floor((q*.5+.5)*3.),0.,2.);float k=(cell.x+cell.y*3.)*.075;t0=1.2;t1=k;t2=k+.1;t3=k+.1;}
  else if(lv==3){float x=(q.x*.5+.5)*.35;t0=1.3;t3=x;t2=.45+x;t1=.95+step(.33,q.x*.5+.5)*.12+step(.66,q.x*.5+.5)*.12;}
  else if(lv==4){t0=.75;t1=0.;t2=.25;t3=.5;}
  else if(lv==5){float up=(.5+.5*q.y)*.22;t0=0.;t1=.15+up;t2=.42+up;t3=.7+up;}
  else if(lv==7){vec2 c1=q-vec2(-.27,0.),c2=q-vec2(.27,0.);t0=1.3;t1=fract(atan(-c1.y,c1.x)/6.2832+.5)*.55;t2=.5+fract(atan(-c2.y,c2.x)/6.2832)*.55;t3=1.1;}
  else if(lv==8){t3=0.;t2=.22;t1=.44;t0=.66;}
  else if(lv==9){float k=fract(ang/6.2832+.5)*.4;t0=k;t1=.2+k;t2=.4+k;t3=.75;}
  else if(lv==10){t3=0.;t2=.16+rad*.1;t1=.32+rad*.1;t0=.5+rad*.1;}
  add+=(L0*env(p,.12+t0,.17)*.75+L1*env(p,.12+t1,.17)+L2*env(p,.12+t2,.17)+L3*env(p,.12+t3,.17)*1.1)*.9;
  add+=glyph*env(p,1.62,.2)*.55;float pos=mix(-.3,1.3,clamp((p-1.25)/.75,0.,1.));add+=exp(-pow((d-pos)/.05,2.))*step(1.25,p)*step(p,2.05)*(metal*.6+field*.12+glyph*.3);}
 // 多亮一颗小方钉
 if(uDot.z>=0.){float z=uDot.z;float dd=length((v-uDot.xy)*vec2(uR,1.));tint+=vec3(1.)*(exp(-dd*46.)*env(z,.12,.16)*1.3+exp(-pow((dd-z*.2)/.012,2.))*max(0.,1.-z/.9)*.7);}
 vec3 col=base+(base*1.25+.07)*add+tint;col=mix(col,vec3(1.),uFlash*.9);
 gl_FragColor=vec4(col*c.a,c.a);}`)),s.linkProgram(l),!s.getProgramParameter(l,s.LINK_STATUS))throw Error(s.getProgramInfoLog(l)??`link`);s.useProgram(l),s.bindBuffer(s.ARRAY_BUFFER,s.createBuffer()),s.bufferData(s.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),s.STATIC_DRAW);let u=s.getAttribLocation(l,`p`);s.enableVertexAttribArray(u),s.vertexAttribPointer(u,2,s.FLOAT,!1,0,0);let d=Object.fromEntries([`uC`,`uA`,`uB`,`uT`,`uP`,`uLv`,`uR`,`uFlash`,`uStep`,`uG`,`uDot`,`uD`].map(e=>[e,s.getUniformLocation(l,e)])),f=new Map,p=!1;async function m(t){let n=f.get(t);if(n)return n;let r=await e(t);if(p)throw Error(`gone`);let i=s.createTexture();s.bindTexture(s.TEXTURE_2D,i),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.texImage2D(s.TEXTURE_2D,0,s.RGBA,s.RGBA,s.UNSIGNED_BYTE,r);for(let[e,t]of[[s.TEXTURE_MIN_FILTER,s.LINEAR],[s.TEXTURE_MAG_FILTER,s.LINEAR],[s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE],[s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE]])s.texParameteri(s.TEXTURE_2D,e,t);return f.set(t,i),i}let h=t(),g=null,_=-1,v=-1,y=[0,0],b=0,x=!0,S=0;function C(){let e=i.getBoundingClientRect(),t=Math.min(2,window.devicePixelRatio||1),n=Math.max(1,Math.round(e.width*t)),r=Math.max(1,Math.round(e.height*t));(i.width!==n||i.height!==r)&&(i.width=n,i.height=r),s.viewport(0,0,n,r)}function w(){if(!g||s.isContextLost())return;let e=t()-h,i=g.look;C(),s.clearColor(0,0,0,0),s.clear(s.COLOR_BUFFER_BIT),[[`uC`,g.c],[`uA`,g.a],[`uB`,g.b]].forEach(([e,t],n)=>{s.activeTexture(s.TEXTURE0+n),s.bindTexture(s.TEXTURE_2D,t),s.uniform1i(d[e],n)});let a=_<0?-1:e-_;a>n&&(_=-1,a=-1);let o=v<0?-1:e-v;o>r&&(v=-1,o=-1),s.uniform1f(d.uT,e),s.uniform1f(d.uP,a),s.uniform1f(d.uLv,i.level),s.uniform1f(d.uR,i.r),s.uniform1f(d.uFlash,b),s.uniform1f(d.uStep,i.step),s.uniform4fv(d.uG,i.g),s.uniform3f(d.uDot,y[0],y[1],o),s.uniform2fv(d.uD,[0,1,2].flatMap(e=>i.dots[e]??[-1,-1])),s.drawArrays(s.TRIANGLE_STRIP,0,4)}let T=()=>{p||(x&&!document.hidden&&w(),S=requestAnimationFrame(T))},E=(e,n,r)=>new Promise(i=>{let a=t();(function o(){if(p)return i();let s=Math.min(1,(t()-a)/r);b=e+(n-e)*s,s<1?requestAnimationFrame(o):i()})()});async function D(e){let[t,n,r]=await Promise.all([m(e.color),m(e.a),m(e.b)]);g={look:e,c:t,a:n,b:r}}let O=()=>{_=t()-h},k=new IntersectionObserver(e=>{x=e[0]?.isIntersecting??!0});k.observe(i);let A=e=>e.preventDefault();return i.addEventListener(`webglcontextlost`,A),await D(a),w(),S=requestAnimationFrame(T),{async set(e,n){p||(n===`up`?(await E(0,1,.22),await D(e),E(1,0,.5),O()):(await D(e),n===`step`&&(y=e.dots[e.step-1]??y,v=t()-h)))},play:O,dispose(){p=!0,cancelAnimationFrame(S),k.disconnect(),i.removeEventListener(`webglcontextlost`,A);for(let e of f.values())s.deleteTexture(e);s.deleteProgram(l),s.getExtension(`WEBGL_lose_context`)?.loseContext()}}}export{i as mountCapsule};