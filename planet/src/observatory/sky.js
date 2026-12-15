import * as T from 'three'
import { random, tau } from './atelier.js'

// A transparent, seamless sheet of ink stars. The light underneath it follows the journey.
function starPaper() {
  const c = document.createElement('canvas')
  const w = (c.width = 3072),
    h = (c.height = 1536)
  const ctx = c.getContext('2d')
  const mark = (x, y, r) => {
    ctx.beginPath()
    for (let i = 0; i < 10; i++) {
      const a = (tau * i) / 10 - 1.7
      const len = r * (i % 2 ? 0.37 : 1) * (0.78 + 0.45 * random())
      ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len)
    }
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
  ctx.lineWidth = 1.2
  ctx.strokeStyle = '#d39046'
  for (let i = 0; i < 6100; i++) {
    const x = random() * w,
      y = random() * h
    const r = 0.32 + random() ** 6 * 1.46
    ctx.fillStyle = i % 3 ? '#ffebbf' : '#e0ebff'
    ctx.globalAlpha = 0.24 + random() * 0.7
    if (i % 37 === 0) {
      const s = 4 + random() ** 2 * 10
      ctx.shadowColor = '#ffd38b'
      ctx.shadowBlur = s * 1.7
      ctx.globalAlpha = 0.94
      mark(x, y, s)
      ctx.shadowBlur = 0
    } else {
      ctx.beginPath()
      ctx.arc(x, y, r, 0, tau)
      ctx.fill()
    }
  }
  const tex = new T.CanvasTexture(c)
  tex.wrapS = T.RepeatWrapping
  return tex
}

export function heavens(scene) {
  const uniforms = {
    stars: { value: starPaper() },
    sunset: { value: 0 },
    aspect: { value: 1 },
    heading: { value: 0 },
    time: { value: 0 },
    light: { value: 1 },
    sun: { value: new T.Vector2() },
    warmth: { value: 1 },
    travel: { value: 0 },
  }
  const paint = new T.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    uniforms,
    vertexShader: `
   varying vec2 coord;
   void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
  `,
    fragmentShader: `
   varying vec2 coord;
   uniform sampler2D stars; uniform float sunset;
   uniform vec2 sun;
   uniform float aspect,heading,time,light,warmth,travel;
   float hash(vec2 p) {
     vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
     v+=dot(v,v.yzx+33.33);
     return fract((v.x+v.y)*v.z);
   }
   float noise(vec2 p) {
     vec2 i=floor(p), f=fract(p);
     f=f*f*(3.-2.*f);
     return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
   }
   float wash(vec2 p) {
     return .5*noise(p)+.27*noise(p*2.1)+.15*noise(4.6*p)+.08*noise(9.5*p);
   }
   void main(){
     vec2 p=vec2((coord.x-.5)*aspect,coord.y);
     vec2 sheet=p+vec2(.23*sin(heading),0.);
     vec2 delta=p-vec2((sun.x-.5)*aspect,sun.y);
     float d=length(delta);
     float grain=hash(gl_FragCoord.xy)-.5;
     float cloud=wash(sheet*vec2(3.,9.)+vec2(.003*time,0.))-.5;
     float haze=exp(-4.4*abs(p.y-.42-.19*sheet.x+.25*cloud));
     float paper=wash(sheet*39.);
     float low=clamp(1.-abs(p.y-.44)*1.86+cloud*.27,0.,1.);
     vec3 night=mix(vec3(.025,.06,.142),vec3(.10,.225,.377),low);
     night+=vec3(.07,.125,.16)*haze*(1.+cloud*2.);
     vec3 warm=mix(vec3(.13,.22,.36),vec3(.83,.43,.29),warmth);
     float az=exp(-3.2*d)*(.85+cloud*.46);
     vec3 sky=night+light*warm*(az+low*low*.31);
     sky+=vec3(.96,.46,.15)*exp(-10.*d)*light;
     float radius=min(.061,aspect*.087)+.0015*cloud;
     float edge=1.-smoothstep(radius-.001,radius+.001,d+.0013*(paper-.5));
     float horizon=.396+.008*noise(vec2(p.x*11.,0.))+.012*sin(p.x*8.);
     float above=smoothstep(horizon-.002,horizon+.002,p.y);
     float band=exp(-9.*abs(p.y-horizon));
     sky+=sunset*band*vec3(1.,.37,.064)*(.24+light);
     sky=mix(sky,vec3(1.,.65+.32*light,.24+.51*light)+grain*.03,edge*max(light,sunset));
     sky=mix(sky,vec3(.048,.065,.125)+.13*band*vec3(1.,.45,.21),sunset*(1.-above));
     vec2 st=vec2(.54+p.x*.51+heading/6.2831853,coord.y*.87+.06);
     vec4 starsInk=texture2D(stars,st);
     float flicker=.87+.13*sin(time*1.75+floor(st.x*80.)+floor(st.y*60.));
     sky+=starsInk.rgb*starsInk.a*(1.-sunset*(1.-above))*(1.-light*exp(-4.*d))*flicker;
     sky+=grain*.032+(paper-.5)*.052;
     gl_FragColor=vec4(sky*(1.-.35*travel),1.);
   }`,
  })
  const sky = new T.Mesh(new T.PlaneGeometry(2, 2), paint)
  sky.frustumCulled = false
  sky.renderOrder = -999
  scene.add(sky)
  return (aspect, angle, time, day, x, y, warmth, travel, sunset) => {
    uniforms.sunset.value = sunset
    uniforms.aspect.value = aspect
    uniforms.heading.value = angle
    uniforms.time.value = time
    uniforms.sun.value.set(x, y)
    uniforms.light.value = day
    uniforms.warmth.value = warmth
    uniforms.travel.value = travel
  }
}
