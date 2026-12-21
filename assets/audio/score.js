// Each piece has an eight bar progression and eight original melodic bars.
// Digits are scale degrees, a..d the upper register, "." holds and "-" rests.
// Bass: root, octave, fifth, third. Drums and bass use sixteenths.
function piece(name,bpm,key,mode,timbre,harmony,melody,bass,kick,hats,offbeat=false){
  return {name,bpm,key,mode,timbre,harmony,melody:melody.split(' '),bass,kick,hats,offbeat}
}
export const score=[
 piece('Satélite de vidro',106,57,'minor','glass','05360436',
 '4..2-34. 7..6-42. 5.74.2-1 0...-124 9.87..4. 6-5-432. 3..5-764 2...1.0.',
 '0---1-2-0--10-2-','x-----x-x--x----','--x---x---x--xx-'),
 piece('Sol de fliperama',148,60,'major','pulse','04535034',
 '0-247.64 5.42-124 7.9-87-4 5.6.42.. 9.a-9.74 8-678.64 5-79b.a9 8..4-124',
 '0-1-002-0-1-2-01','x---x---x---x---','--x-x-x---x-x-xx'),
 piece('Coroa de aço',151,50,'minor','brass','00534056',
 '0-0-47.6 4-210.10 5..7-542 3.4-124. 9.9-a987 6.445.64 5-72-9-8 4...1014',
 '001-0-021-00102-','x--x--x-x-x---x-','x-x-xxx-x-x-x-xx',true),
 piece('Vetor solar',136,57,'dorian','reed','03060346',
 '4.2-045. 7.6-4.21 0-247.9. 8..654.2 7-9-a.97 5..4-650 3-2-4-57 6.21-024',
 '0--1021-0--1201-','x---x--xx---x--x','-xx---x--xx---x-'),
 piece('Pista de íons',162,55,'major','pixel','05430435',
 '024-7-42 1.35-654 5-7-9.87 642-4... 7.79.b97 8-6-4.21 3.579a97 6..421-4',
 '0121012101212021','x--x----x-x---x-','x-x-x-xxx-x-x-x-',true),
 piece('Sinal verde',142,62,'major','glass','30543504',
 '5-542.10 4.2-4.76 5-579..7 8.676.42 3.5-7.98 7-4-210. 9..7-9ab 8..6-654',
 '0-12--0-101-2-01','x---x---x--xx---','--x-xxx---x---xx'),
 piece('Perseguição orbital',156,52,'minor','arc','06250436',
 '7..404-2 6.54-210 2-4-654. 5.7.8.65 4-789.87 6..45421 3-53-7-9 8.65-421',
 '0-001-2-010-2101','x-x---x-x--x--x-','xx--x-x-xx--x-xx',true),
 piece('Feira da madrugada',98,58,'major','keys','16403540',
 '2-4.6-5. 4..2-10- 3.5-7..6 4-3-2... 9..87.54 6-45-421 5.7-6-43 2...-012',
 '0--2-10-0-2--31-','x-----x---x----x','--x--xx---x---x-'),
 piece('Manobra de escape',144,55,'dorian','brass','03360436',
 '0.024.75 6-4.21-2 3-57-57. 8.76-421 9.74-7-9 a..9876. 5-742.01 4.32-104',
 '0-01--2-0-01021-','x---x--xx--xx---','--x-x-x---xxx-x-'),
 piece('Horizonte magnético',114,54,'dorian','keys','03650346',
 '0...274. 5..4-321 6.4.2-10 3..57.8. 7..98.64 5...-450 2-4-75.. 4.2..10-',
 '0--1--2-0---1-2-','x--x----x-----x-','--x---x---x--x--',true),
 piece('Mil dentes',168,52,'phrygian','pulse','01010413',
 '010-4.10 101-5.32 4-0-47-6 51-010.. 7-8-7-4- 8.97-541 0-124.64 5.1-0-10',
 '001020010-01-010','x-xx--x-x--xx-x-','x-xxx-xxx-xxx-xx',true),
 piece('Eclipse binário',139,57,'minor','arc','50630456',
 '7-9.7.42 6.4-2..0 3.57-9a9 7..6-4-2 9..b-a97 8.64.21. 5-754271 6-4.210.',
 '0-2-101-0--1201-','x---x---x-x-x--x','-xx--xx---x-x-xx'),
 piece('Órbita completa',128,60,'major','reed','03405340',
 '0247..97 5-7.9... 6.8-7.64 7....42- 9.7-5.42 3-57..9. 8-678.64 7....-24',
 '0--12-1-0--1201-','x---x---x---x--x','--x---x---x-x-x-'),
 piece('Voltagem residual',78,57,'minor','keys','05360430',
 '7...642. 5..4-20. 3.2.105. 4....--- 2..1-042 1...-1-0 5..4321. 0.....--',
 '0-------2---1---','x-------x-------','--x-------x-----',true),
 piece('Entrepostos',118,55,'major','glass','31540354',
 '3.5-74-2 1..342.. 5-4.2-10 4...-124 7.9.87-4 6-4.51.. 2..3-570 6..4-2-1',
 '0---2-1-0--1--2-','x---x-----x-x---','--x---x-x-x---x-')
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

