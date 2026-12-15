// Pachelbel, Canon in D, P.37. Original synthesized chamber arrangement.
const fs=require('fs'),rate=44100,beat=.8,N=rate*beat*96,L=new Float32Array(N),R=new Float32Array(N)
function note(m,t,v,p,d){
 const w=2*Math.PI*440*2**((m-69)/12)/rate, start=Math.round(t*beat*rate)
 for(let i=0;i<rate*d*5;i++){
 const a=i*w,s=i/rate,e=Math.exp(-s/d),k=(start+i)%N
 const y=v*(1-Math.exp(-s*100))*e*(Math.sin(a)*.64+Math.sin(a*1.0014)*.36+e*(.28*Math.sin(a*2.0006)+.13*Math.sin(a*3.002)+.06*Math.sin(a*4.009)))
 L[k]+=y*(1-p);R[k]+=y*(1+p)
 }}
const bass=[38,33,35,30,31,38,31,33],third=[54,52,50,49,47,45,47,49]
const lines=[[78,76,74,73,71,69,71,73],[74,73,71,69,67,66,67,64],[62,66,69,67,66,62,66,64,62,59,62,69,67,71,69,67],[66,62,64,73,74,78,81,69,71,67,69,66,62,74,74,73],[74,73,74,62,61,69,64,66,62,74,73,71,73,78,81,83,79,78,76,79,78,76,74,73,71,69,67,66,64,67,66,64]]
for(let b=0;b<12;b++){
 for(let i=0;i<8;i++){
 const t=b*8+i
 note(bass[i],t,.21,0,.72)
 note(bass[i]+19,t+.51,.063,-.22,.48)
 if(b>1&&b<11)note(third[i]+12,t+.025,.055,.2,.65)
 }
 for(let j=0;j<3;j++){
 const l=b-j;if(l<0||l>9)continue
 const seq=lines[[0,1,2,3,4,2,3,4,0,1][l]]
 seq.forEach((m,i)=>note(m-(j===1?12:0),b*8+i*8/seq.length+j*.014,[.18,.106,.072][j],[-.14,.23,.09][j],.28+3/seq.length))
 }}
const out=Buffer.alloc(N*4)
for(let i=0;i<N;i++)for(let c=0;c<2;c++){
 const x=c?R:L,y=c?L:R
 let a=x[i]
 for(const [delay,g] of [[.071,.13],[.131,.10],[.293,.073],[.48,.05],[.81,.035]])a+=g*y[(i+N-Math.round(delay*rate))%N]
 out.writeInt16LE(Math.round(30000*Math.tanh(1.65*a)),4*i+c*2)
}
fs.writeFileSync(process.argv[2] || 'canon.raw',out)
