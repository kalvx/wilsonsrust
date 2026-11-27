import * as THREE from 'three';

export function createSculpture(canvas,{reduced=false}={}){
 const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});renderer.setClearColor(0x000000,0);renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.25:1.7));
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,1,.1,60);camera.position.set(0,.1,7.5);
 const root=new THREE.Group();scene.add(root);const material=new THREE.ShaderMaterial({transparent:true,uniforms:{time:{value:0},energy:{value:.45},accent:{value:new THREE.Color('#c7f88b')}},vertexShader:`uniform float time;uniform float energy;varying vec3 vNormal;varying vec3 vPosition;varying vec3 vEye;
 float wave(vec3 p){return sin(p.x*3.8+time*.45)*sin(p.y*4.2-time*.3)*cos(p.z*3.5+time*.25);}
 void main(){float d=wave(position)*(.11+energy*.09);vec3 p=position+normal*d;vNormal=normalize(normalMatrix*normal);vPosition=p;vec4 q=modelViewMatrix*vec4(p,1.);vEye=-q.xyz;gl_Position=projectionMatrix*q;}`,
 fragmentShader:`uniform float time;uniform vec3 accent;varying vec3 vNormal;varying vec3 vPosition;varying vec3 vEye;
 void main(){vec3 n=normalize(vNormal),eye=normalize(vEye);float rim=pow(1.-abs(dot(n,eye)),2.);float stripe=pow(max(0.,sin(n.y*7.+n.x*3.-time*.08)),16.);float light=pow(max(0.,dot(n,normalize(vec3(-.5,.8,1.)))),12.);float shadow=.5+.5*sin(n.y*8.+vPosition.x*2.);vec3 c=vec3(.055,.075,.067)+vec3(.3,.35,.3)*shadow+vec3(.75,.8,.68)*light+accent*(stripe*.2+rim*.6);gl_FragColor=vec4(c,.95);}`});
 const core=new THREE.Mesh(new THREE.IcosahedronGeometry(1.15,5),material);root.add(core);const orbitMaterial=new THREE.MeshBasicMaterial({color:0xb1c99d,transparent:true,opacity:.52,depthWrite:false}),orbits=[];
 for(let i=0;i<5;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(1.5+i*.14,i===0?.025:.006,6,180,i===3?Math.PI*1.6:Math.PI*2),orbitMaterial);ring.rotation.set(.4+i*.37,i*.55,i*.41);orbits.push(ring);root.add(ring);}
 const pinMat=new THREE.MeshBasicMaterial({color:0xd8ffab}),pins=[];for(let i=0;i<11;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(.035,.035,.14),pinMat);pins.push(p);root.add(p);}
 const pos=new Float32Array(500*3);for(let i=0;i<500;i++){const a=i*2.399963,r=2.1+(i%19)*.08,y=Math.sin(i*4.14)*2;pos[i*3]=Math.sin(a)*r;pos[i*3+1]=y;pos[i*3+2]=Math.cos(a)*r;}
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(pos,3));const particles=new THREE.Points(geometry,new THREE.PointsMaterial({size:.012,color:0xc7f88b,transparent:true,opacity:.5,depthWrite:false}));root.add(particles);
 const pointer={x:0,y:0},rotation={x:.1,y:-.2};let mode='worlds',running=true,inView=true,reduce=reduced,last=0,frame=0,dragging=false,turn=0;
 const resize=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();render(performance.now());};
 function render(now){if(!running)return;const t=reduce?4:now*.001;material.uniforms.time.value=t;root.rotation.x=rotation.x+pointer.y*.12;root.rotation.y=rotation.y+pointer.x*.16+(reduce?0:t*.035)+turn;root.rotation.z=mode==='intelligence'?.2:mode==='archives'?-.3:0;
  for(let i=0;i<orbits.length;i++){orbits[i].rotation.z=i*.41+t*.025*(i%2?-1:1);orbits[i].rotation.y=i*.55+t*.015;}
  pins.forEach((p,i)=>{const a=i*Math.PI*2/11+t*.07,r=1.8;p.position.set(Math.sin(a)*r,Math.cos(a)*r,Math.sin(a*3)*.2);p.lookAt(0,0,0);});
  if(mode==='archives'){core.scale.set(1.04,.85,1.04);material.uniforms.energy.value=.1;}else if(mode==='intelligence'){core.scale.set(.9,1.15,.9);material.uniforms.energy.value=.9;}else{core.scale.setScalar(1);material.uniforms.energy.value=.45;}
  renderer.render(scene,camera);
 }
 function tick(now){if(!running)return;frame=requestAnimationFrame(tick);if(reduce||!inView||document.hidden)return;if(now-last<(innerWidth<700?33:16))return;last=now;rotation.x+=(pointer.y*.1-rotation.x)*.035;rotation.y+=(-.2+pointer.x*.18-rotation.y)*.035;render(now);}
 const move=e=>{const r=canvas.getBoundingClientRect();pointer.x=(e.clientX-r.left)/r.width*2-1;pointer.y=(e.clientY-r.top)/r.height*2-1;if(dragging)turn+=e.movementX*.003;if(reduce)render(performance.now());};canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerdown',()=>dragging=true);window.addEventListener('pointerup',()=>dragging=false);canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn+=(e.key==='ArrowRight'?1:-1)*.2;render(performance.now());}});
 const observer=new ResizeObserver(resize);observer.observe(canvas);const intersection=new IntersectionObserver(entries=>inView=entries[0].isIntersecting);intersection.observe(canvas);resize();frame=requestAnimationFrame(tick);
 return {setMode(value){mode=value;material.uniforms.accent.value.set(value==='worlds'?'#c7f88b':value==='intelligence'?'#b79afa':'#8bdbe9');orbitMaterial.color.copy(material.uniforms.accent.value);render(performance.now());},setReduced(value){reduce=value;render(performance.now());},dispose(){running=false;cancelAnimationFrame(frame);observer.disconnect();intersection.disconnect();renderer.dispose();scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});}};
}
