(()=>{
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false}),W=512,H=320
let seed=517,rand=()=>((seed=seed*16807%2147483647)/2147483647),r=n=>Math.floor(rand()*n)
function layer(){const c=document.createElement('canvas');c.width=W;c.height=H;return c.getContext('2d')}
const sky=layer()
function dot(c,x,y,color,w=1,h=1){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
function grad(c,y,z,colors){let g=c.createLinearGradient(0,y,0,z);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));dot(c,0,y,g,W,z-y)}
grad(sky,0,H,['#090a15','#121427','#21223c','#202039','#0c0d1c'])
const sin=Math.sin
for(const [x,y,color] of [[90,216,'#878bc34d'],[380,220,'#cb95ba39'],[260,242,'#6668af36']]){
 let g=sky.createRadialGradient(x,y,0,x,y,165);g.addColorStop(0,color);g.addColorStop(1,'transparent');dot(sky,0,0,g,W,H)
}
const stars=Array.from({length:650},()=>[r(W),r(208),rand()*7,rand()])
const soft=layer(),scene=sky
const chip=document.createElement('canvas')
function requiredSpan(){return Math.max(1024,Math.ceil((innerWidth*280/(innerHeight*.44)+32)/256)*256)}
let span=requiredSpan()
chip.width=span*2;chip.height=560;chip.setAttribute('aria-hidden','true')
chip.style.cssText='position:fixed;inset:auto auto 0 50%;width:auto;height:44vh;object-fit:contain;transform:translateX(-50%);pointer-events:none;z-index:-1'
canvas.after(chip)
const g=chip.getContext('2d');g.scale(2,2)
const base=document.createElement('canvas');base.width=span*2;base.height=560
const bg=base.getContext('2d')
const sheen=document.createElement('canvas');sheen.width=span*2;sheen.height=560
const h=sheen.getContext('2d');h.scale(2,2)
function project(x,y){
 const k=1/(1-.22*y)
 return [span/2+(x-.5)*696+(k-1)*360*Math.tanh((x-.5)*696/360),49+143*y*k]
}
function at(j,u){
 const z=u*7-.5,m=Math.floor(z),p=z-m
 let s=(j+m)%2?-1:1
 if(j+s< -3||j+s>6)s=0
 let a=Math.min(1,Math.max(0,(Math.abs(p%0.5-.25)-.035)/.156))
 const v=j+s*.474*(1-a*a*(3-2*a))
 return project(u,.076+.1696*v)
}
function build(d){
 g.clearRect(0,0,span,280)
 h.clearRect(0,0,span,280)
 for(let j=-3;j<7;j++){
 const path=new Path2D()
 for(let i=480-span;i<=480+span;i++)path.lineTo(...at(j,i/960))
 const b=.08+d*.076*Math.min(12,(j-2.9)**2)
 g.globalAlpha=[.65,.72,.84,.9,.92,.94,1,.87,.69,.54][j+3]
 for(const [w,color,blur] of [[12,'#aaa3fa50',5],[4,'#7779b299',1],[1.85,'#b4befe',0],[.8,'#edf0ff',0]]){
 g.filter='blur('+2*(b+blur)+'px)';g.strokeStyle=color;g.lineWidth=w;g.stroke(path)
 }
 h.filter='blur('+2*b+'px)';h.strokeStyle='white';h.lineWidth=3;h.stroke(path)
 for(let m=-span/120|0;m<7+span/120;m++)if((m+j)%2===0&&j<6)for(let phase of [.25,.75]){
 const [x,y]=project((m+.5+phase)/7,.076+.1696*(j+.5))
 g.fillStyle='#ffe1ce';g.beginPath();g.ellipse(x,y,2.6,1.8,0,0,7);g.fill()
 }
 }
 for(const c of [g,h]){
 c.filter='none';c.globalAlpha=1;c.globalCompositeOperation='destination-in'
 const fade=c.createLinearGradient(0,0,0,280)
 for(const [y,a] of [[0,0],[.12,.04],[.24,.2],[.4,.65],[.53,1],[.78,.91],[1,.18]])fade.addColorStop(y,'rgba(0,0,0,'+a+')')
 c.fillStyle=fade;c.fillRect(0,0,span,280);c.globalCompositeOperation='source-over'
 }
 g.filter=h.filter='none';g.globalAlpha=1;bg.clearRect(0,0,span*2,560);bg.drawImage(chip,0,0)
}
const compact=matchMedia('(max-width: 540px)')
function single(t){
 g.clearRect(0,0,span,280)
 const w=innerWidth*280/(innerHeight*.44)
 g.save();g.translate(span/2,135);g.scale(w/400,w/400)
 const track=new Path2D('M-220 -34 H-155 C-110 -34 -125 -2 -91 -2 S-66 -44 -17 -44 H17 C66 -44 57 -2 91 -2 S110 -34 155 -34 H220')
 const beam=g.createLinearGradient(-200,0,200,0)
 const x=(t*.27+.32)%1
 for(let i=0;i<=100;i++){
 const v=Math.exp(-((i/100-x)**2)*360)
 beam.addColorStop(i/100,'rgb('+(163+92*v)+','+(171+75*v)+',255)')
 }
 for(let side of [1,-1]){
 g.save();g.scale(1,side)
 for(const [size,blur,opacity] of [[24,19,.33],[6,5,.7],[1.6,blurPx*.14,1]]){
 g.filter='blur('+blur*w/200+'px)';g.lineWidth=size;g.strokeStyle=beam;g.globalAlpha=opacity;g.stroke(track)
 }
 g.restore()
 }
 for(let cx of [-91,91]){
 const cy=0
 const glow=g.createRadialGradient(cx,cy,0,cx,cy,23)
 glow.addColorStop(0,'#ffe5df');glow.addColorStop(.2,'#f2c7fb77');glow.addColorStop(1,'#cba6f700')
 {g.fillStyle=glow;g.fillRect(cx-23,-23,46,46)}
 }
 g.restore()
}
compact.addEventListener('change',()=>frame(time))
function light(t){
 if(compact.matches)return single(t)

 g.clearRect(0,0,span,280);g.drawImage(base,0,0,span,280)
 h.globalCompositeOperation='source-in'
 const c=h.createLinearGradient(0,0,span,0)
 for(let i=0;i<=span/4;i++){
 let a=((1+Math.cos((i-span/8+128)*.068-t*2.1))/2)**60
 c.addColorStop(i*4/span,'rgb('+Math.round(255*a)+','+Math.round(230*a)+','+Math.round(213*a)+')')
 }
 h.fillStyle=c;h.fillRect(0,0,span,280);h.globalCompositeOperation='source-over'
 g.globalCompositeOperation='lighter';g.drawImage(sheen,0,0,span,280)
 g.filter='blur(10px)';g.drawImage(sheen,0,0,span,280);g.filter='none';g.globalCompositeOperation='source-over'
}

window.addEventListener('resize',()=>{
 const next=requiredSpan()
 if(next===span){if(compact.matches)single(time);return}
 span=next
 for(const c of [chip,base,sheen])c.width=span*2
 g.scale(2,2);h.scale(2,2)
 build(blurPx);light(time)
})
const blurPx = 3.0
function adjust(){
 const d=blurPx
 build(d)
 canvas.style.filter='blur('+Math.min(.55,d*.13)+'px)'
 soft.globalAlpha=1
 soft.filter='none'
 soft.drawImage(scene.canvas,-10,-7,W+20,H+14)
 soft.filter='blur('+d+'px)'
 soft.drawImage(scene.canvas,-10,-7,W+20,H+14)
 soft.filter='none'
 soft.globalAlpha=.10
 soft.drawImage(scene.canvas,-10,-7,W+20,H+14)
}
adjust()
const glyphs=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717']
function digit(x,y,n,color){
 for(let a=0;a<5;a++)for(let b=0;b<3;b++)if(glyphs[n][a]&(4>>b))dot(ctx,x+b,y+a,color)
}
const rain=Array.from({length:66},(_,i)=>[i*8+r(4),r(330),5+r(12),5+r(14),r(100),rand()*.55+.4])
function spark(x,y,col){dot(ctx,x-2,y,col,5);dot(ctx,x,y-2,col,1,5);dot(ctx,x,y,'#fff')}
function frame(t){
 ctx.drawImage(soft.canvas,0,0)
 for(const [x,y,p,a] of stars){
 ctx.globalAlpha=.16+.5*(.5+.5*sin(t*1.7+p))
 if(a>.964)spark(x,y,'#addefd');else dot(ctx,x,y,'#dceaff')
 }
 for(const [x,y,s,l,n,a] of rain){
 let head=(y+t*s)%345
 for(let j=0;j<l;j++){
 let v=head-8*j;if(v<0||v>235)continue
 ctx.globalAlpha=a*(1-j/l)*.34*Math.min(1,(210-v)/80)*(1-.76*Math.exp(-(((x-256)/141)**2+((v-106)/50)**2)))
 digit(x,v,(n*7+j*17+j*j+Math.floor(t*.7+n*j*.13))%10,j===0?'#e7fffe':n%3?'#b4befe':'#cabaff')
 }
 }
 for(const [x,y,p,s] of [[118,54,.64,5.2],[416,62,.34,6.3],[322,94,3,5.2],[202,29,4.8,7]]){
 const a=(t+p)%s
 if(a>1.6)continue
 const u=x-115*(a-.55),v=y+57*(a-.55)
 for(let j=0;j<57;j++){
 ctx.globalAlpha=(1-j/57)*Math.min(1,a*4,(1.6-a)*2)
 dot(ctx,u+j,v-j/2,'#eaffff',2);dot(ctx,u+j,v-j/2+1,'#b4befe')
 }
 ctx.globalAlpha=Math.min(1,a*4,(1.6-a)*2);spark(u,v,'#ffffff')
 }
 ctx.globalAlpha=1
 light(t)
}
let time=0,last=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function tick(n){if(!reduced.matches&&n-last>40){time+=Math.min(.08,(n-last)/1000);frame(time);last=n}requestAnimationFrame(tick)}
frame(0);requestAnimationFrame(tick)
})()
