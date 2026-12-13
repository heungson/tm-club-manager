import * as T from '../node_modules/three/build/three.module.js';

export function createRoom(canvas, level) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
  const scene = new T.Scene();
  scene.background = new T.Color(0xffebc2);
  const camera = new T.PerspectiveCamera(38, 1, .1, 40);
  const light = new T.DirectionalLight(0xfff0d9, 2.45);
  light.position.set(4, 6, 5);
  const rimLight = new T.DirectionalLight(0xffda91, 1.42);
  rimLight.position.set(-3,3,-3);
  scene.add(light, rimLight, new T.HemisphereLight(0xfff7ed, 0xffcfaf, 1.46));
  const ball = new T.SphereGeometry(1, 24, 16);
  const cube = new T.BoxGeometry();
  const tube = new T.CylinderGeometry(1, 1, 1, 24);
  const finishes = new Map();
  function group(parent, x, y, z) {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x,y,z);
    return g;
  }
  function shape(parent, geometry, color, x,y,z, w,h,d) {
    if (!finishes.has(color)) finishes.set(color, new T.MeshLambertMaterial({ color }));
    const mesh = new T.Mesh(geometry, finishes.get(color));
    mesh.position.set(x,y,z);
    mesh.scale.set(w,h,d);
    parent.add(mesh);
    return mesh;
  }
  const wood = 0xb66b3d, oak = 0xeaa860, pine = 0x225548, cream = 0xffe7bb, dark = 0x332838;
  shape(scene,cube,wood,0,-.15,2,20,.3,20);
  shape(scene,cube,pine,0,3,-2,16,8,.2);
  shape(scene,cube,oak,0,.16,0,14,.32,3.8);
  shape(scene,cube,wood,0,.18,-.1,14,.32,3.8);
  shape(scene,tube,0x923f30,0,.36,0,1.65,.04,1.27);
  for (const side of [-1,1]) {
    for (let i=0;i<8;i++) shape(scene,cube,wood,side*(1.72+i*.24),2.5,-1.82,.17,5,.15);
    shape(scene,cube,0xffd998,side*2.57,2.68,-1.7,1.26,2.1,.1);
    shape(scene,cube,pine,side*2.57,2.68,-1.6,.07,2.12,.1);
    shape(scene,cube,pine,side*2.57,2.77,-1.6,1.3,.07,.1);
    shape(scene,tube,dark,side*1.92,4.75,-.55,.018,2,.018);
    shape(scene,ball,0xffcb5e,side*1.92,3.78,-.55,.27,.22,.27);
    shape(scene,ball,cream,side*1.92,3.65,-.55,.18,.16,.18);
    const plant=group(scene,side*2.21,.37,-.53);
    shape(plant,tube,0xd47b47,0,.27,0,.34,.54,.34);
    for (let j=-3;j<=3;j++) {
      const leaf=shape(plant,ball,j%2?0x74a553:0x41865b,j*.13,1.01-Math.abs(j)*.08,Math.sin(j)*.18,.18,.64,.12);
      leaf.rotation.z=-j*.35;
    }
  }
  const sign = document.createElement('canvas');
  sign.width=1024; sign.height=256;
  const pen=sign.getContext('2d');
  pen.fillStyle='#ffebbf'; pen.textAlign='center'; pen.font='bold 96px Georgia';
  pen.fillText('Dongtan',512,111);
  pen.font='bold 70px Segoe UI'; pen.fillStyle='#ffd783'; pen.fillText('T O A S T M A S T E R S',512,208);
  const map=new T.CanvasTexture(sign);
  map.colorSpace=T.SRGBColorSpace;
  const logo=new T.Mesh(new T.PlaneGeometry(3.25,.81),new T.MeshBasicMaterial({map,transparent:true}));
  logo.position.set(0,3.64,-1.7);
  scene.add(logo);
  const podium=group(scene,-1.36,.36,.48);
  podium.rotation.y=.23;
  shape(podium,cube,pine,0,.58,0,.77,1.16,.55);
  shape(podium,cube,oak,0,1.19,0,.93,.1,.67);
  shape(podium,tube,dark,.25,1.4,0,.015,.35,.015);
  shape(podium,ball,dark,.25,1.58,0,.056,.056,.1);
  shape(podium,tube,oak,0,.8,.29,.19,.03,.19).rotation.x=Math.PI/2;
  const rim=new T.TorusGeometry(1,.085,6,24);
  const arc=new T.TorusGeometry(1,.21,6,12,Math.PI);
  const ink=0x352325, gold=0xffb531, orange=0xff7924, mint=0x99cea0;
  const cast={
    Mina:[0xffd551,0x24533c],
    Jay:[0x965330,0xffc467],
    Nari:[0xffefda,0xe97665],
    Leo:[0xe57933,0x417e9a],
  };
  function animal(name) {
    const [fur,vest]=cast[name];
    const duck=name==='Mina', bear=name==='Jay', bunny=name==='Nari', fox=name==='Leo';
    const actor=group(scene,0,0,0);
    const body=group(actor,0,.35,0);
    const head=group(body,0,1.35,0);
    const eyes=[], arms=[];
    shape(body,ball,fur,0,.31,0,.505,.5,.404);
    shape(body,ball,vest,0,.55,0,.51,.47,.42);
    shape(body,ball,fur,0,.91,.338,.145,.18,.069);
    for(const y of [.46,.65]) shape(body,ball,gold,0,y,.416,.046,.046,.029);
    shape(head,ball,fur,0,0,0,.705,.60,.56);
    if (duck) {
      shape(head,ball,fur,-.04,.589,0,.172,.081,.108).rotation.z=.18;
      shape(head,ball,fur,.06,.63,0,.064,.128,.072).rotation.z=-.58;
      shape(head,ball,orange,0,-.082,.562,.206,.069,.145);
    } else {
      shape(head,ball,cream,0,-.143,.495,.288,.197,.12);
      shape(head,ball,bunny?0xe88079:ink,0,-.081,.611,.074,.048,.04);
    }
    const mouth=group(head,0,-.16,duck?.59:.61);
    shape(mouth,ball,0x70262a,0,0,0,.13,.092,.061);
    shape(mouth,ball,0xfa8072,0,-.041,.044,.074,.033,.019);
    if(duck) shape(mouth,ball,orange,0,-.084,-.011,.149,.042,.105);
    if(bear) shape(head,cube,ink,0,.04,.566,.119,.025,.027);
    for(const s of [-1,1]) {
      if (!duck) {
        const ear=group(head,s*(bunny?.259:.451),bunny?.64:.426,-.06);
        ear.rotation.z=-s*(bunny?.24:.44);
        const radius=bunny?.146:.213, length=bunny?.36:fox?.29:.21;
        shape(ear,ball,fur,0,0,0,radius,length,.146);
        shape(ear,ball,bear?0x673725:0xffad94,0,0,.088,radius*.62,length*.72,.068);
        if (fox) {
          shape(head,ball,cream,s*.446,-.177,.398,.184,.151,.072).rotation.y=s*.65;
          shape(head,ball,cream,s*.252,.213,.49,.085,.042,.027);
        }
      }
      const eye=group(head,s*.253,.035,.526);
      eye.rotation.y=s*.26;
      shape(eye,ball,ink,0,0,0,.073,.096,.042);
      shape(eye,ball,0xffffff,.018,.04,.037,.021,.022,.01);
      eyes.push(eye);
      shape(head,ball,0xff966a,s*.396,-.098,.458,.091,.058,.02).rotation.y=s*.52;
      if(bear) shape(head,rim,ink,s*.243,.032,.572,.19,.19,.19);
      const paw=duck?orange:fox?ink:fur;
      shape(actor,ball,paw,s*.212,.139,0,.163,.19,.155);
      shape(actor,ball,paw,s*.222,.093,.088,.187,.096,.244);
      const arm=group(body,s*.414,.707,0);
      shape(arm,ball,fur,0,-.214,0,.15,.322,.17);
      shape(arm,ball,duck?fur:paw,0,-.426,.026,.14,.141,.141);
      arms.push(arm);
    }
    return {actor,body,head,arms,eyes,mouth};
  }
  const members=Object.fromEntries(Object.keys(cast).map(name=>[name,animal(name)]));
  const notebook=group(members.Jay.body,-.33,.52,.56);
  notebook.rotation.set(-.68,-.19,-.18);
  shape(notebook,cube,cream,0,0,0,.45,.55,.05);
  shape(notebook,cube,pine,0,0,.032,.47,.57,.02);
  for(let j=-2;j<=2;j++) shape(notebook,tube,gold,j*.08,.28,0,.014,.09,.014);
  const robot=group(scene,1.49,2.13,0);
  const shell=ball.clone();
  const pos=shell.attributes.position;
  const curve=x=>Math.sign(x)*Math.pow(Math.abs(x),.56);
  for(let i=0;i<pos.count;i++) pos.setXYZ(i,curve(pos.getX(i)),curve(pos.getY(i)),curve(pos.getZ(i)));
  shell.computeVertexNormals();
  shape(robot,shell,mint,0,0,0,.432,.337,.314);
  shape(robot,shell,ink,0,0,.196,.364,.258,.158);
  shape(robot,ball,mint,0,-.443,0,.221,.204,.193);
  shape(robot,tube,oak,0,.392,0,.022,.205,.022);
  shape(robot,ball,gold,0,.53,0,.079,.079,.079);
  const smile=shape(robot,ball,cream,0,-.094,.36,.053,.032,.017);
  for(const s of [-1,1]) {
    shape(robot,ball,cream,s*.438,0,0,.079,.145,.136);
    shape(robot,arc,cream,s*.157,.01,.358,.061,.075,.058);
    shape(robot,ball,oak,s*.31,-.35,0,.182,.048,.053).rotation.z=-s*.39;
    shape(robot,ball,cream,s*.46,s===1?-.427:-.26,.05,.09,.096,.09);
  }
  const card=group(robot,-.521,.014,.088);
  card.rotation.z=.19;
  shape(card,shell,gold,0,0,0,.176,.232,.036);
  const signal=shape(card,shell,0x267651,0,0,.026,.156,.213,.026);
  shape(card,rim,cream,0,-.015,.063,.093,.093,.093);
  shape(card,cube,cream,0,.113,.06,.058,.032,.018);
  shape(card,cube,cream,.014,.004,.063,.014,.065,.016).rotation.z=-.57;
  const shadow=shape(scene,tube,0x703129,0,.388,.15,.552,.008,.29);
  let lead, sceneIndex=0;
  let frame, last=0, angle=0, target=0, distance=6.4, zoom=6.4, talking=false, bow=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function resize() {
    const width=canvas.clientWidth, height=canvas.clientHeight;
    if (!width || !height) return;
    const ratio=Math.min(1.4,960/width,800/height);
    renderer.setSize(Math.round(width*ratio),Math.round(height*ratio),false);
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
    render(performance.now());
  }
  function render(now) {
    const t=now*.001, motion=!reduced.matches, speaking=talking && motion;
    angle+=motion?(target-angle)*.13:target-angle;
    distance+=motion?(zoom-distance)*.11:zoom-distance;
    camera.position.set(angle*distance,1.97,distance);
    camera.lookAt(.06,1.91,.15);
    const open=speaking?level():0;
    const onStage=sceneIndex===5;
    robot.position.y=(onStage?2.02:2.23)+(motion?.067*Math.sin(t*2.8):0);
    robot.rotation.y=onStage?angle-.04:-.33+angle;
    robot.rotation.z=motion?.09*Math.sin(t*2):0;
    smile.scale.y=.029+(onStage?open*.056:0);
    if (lead) {
      const {actor,body,head,arms,eyes,mouth}=lead;
      actor.rotation.y=angle*.72;
      body.rotation.z=motion?.034*Math.sin(t*1.9):0;
      body.rotation.x=motion && bow>now ? .53*Math.sin((bow-now)*Math.PI/850):0;
      head.rotation.y=speaking?.184*Math.sin(t*1.42):0;
      head.rotation.z=motion?.092*Math.cos(t*1.83):0;
      head.rotation.x=speaking?.054*Math.sin(t*4.2):0;
      mouth.scale.y=.33+.87*open;
      mouth.position.y=(lead===members.Mina?-.11:-.142)-.046*open;
      for(const eye of eyes) eye.scale.y=motion && t%4<.135?.1:1;
      arms.forEach((arm,i)=>{
        const lift=speaking?.5+.5*Math.sin(t*2.1+i*3):0;
        arm.rotation.z=(i?1:-1)*(.32+lift*1.52);
        arm.rotation.x=-.39-.77*lift;
      });
    }
    for(const member of Object.values(members)) {
      if(member!==lead && member.actor.visible) member.head.rotation.x=-.18+(motion?.07*Math.sin(t*3+member.actor.position.x):0);
    }
    renderer.render(scene,camera);
  }
  function tick(now) {
    const moving=talking || bow>now || Math.abs(target-angle)>.002 || Math.abs(zoom-distance)>.01;
    if (!document.hidden && now-last>=(moving?49:160)) { render(now); last=now; }
    if (!reduced.matches) frame=requestAnimationFrame(tick);
  }
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove=e=>{
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    target=T.MathUtils.clamp(target-e.movementX*.003,-.31,.31);
    if (reduced.matches) render(performance.now());
  };
  frame=requestAnimationFrame(tick);
  return {
    scene(index,host) {
      sceneIndex=index;
      lead=members[host];
      shadow.visible=!!lead;
      robot.position.x=lead?1.47:0;
      robot.scale.setScalar(lead?.86:1.65);
      signal.material.color.setHex(0x267651);
      notebook.visible=host!=='Jay';
      const listeners=host==='Jay'?[members.Mina,members.Nari]:[members.Jay,host==='Nari'?members.Leo:members.Nari];
      for(const member of Object.values(members)) {
        const {actor,head,arms,body}=member;
        const seat=listeners.indexOf(member);
        actor.visible=member===lead || seat>=0;
        actor.scale.setScalar(member===lead?1:.69);
        if (member===lead) actor.position.set(0,.38,.15);
        else actor.position.set(seat===0?-1.24:1.3,-.13,2.83);
        actor.rotation.y=seat===0?1.22:-1.36;
        head.rotation.set(0,0,0);
        body.rotation.set(0,0,0);
        for(const arm of arms) arm.rotation.set(-1.1,0,0);
        for(const eye of member.eyes) eye.scale.y=1;
      }
      target=[0,-.14,.16,-.08,.1][index%5];
      zoom=[3,6].includes(index)?5.48:6.36;
      resize();
    },
    signal(left) { signal.material.color.setHex(left<=0?0xd33326:left<=5?0xffb522:0x267651); },
    speak(value) { talking=value; },
    bow() { bow=performance.now()+850; },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.onpointerdown=canvas.onpointermove=null;
      for(const mat of finishes.values()) mat.dispose();
      for(const item of [ball,cube,tube,rim,arc,shell,map,logo.geometry,logo.material,renderer]) item.dispose();
    }
  };
}
