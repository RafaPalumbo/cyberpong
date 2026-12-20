// Semitone offsets from A1. The patterns have sixteen subdivisions per bar.
// Negative lead offsets are rests. Bass digits reference a small interval table.
export const score=[
 {name:'Sinal da meia-noite',bpm:94,roots:[0,0,8,8,3,3,10,7],lead:[19,-1,15,17,12,-1,7,-1,14,15,-1,19,22,19,-1,15],
 bass:'0---1---0---2---',kick:'x-------x-------',snare:'----x-------x---',hats:'--x-------x-----',voice:'triangle',wave:'sine',tone:690,gate:.56,room:.24},
 {name:'Circuito 734',bpm:121,roots:[0,3,8,10,0,7,8,5],lead:[12,19,24,-1,22,-1,19,15,17,-1,15,12,10,12,-1,7,19,24,27,22,19,15,12,-1,17,15,14,-1,10,12,19,-1],
 bass:'0-1-0-2-0-1-0-12',kick:'x---x---x---x---',snare:'----x-------x---',hats:'--x---x---x--xx-',voice:'sawtooth',wave:'triangle',tone:630,gate:.32,room:.19},
 {name:'Zero absoluto',bpm:139,roots:[0,1,0,7,0,8,5,1],lead:[24,19,12,13,-1,19,18,12,24,-1,27,24,22,19,-1,13],
 bass:'0-00--1-0--3-01-',kick:'x---x---x--xx---',snare:'----x-------x---',hats:'x-x-x-xxx-x-x-xx',voice:'sawtooth',wave:'square',tone:580,gate:.24,room:.14},
 {name:'Fundição',bpm:133,roots:[0,0,0,1,0,3,0,6],lead:[7,-1,7,-1,6,7,-1,13,7,-1,7,6,3,-1,1,0],
 bass:'00-1-00-0-30-00-',kick:'x---x---x---x--x',snare:'----x--x----x---',hats:'--x-xxx---x---xx',voice:'square',wave:'sawtooth',tone:380,gate:.14,room:.09},
 {name:'Salto de bit',bpm:147,roots:[3,10,0,8,3,10,7,7],lead:[12,15,19,24,19,15,-1,12,10,12,19,22,24,-1,27,26,24,19,15,19,22,19,17,15,14,12,10,12,7,10,12,-1],
 bass:'0-12-1-20-1-210-',kick:'x-----x-x----x--',snare:'----x-------x---',hats:'--x---xx--x---x-',voice:'triangle',wave:'square',tone:1250,gate:.19,room:.12},
 {name:'Desvio orbital',bpm:110,roots:[0,0,5,5,8,3,10,10],lead:[19,-1,-1,26,24,-1,19,-1,-1,14,-1,17,19,24,-1,12,22,-1,26,-1,15,12,-1,7,14,10,7,-1,19,-1,-1,24],
 bass:'0--2---1--0---2-',kick:'x--x-----x----x-',snare:'-----x------x---',hats:'---x--x--x---x--',voice:'sine',wave:'triangle',tone:1600,gate:.75,room:.31},
 {name:'Limiar vermelho',bpm:106,roots:[0,0,8,5,0,0,1,7],lead:[12,-1,12,19,18,15,-1,12,10,-1,7,-1,6,7,12,-1],
 bass:'0-0-01--0-0301--',kick:'x-------x-x-----',snare:'----x-------x---',hats:'--x---x---x---xx',voice:'sawtooth',wave:'sawtooth',tone:360,gate:.51,room:.25},
 {name:'Bazar de néon',bpm:89,roots:[3,8,10,7],lead:[12,-1,19,14,15,-1,10,7,10,-1,12,-1,7,3,-1,10],
 bass:'0-----2-1--0----',kick:'x--------x------',snare:'----x-------x---',hats:'--x-------x---x-',voice:'sine',wave:'sine',tone:1000,gate:.57,room:.28}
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
export const chords={rare:[0,7,14,19],legend:[0,4,7,12,16,23,26],sell:[14,9,2],win:[0,4,7,12,16,19],loss:[0,-2,-5,-9,-12],buy:[7,12,19],synergy:[0,7,12,15,19],install:[0,3,12],perfect:[12,19],crit:[7,14,19],drive:[-12,-5,0,7,12],clear:[0,7,12,16,19,24,28]}

