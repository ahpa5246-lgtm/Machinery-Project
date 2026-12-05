export function fresh(tank=5000){return {tank,vol:Array(6).fill(0),checked:Array(6).fill(false),capped:Array(6).fill(false),index:0,phase:"fill",elapsed:0,flow:0,done:false,fault:""}}

export function tick(s,dt,present,target,rate){
 if(s.done||s.fault||dt<=0)return;
 const i=s.index%6; s.flow=0;
 const next=(phase)=>{s.phase=phase;s.elapsed=0};
 if(s.phase==="fill"){
  if(s.index>=6||!present[i]||s.vol[i]>=target){next("weigh");return}
  if(s.tank<=0){s.fault="Tank empty — pump inhibited";return}
  const q=Math.min(rate*dt,target-s.vol[i],s.tank);s.vol[i]+=q;s.tank-=q;s.flow=q/dt;
  if(s.vol[i]>=target-1e-8){s.vol[i]=target;next("weigh")}
  else if(s.tank<=1e-8){s.tank=0;s.fault="Tank empty — pump inhibited";s.flow=0}
 }else if(s.phase==="weigh"){
  s.elapsed+=dt;if(s.elapsed>=0.7){if(s.index>=1&&s.index<=6){const j=s.index-1;s.checked[j]=present[j]&&Math.abs(s.vol[j]-target)<=2}next("cap")}
 }else if(s.phase==="cap"){
  s.elapsed+=dt;if(s.elapsed>=0.8){if(s.index>=2&&s.index<=7){const j=s.index-2;s.capped[j]=present[j]&&s.checked[j]}if(s.index===7){s.done=true;next("complete")}else next("index")}
 }else if(s.phase==="index"){
  s.elapsed+=dt;if(s.elapsed>=1.2){s.index++;next("fill")}
 }
}

export function angle(s){return (s.index+(s.phase==="index"?Math.min(1,s.elapsed/1.2):0))*Math.PI/3}
