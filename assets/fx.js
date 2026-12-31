// Live WebGL backgrounds. If WebGL is missing, the CSS backgrounds stay in place.
(() => {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const HEAD = `precision highp float;uniform vec2 r;uniform float t;uniform vec2 m;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.62+n(p*2.03+7.)*.27+n(p*4.1+3.)*.11;}
`;
  const SH = {
    hero: `void main(){vec2 u=gl_FragCoord.xy/r;float a=r.x/r.y;vec2 p=vec2(u.x*a,u.y);vec2 mp=vec2(m.x*a,m.y);
float d=length(p-mp);p+=(p-mp)*.16*exp(-d*d*5.);
vec2 q=vec2(fb(p*1.15+vec2(0.,t*.07)),fb(p*1.15+vec2(5.2,-t*.06)));
vec2 w=vec2(fb(p*1.3+2.6*q+vec2(1.7,t*.05)),fb(p*1.3+2.6*q+vec2(8.3,-t*.045)));
float f=fb(p*1.1+2.4*w);
float ri=pow(.5+.5*sin(f*17.+w.x*6.+t*.12),5.);
float lt=smoothstep(1.02,.0,length((u-vec2(.13,.86))*vec2(1.,.92)));
vec3 ink=vec3(.059,.078,.098);vec3 c=ink;
c=mix(c,vec3(.17,.10,.66),lt*(.45+.75*q.x));
c=mix(c,vec3(.33,.38,.92),lt*lt*smoothstep(.42,.75,w.x)*.95);
c=mix(c,vec3(.55,.30,.78),lt*smoothstep(.48,.78,w.y)*.75);
c+=vec3(.36,.24,.95)*ri*(.10+.24*lt);
c+=vec3(.60,.26,.72)*ri*.10*smoothstep(.45,.7,q.y);
c+=vec3(.30,.20,.85)*.34*exp(-d*d*7.);
c=mix(ink,c,smoothstep(.0,.34,u.y));
c+=(h(gl_FragCoord.xy)-.5)*.014;gl_FragColor=vec4(c,1.);}`,
    marble: `void main(){vec2 p=gl_FragCoord.xy/r.y;vec2 mp=vec2(m.x*r.x/r.y,m.y);float d=length(p-mp);
p+=(p-mp)*.3*exp(-d*d*6.);p*=1.15;
vec2 q=vec2(n(p*1.2+t*.05),n(p*1.2+vec2(5.2,1.3)-t*.04));
vec2 w=vec2(n(p*1.1+3.2*q+vec2(1.7,9.2)+t*.03),n(p*1.1+3.2*q+vec2(8.3,2.8)));
float f=n(p*.9+3.*w)+.3*w.x;float v=.5+.5*sin(f*15.+t*.15);
vec3 c=mix(vec3(.075,.04,.22),vec3(.18,.09,.52),smoothstep(0.,.2,v));
c=mix(c,vec3(.384,.239,.886),smoothstep(.16,.45,v));c=mix(c,vec3(.68,.59,.97),smoothstep(.5,.95,v));
gl_FragColor=vec4(c,1.);}`,
    orb: `float g(vec3 p){for(int k=0;k<3;k++){float f=float(k);p+=.36*sin(p.yzx*vec3(2.3,2.6,2.1)+vec3(1.2,.7,2.)*f+vec3(t*.35,t*.28,-t*.3));}
return sin(5.*p.x+3.1*p.y)+.35*sin(6.*p.z+2.*p.y);}
void main(){vec2 u=(gl_FragCoord.xy-.5*r)/min(r.x,r.y);u.y-=.0;vec2 ms=(m-.5);
float an=atan(u.y,u.x);float R=.365*(1.+.03*sin(3.*an+t*.5)+.02*sin(5.*an-t*.4)+.008*sin(11.*an+t*.7));
float l=length(u);vec3 c=mix(vec3(.045,.063,.086),vec3(.13,.155,.21),clamp(.4+u.y*.45+.35*(fb(u*2.+t*.02)-.5),0.,1.));
vec2 sg=gl_FragCoord.xy/r.y*46.;vec2 si=floor(sg);float s=h(si);if(s>.965){float dd=length(fract(sg)-.5);c+=.5*smoothstep(.13,.0,dd)*(.5+.5*sin(t*1.2+s*400.));}
c+=vec3(.25,.16,.75)*.42*exp(-max(l-R,0.)*9.);
float e=1.5/min(r.x,r.y);
if(l<R+e){vec2 q=u/R;float z=sqrt(max(0.,1.-dot(q,q)));vec3 P=vec3(q,z);float o=.012;
float b=g(P);vec2 gr=vec2(g(P+vec3(o,0.,0.))-b,g(P+vec3(0.,o,0.))-b)/o;
vec3 N=normalize(vec3(q-.13*gr,z+.22));N.xy+=ms*.25;N=normalize(N);
float rf=pow(.5+.5*sin(N.x*3.1+1.1+t*.1)*cos(N.y*3.6-.6),2.2);
vec3 L=normalize(vec3(-.35+ms.x*1.6,.62+ms.y*1.2,.7));float sp=pow(max(dot(N,L),0.),24.);
float rim=pow(1.-z,3.);
vec3 k=vec3(.05,.053,.065)+vec3(.45,.46,.52)*rf+vec3(.95)*sp+vec3(.42,.27,1.)*rim*(.25+.75*max(N.x*.7+N.y*.3,0.));
c=mix(k,c,smoothstep(R-e,R+e,l));}
gl_FragColor=vec4(c,1.);}`
  };
  function run(host, kind, res) {
    if (!host) return;
    const cv = document.createElement('canvas');
    cv.className = 'gl'; cv.setAttribute('aria-hidden', 'true');
    const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return;
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, mk(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    const fs = mk(gl.FRAGMENT_SHADER, HEAD + SH[kind]);
    gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(kind, gl.getShaderInfoLog(fs)); return; }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a');
    const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n), ur = U('r'), ut = U('t'), um = U('m');
    let mx = .5, my = .5, x = .5, y = .5, on = false, raf = 0, time = 12, last = 0;
    const size = () => {
      const k = kind === 'orb' ? Math.min(devicePixelRatio, 1.25) * res : res;
      cv.width = Math.max(2, host.clientWidth * k | 0); cv.height = Math.max(2, host.clientHeight * k | 0);
      gl.viewport(0, 0, cv.width, cv.height); if (!raf) draw();
    };
    const draw = () => { gl.uniform2f(ur, cv.width, cv.height); gl.uniform1f(ut, time); gl.uniform2f(um, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const loop = now => {
      raf = 0; if (!on || document.hidden) { last = 0; return; }
      if (!last || now - last >= 15) {
        time += last ? Math.min((now - last) / 1000, .05) : 0; last = now;
        x += (mx - x) * .05; y += (my - y) * .05; draw();
      }
      raf = requestAnimationFrame(loop);
    };
    const go = () => { if (!raf && on && !still) { last = 0; raf = requestAnimationFrame(loop); } };
    cv.addEventListener('webglcontextlost', () => cv.remove());
    host.prepend(cv); size(); new ResizeObserver(size).observe(host);
    host.addEventListener('pointermove', e => { const b = host.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width; my = 1 - (e.clientY - b.top) / b.height; });
    new IntersectionObserver(es => { on = es[0].isIntersecting; go(); }).observe(host);
    document.addEventListener('visibilitychange', go);
  }
  run(document.querySelector('.hero'), 'hero', .5);
  run(document.querySelector('.bi'), 'marble', .6);
  run(document.querySelector('.orb'), 'orb', 1);
})();
