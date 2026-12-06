export const topics = [
  { name: 'Physics', detail: 'Dynamics and contact', vector: [.6,.8,1] },
  { name: 'Embedded', detail: 'Firmware and motor interfaces', vector: [1,.55,.12] },
  { name: 'Hardware', detail: 'Mechanisms and actuation', vector: [.42,1,.14] },
  { name: 'Algorithms', detail: 'Learning and control', vector: [.25,.23,1] },
  { name: 'Simulation', detail: 'Policy training and validation', vector: [.2,.42,.91] },
  { name: 'Real robots', detail: 'Closed-loop deployment', vector: [.92,.73,.56] },
] as const;
export const heads = [
  { name: 'Embedded', color: '#3578ff', query: 1, dimension: 0, target: '#embedded', detail: 'How do policy outputs become motor commands on real hardware?' },
  { name: 'Hardware', color: '#069b83', query: 2, dimension: 1, target: '#hardware', detail: 'Where do geometry, contacts, and actuators change the control problem?' },
  { name: 'Algorithms', color: '#7944ed', query: 3, dimension: 2, target: '#algorithms', detail: 'How can learned structure help a controller work outside simulation?' },
] as const;

// An inspectable, fixed-parameter demo, not a learned model or a personal ranking.
const dot = (a:number[], b:number[]) => a.reduce((sum,v,i) => sum + v*b[i]!,0);
const project = (v:readonly number[], d:number, side:'query'|'key'|'value') => {
  const pick = (i:number) => v[(d+i)%3]!;
  if (side === 'value') return [pick(0), .6*pick(1)];
  if (side === 'query') return [2.2*pick(0)+.16*pick(1), .48*pick(2)];
  return [2.4*pick(0), .6*pick(1)+.34*pick(2)];
};
const normalize = (x:number[]) => {
  const mean = x.reduce((a,b)=>a+b,0)/x.length;
  const varX = x.reduce((a,b)=>a+(b-mean)**2,0)/x.length;
  return x.map(v=>(v-mean)/Math.sqrt(varX+1e-5));
};
export function examine(temp:number) {
  const maps = heads.map(h=>{
    const q = topics.map(t=>project(t.vector,h.dimension,'query'));
    const k = topics.map(t=>project(t.vector,h.dimension,'key'));
    const v = topics.map(t=>project(t.vector,h.dimension,'value'));
    const weights = q.map(row=>{
      const logits=k.map(key=>dot(row,key)/(Math.sqrt(2)*temp));
      const peak=Math.max(...logits);
      const exps=logits.map(v=>Math.exp(v-peak));
      const sum=exps.reduce((a,b)=>a+b,0);
      return exps.map(v=>v/sum);
    });
    const output=weights.map(row=>[0,1].map(i=>dot(row,v.map(vec=>vec[i]!))));
    return {weights,output};
  });
  const hidden=topics.map((t,row)=>{
    const concat = maps.flatMap(m=>m.output[row]!);
    const mix = t.vector.map((_,d)=>.3*concat[d*2]!+.15*concat[d*2+1]!);
    const residual=normalize(t.vector.map((v,i)=>v+mix[i]!));
    const expanded=[residual[0]!,residual[1]!,residual[2]!, (residual[0]!-residual[2]!)*.55].map(v=>Math.max(0,v));
    return normalize(residual.map((v,i)=>v+.42*expanded[i]!+.2*expanded[3]!));
  });
  return {maps,hidden};
}
export const curve = (x1:number,y1:number,x2:number,y2:number) => {
  const d=(x2-x1)*.51;
  return `M${x1} ${y1} C${x1+d} ${y1} ${x2-d} ${y2} ${x2} ${y2}`;
};
