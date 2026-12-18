// Seconds, arena pixels, integer Credits. IDs and saved level indices are stable.
export const economy={
  opening:28,compact:100,skip:12,station:40,sectorHeal:18,
  purse:{fight:15,trial:15,arena:21,elite:29,boss:41},objective:32,
  skillBudget:16,chipBudget:24,comboPay:2,perfectPay:1,
  upgrade:[[.78,1.22],[.84,1.34],[.96,1.58],[1.03,1.69],[1.09,1.79],[.94,1.6]],resale:.31,roll:16,step:9,minRoll:7,heal:25,med:33,cell:24,slot:77,slotStep:28,
  regular:[40,29,16,6,1,3],premium:[23,25,23,12,4,7],shop:[24,28,22,12,4,6],repeat:1.55,
  growth:.055
}
export const tuning={
  overloadAt:4,overload:7,shieldMax:5,damageMax:9999,feedbackMax:600,regenMax:24,faradayCD:7.5,loopCD:1.4,quasarCD:7,overcrit:.65,
  energy:[11,16,26],critical:.055,perfectCrit:.16,critScale:1.65,
  swing:.16,cd:.44,window:.068,reach:72,vertical:29,perfectReach:50,
  power:20,perfect:7,ronin:18,volt:80,drive:24,rail:1460,
  maxSpeed:1340,baseCap:880,copyScale:.76,freezeGap:1.45,
  guardTime:3.2,immune:.65,induction:12,
  foeLoss: [8,11,14,17,20],returnSpeed:[401,435,466,495,515]
}
// timing in seconds, read in pixels, anticipation in seconds, angle intent 0..1
export const circuits=[
  {hp:40,react:.249,read:55,lead:.145,pace:.81,attack:.12,warning:.62,recovery:5.8,focus:1},
  {hp:0,react:.184,read:39,lead:.32,pace:.96,attack:.32,warning:.54,recovery:4.65,focus:1},
  {hp:0,react:.151,read:32,lead:.48,pace:1.06,attack:.5,warning:.48,recovery:4.1,focus:2},
  {hp:-5,react:.128,read:26,lead:.64,pace:1.12,attack:.64,warning:.44,recovery:3.65,focus:3},
  {hp:-10,react:.105,read:21,lead:.78,pace:1.19,attack:.76,warning:.4,recovery:3.2,focus:5}
]
export const foesConfig={
  life:[.85,.98,1.11,1.24,1.37],elite:36,sector:.18,thresholds:[.66,.33],
  cutX:267,cutSpan:145,charge:54,regen:5,return:13,repeatLock:2.35,
  costs:{dash:22,wide:28,ward:48,gravity:30,cloak:22,jam:23,wall:30,shift:32,time:32,cut:37,
    lock:42,leech:31,frost:36,split:36,burst:49,warp:30,smash:29,pierce:38,curve:21},
  durations:{gravity:3.6,cloak:1.9,dash:.39,wide:2.5,jam:2.8,wall:3.8,shift:3.9,time:2.8,frost:1.7,lock:2.4},
  // Additional skills complement the first move, keyed to the opponent.
  secondary:['smash','curve','wide','warp','pierce','time','curve','smash','ward','dash','frost','wall','jam','cloak','split']
}
// Each phase chooses only among its moves. First entry gets a tactical preference.
export const bosses=[
  {phases:['smash split','lock dash smash','burst lock smash dash'],offset:.1,rest:.94,
   tip:'Zero alterna Martelo, Silêncio e Salva. Force um deslocamento logo após a Arrancada.'},
  {phases:['dash curve','curve burst dash','pierce burst curve'],offset:.2,rest:.87,
   tip:'Cérbero busca as pontas. Mude de lado após a curva. Na fase 3 perde a Arrancada e perfura escudos.'},
  {phases:['time warp','gravity time warp','jam warp gravity'],offset:-.08,rest:1,
   tip:'Oráculo muda o ritmo, depois a gravidade. Siga o arco após a rede e ataque os cantos.'},
  {phases:['wide smash','wall smash wide','ward smash wall'],offset:-.16,rest:1.18,
   tip:'Colosso expande e comprime o campo. Na fase 3, quebre a guarda com uma cópia ou espere expirar.'},
  {phases:['split frost','frost burst split','gravity burst frost'],offset:.03,rest:.98,
   tip:'Matriarca combina leques e gelo. Receba no centro e guarde o Swing para as bolas próximas.'},
  {phases:['shift cloak','cloak lock shift','pierce lock shift'],offset:.14,rest:.9,
   tip:'Arconte desloca o defletor e se oculta. A linha de contato continua visível. No fim, evite confiar em escudos.'}
]
