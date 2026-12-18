// "Sinal da meia-noite", "Circuito 734" and "Zero absoluto".
// Semitone offsets from A1. A negative melody note marks a rest.
export const score=[
 {name:'Sinal da meia-noite',bpm:94,roots:[0,0,8,8,3,3,10,7],lead:[19,-1,15,17,12,-1,7,-1,14,15,-1,19,22,19,-1,15]},
 {name:'Circuito 734',bpm:121,roots:[0,3,8,10,0,7,8,5],lead:[12,19,24,-1,22,-1,19,15,17,-1,15,12,10,12,-1,7]},
 {name:'Zero absoluto',bpm:139,roots:[0,1,0,7,0,8,5,1],lead:[24,19,12,13,-1,19,18,12,24,-1,27,24,22,19,-1,13]}
]
export const fx={
 nav:['sine',620,880,.059],select:['triangle',360,810,.116],hit:['triangle',325,157,.13],
 return:['sine',294,130,.115],bounce:['sine',736,460,.046],swing:['sawtooth',325,55,.09],
 goal:['triangle',760,63,.33],damage:['sawtooth',135,38,.38],block:['square',160,330,.13],
 crit:['sawtooth',190,1550,.21],perfect:['sine',523,1568,.23],drive:['sawtooth',68,1120,.55],
 multi:['sine',1180,349,.24],power:['sine',196,784,.37],warp:['triangle',1050,94,.2],
 alert:['triangle',260,520,.16],attack:['square',210,81,.16],serve:['sine',590,392,.13],
 phase:['sawtooth',64,196,.5],shield:['triangle',440,660,.28]
}
export const chords={win:[0,4,7,12,16,19],loss:[0,-2,-5,-9,-12],buy:[7,12,19],synergy:[0,7,12,15,19],install:[0,3,12],perfect:[12,19],crit:[7,14,19],drive:[-12,-5,0,7,12],clear:[0,7,12,16,19,24,28]}
