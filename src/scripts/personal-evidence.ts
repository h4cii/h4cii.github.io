type Proof = { label:string; title:string; copy:string; chain:string; href:string; link:string; clip?:string; poster?:string };
const bench={clip:'/media/project-cuts/quadruped-bench.mp4',poster:'/media/project-cuts/quadruped-bench.jpg'};
const leg={clip:'/media/project-cuts/robocon-leg-test.mp4',poster:'/media/project-cuts/robocon-leg-test.jpg'};
const sim={clip:'/media/project-cuts/quadruped-training.mp4',poster:'/media/project-cuts/quadruped-training.jpg'};
const embedded:Proof={label:'ROBOCON / EMBEDDED SYSTEM',title:'A control loop split across two boards',copy:'On RoboCON I worked on the boundary between higher-level commands on the RK3588 and real-time motor communication on the STM32H7. The interface matters as much as the controller.',chain:'RK3588  →  STM32H7  →  actuators',href:'#embedded-loop',link:'Inspect the system'};
const deployment:Proof={label:'QUADRUPED / MY DEPLOYMENT WORK',title:'From policy output to a joint command',copy:'I kept inference, joint mapping and safety limits separate from the hardware interface. I checked the control path in MuJoCo before running it on the prototype.',chain:'ONNX inference  →  joint mapping  →  safety limits',href:'#quadruped',link:'Read the Quad­ruped project',...bench};
const hardware:Proof={label:'ROBOCON / WORKSHOP',title:'Watch the foot, not just the chassis',copy:'The side view shows how the linkage actually moves. This is the part of testing where I could compare commanded foot motion against what the mechanism did, instead of judging the controller from a block diagram.',chain:'Foot trajectory  →  linkage  →  ground contact',href:'#robocon',link:'See the mechanism work',...leg};
const torque:Proof={label:'ROBOCON / MY CONTROL WORK',title:'Turning a leg model into torque',copy:'I worked on single-leg dynamics and Jacobian-based feedforward torque. The hardware clip is a workshop test, not a measured before-and-after comparison.',chain:'Single-leg model  →  feedforward torque  →  motors',href:'#robocon',link:'Read the RoboCON project',...leg};
const learning:Proof={label:'QUADRUPED / MY ALGORITHM WORK',title:'Giving the policy motion history',copy:'I used buffered observations and actions in a multi-expert locomotion controller. The video shows parallel terrain training, not a visualization of the expert weights.',chain:'Observations  →  history buffer  →  CTS–MoE',href:'#quadruped',link:'Read the training project',...sim};
const trials:Proof={label:'QUADRUPED / REAL TRIALS',title:'Where simulation stops being the answer',copy:'The robot trial is a separate hardware excerpt. The longer project section has low-bar, high-wall, slope and flat-ground clips, each labeled by scene.',chain:'Simulated check  →  prototype  →  terrain trials',href:'#trials',link:'Browse four field trials',...bench};
const byHead = [
  [torque,embedded,embedded,deployment, deployment,deployment],
  [torque,embedded,hardware,torque,learning,trials],
  [torque,deployment,hardware,learning,learning,deployment],
] as const;

export function evidenceFor(head:number, row:number, key:number|null):Proof {
  if(key===null)return [embedded,hardware,learning][head]!;
  if ((row===3 && key===5)||(row===5 && key===3)) return deployment;
  if ((row===0 && key===2)||(row===2 && key===0)) return torque;
  if ((row===4 && key===5)||(row===5 && key===4)) return trials;
  return byHead[head]![key]!;
}
