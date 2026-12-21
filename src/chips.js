import {invokeChip} from './ledger.js'
import {echoes} from './volley.js'
// Stable IDs are indices. Event priority follows the silicon bus, never purchase order.
export const rarity=['Comum','Incomum','Raro','Épico','Lendário','Corrompido']
export const colors=['#c1cced','#69ffb0','#49cfff','#c493ff','#ffcf5c','#ff526c']
export const families=['Ofensivo','Defensivo','Energia','Economia','Multiplicador','Física','Combo','Regras']
export const chips=[]
function chip(name,tier,cost,values,description,hooks={}){
  const id=chips.length
  chips.push({id,name,tier,cost,values,description,hooks,group:Math.floor(id/10)})
}

// 0–9
chip('Overclock',0,31,[22,39,52],'Cada elo acelera a bola em #, até 10 elos.',{hit:(c,v,b)=>b.speed+=v*Math.min(10,c.f.combo)})
chip('Critical Error',1,37,[11,20,27],'Críticos somam # de dano.',{critical:(c,v,b)=>b.damage+=v})
chip('Incinerador',1,44,[4,7,9],'Perfect incendeia e causa # de dano direto, até uma vez por segundo.',{perfect:(c,v,b)=>c.once('fire',1)&&c.burn(b,v)})
chip('Ice Nine',2,61,[0.35,0.58,0.74],'Críticos congelam por # s. Intervalo mínimo de 1,45 s.',{critical:(c,v)=>c.freeze(v)})
chip('Lança Íon',0,28,[6,11,15],'Swing soma # de dano.',{swing:(c,v,b)=>b.damage+=v})
chip('Pulso EMP',2,49,[9,16,21],'Perfect remove o escudo rival e soma # de dano.',{perfect:(c,v,b)=>{c.f.guard=0;b.damage+=v}})
chip('Fio Navalha',1,39,[16,30,40],'Nas pontas da raquete, some # de dano.',{hit:(c,v,b)=>Math.abs(b.aim)>.66&&(b.damage+=v)})
chip('Afterburn',3,73,[12,22,30],'Overdrive causa # de dano direto ao ativar.',{drive:(c,v)=>c.hurt(v)})
chip('Corrupted Code',5,60,[23,41,55],'Dano base +#. Altura da raquete −28%.',{hit:(c,v,b)=>b.damage+=v})
chip('Aríete',2,46,[10,18,24],'Cada ricochete aliado soma # de dano, até 5 por disparo.',{wall:(c,v,b)=>++b.bounces<=5&&(b.damage+=v)})

// 10–19
chip('Vampire Circuit',2,64,[4,7,9],'Gols curam # HP. Intervalo de 2 s e limite de 24 HP por duelo com Recompilar.',{goal:(c,v)=>c.once('vamp',2)&&c.regen(v)})
chip('Mirror Protocol',3,82,[35,56,71],'Um holograma espelhado defende com #% da altura.')
chip('Aegis',1,46,[1,2,3],'Comece o duelo com # de escudo.',{start:(c,v)=>c.shield(v)})
chip('Buffer',0,32,[2,4,5],'Dano recebido −# por gol.',{miss:(c,v,b)=>b.loss-=v})
chip('Segunda Vida',4,111,[19,34,45],'Sobreviva ao primeiro golpe fatal do duelo com # HP.',{rescue:(c,v)=>!c.f.saved&&c.rescue(v)})
chip('Placa Larga',0,36,[15,28,38],'Altura da raquete +# pixels.')
chip('Recompilar',1,47,[4,7,9],'A cada 4 defesas, cure # HP. Limite de 24 HP por duelo com Vampire.',{hit:(c,v)=>c.f.hits%4===0&&c.regen(v)})
chip('Faraday',2,68,[2.4,3.15,3.65],'Overdrive cria barreira por # s. Recarga independente de 7,5 s.',{drive:(c,v)=>c.faraday(v)})
chip('Casco Frio',1,35,[3.5,6,8],'Sofrer gol desacelera as próximas bolas inimigas por # s.',{damage:(c,v)=>c.slow(v)})
chip('Firewall Vivo',3,78,[24,41,54],'Perfect tem #% de chance de gerar escudo. Intervalo de 1,5 s.',{perfect:(c,v)=>c.roll(v/100)&&c.once('living',1.5)&&c.shield(1)})

// 20–29
chip('Quantum Loop',2,71,[24,40,52],'Devolve #% do custo do Overdrive. Recarga de 1,4 s.',{drive:(c,v)=>c.loop(v)})
chip('Bateria',0,26,[35,63,84],'Energia inicial do duelo +#.',{start:(c,v)=>c.gain(v)})
chip('Dínamo',0,34,[6,11,14],'Defesa gera mais # de energia.',{hit:(c,v)=>c.gain(v)})
chip('Arco Voltaico',1,36,[7,13,17],'Ricochete aliado gera # de energia, até 5 por disparo.',{wall:(c,v,b)=>++b.charges<=5&&c.gain(v)})
chip('Refluxo',1,32,[34,62,83],'Sofrer dano gera # de energia.',{damage:(c,v)=>c.gain(v)})
chip('Carga Dupla',2,48,[24,43,58],'Perfect gera mais # de energia.',{perfect:(c,v)=>c.gain(v)})
chip('Ressonância',3,75,[43,65,80],'Gol de Overdrive devolve # de energia uma vez por disparo.',{goal:(c,v,b)=>b.od&&c.refund(b,v)})
chip('Célula Solar',1,40,[20,36,48],'Gols geram # de energia. Intervalo de 0,5 s.',{goal:(c,v)=>c.once('solar',.5)&&c.gain(v)})
chip('Fusão',4,104,[37,67,89],'A partir do combo 4, cada defesa gera mais # de energia.',{hit:(c,v)=>c.f.combo>=4&&c.gain(v)})
chip('Curto',5,52,[48,67,80],'Troque 4 HP por # de energia por Overdrive. Sem saldo, sem restituição.',{drive:(c,v)=>c.sacrifice(4)&&c.gain(v)})

// 30–39
chip('Minerador',0,30,[8,14,18],'Vitória rende mais # CR.',{win:(c,v)=>c.pay(v)})
chip('Caça-prêmios',1,35,[3,5,6],'Perfect rende mais # CR.',{perfect:(c,v)=>c.pay(v,true)})
chip('Cashback',0,33,[7,12,16],'Compras e serviços com #% de desconto.')
chip('Juros',2,54,[9,15,19],'Ao vencer, receba #% do saldo até 26 CR.',{win:(c,v)=>c.pay(Math.min(26,Math.floor(c.r.cash*v/100)))})
chip('Seguro',1,31,[6,10,13],'Sofrer dano rende # CR.',{damage:(c,v)=>c.pay(v,true)})
chip('Jackpot',2,43,[7,12,15],'Críticos rendem # CR.',{critical:(c,v)=>c.pay(v,true)})
chip('Bounty',1,36,[16,29,38],'Elite e chefe rendem mais # CR.',{win:(c,v)=>c.f.strong&&c.pay(v)})
chip('Insider',2,34,[6,11,14],'Atualizar ofertas custa menos # CR, mínimo de 7 CR.')
chip('Mercado Cinza',3,53,[12,22,30],'Venda rende mais # pontos percentuais por nível instalado.')
chip('Blood Money',5,49,[24,41,54],'Vitória rende # CR. Dano sofrido +5.',{miss:(c,v,b)=>b.loss+=5,win:(c,v)=>c.pay(v)})

// 40–49
chip('Infinite Feedback',3,84,[12,22,29],'Cada disparo de Overdrive que marcar gol soma # aos próximos na run, até 600.',{goal:(c,v,b)=>b.od&&c.feedback(b,v)})
chip('Ponto Fraco',0,30,[11,20,27],'Chance crítica +# pontos. Excesso acima de 100% vira dano.')
chip('Amplificador',1,45,[1.42,1.77,2.08],'Perfect multiplica dano por #.',{perfect:(c,v,b)=>b.damage*=v})
chip('Ruptura',2,54,[1.66,2.23,2.68],'Abaixo de meia vida do inimigo, dano ×#.',{hit:(c,v,b)=>c.f.hp<c.f.max/2&&(b.damage*=v)})
chip('Sem Freio',2,56,[1.88,2.65,3.9],'Abaixo de 40% da sua vida, dano ×#.',{hit:(c,v,b)=>c.r.hp<c.r.max*.4&&(b.damage*=v)})
chip('Blindagem Ativa',2,52,[13,24,32],'Com escudo, some # de dano.',{hit:(c,v,b)=>c.f.shields>0&&(b.damage+=v)})
chip('Dividendos',1,41,[3,5,6],'Cada 30 CR soma # de dano até 8 parcelas.',{hit:(c,v,b)=>c.r.cash>=30&&(b.damage+=Math.min(8,Math.floor(c.r.cash/30))*v)})
chip('Supernova',3,81,[1.48,1.96,2.7],'Overdrive multiplica o dano por #.',{launch:(c,v,b)=>b.damage*=v})
chip('Precisão',2,53,[28,47,61],'Perfect ganha # pontos de chance crítica. Excesso acima de 100% vira dano.')
chip('Glass Cannon',5,72,[2.04,3.05,4.9],'Dano ×#. Dano recebido dobra.',{hit:(c,v,b)=>b.damage*=v,miss:(c,v,b)=>b.loss*=2})

// 50–59
chip('Black Hole',3,63,[3.4,6,8],'Perfect atrai todas as bolas à linha central por # s.',{perfect:(c,v)=>c.f.well=v})
chip('Efeito Magnus',0,24,[210,390,530],'Movimento da raquete imprime curva de #.',{hit:(c,v,b)=>c.f.dy!==0&&(b.spin+=Math.sign(c.f.dy)*v)})
chip('Prisma',1,33,[28,51,69],'Ângulo de saída aberto em #%.',{hit:(c,v,b)=>b.aim*=1+v/100})
chip('Railgun',2,47,[255,470,645],'Centro dispara reto com +# de velocidade.',{hit:(c,v,b)=>{if(Math.abs(b.aim)>=.28)return false;b.aim=0;b.speed+=v;b.straight=true}})
chip('Time Warp',2,55,[2.8,4.8,6.3],'Perfect desacelera aproximações inimigas por # s.',{perfect:(c,v)=>c.slow(v)})
chip('Repulsor',0,25,[19,34,46],'Alcance horizontal do Swing +# pixels.')
chip('Microgravidade',1,28,[40,73,100],'Gravidade da arena e Polaridade −#% nas bolas inimigas.')
chip('Troca de Fase',2,51,[32,59,79],'Swing tem #% de chance de inverter a altura na rede.',{swing:(c,v,b)=>b.warp=c.roll(v/100)})
chip('Fantasma',2,59,[0.12,0.21,0.28],'Swing atrasa a leitura rival em # s uma vez por salva.',{swing:(c,v)=>c.once('ghost',.55)&&(c.f.think+=v)})
chip('Instabilidade',5,44,[310,560,740],'Ângulo imprevisível e velocidade extra de #.',{hit:(c,v,b)=>{b.aim=c.random()*2-1;b.speed+=v}})

// 60–69
chip('Dual Core',2,62,[12,21,28],'Perfect armazena +# de dano para a próxima defesa da principal. Não acumula.',{perfect:(c,v)=>{c.f.core=v},hit:(c,v,b)=>{if(!c.f.core)return false;b.damage+=c.f.core;c.f.core=0}})
chip('Fork',1,44,[110,185,235],'A cada 4 defesas da principal, desvie o voo em # px/s na rede, seguindo a metade da raquete que acertou.',{hit:(c,v,b)=>{if(c.f.hits%4)return false;b.fork=b.offset<0?-v:v}})
chip('Corrente',0,29,[3,5,6],'Cada elo soma # de dano até o elo 16.',{hit:(c,v,b)=>b.damage+=Math.min(16,c.f.combo)*v})
chip('Cache',1,30,[4,7,9],'Retenha até # elos ao sofrer um gol.',{damage:(c,v)=>c.f.keep=Math.min(c.f.combo,v)})
chip('Ping',0,27,[6,10,13],'A cada 3 elos ganhe # CR.',{hit:(c,v)=>c.f.combo%3===0&&c.pay(v,true)})
chip('Echo Shield',2,57,[1,2,3],'A cada 6 elos, ganhe # de escudo.',{hit:(c,v)=>c.f.combo%6===0&&c.shield(v)})
chip('Cluster',4,113,[13,22,29],'Se o rival rebater o Overdrive da principal, um pulso causa # de dano direto.',{launch:(c,v,b)=>{b.cluster=v}})
chip('Reação em Cadeia',3,69,[6,10,13],'Cada Perfect seguido na principal soma # de dano por elo, até 3. Uma defesa comum ou o fim da troca zera a cadeia.',{perfect:(c,v,b)=>{c.f.chain=Math.min(3,(c.f.chain||0)+1);b.damage+=c.f.chain*v}})
chip('Triângulo',2,60,[9,16,22],'A cada 3 defesas, crítico garantido e +# de dano.',{hit:(c,v,b)=>{if(c.f.hits%3)return false;b.crit=true;b.damage+=v}})
chip('Tempestade',5,64,[14,24,31],'Swing na principal soma # de dano e 145 px/s. Devoluções inimigas ganham 95 px/s.',{swing:(c,v,b)=>{b.speed+=145;b.damage+=v}})

// 70–79
chip('Singularity',4,120,[1.45,1.75,1.95],'Com 4 famílias, Perfect na principal multiplica o dano por # e gera 1 escudo. Recarga de 1,5 s.',{perfect:(c,v,b)=>c.groups()>=4&&c.once('singular',1.5)&&c.singularity(b,v)})
chip('Janela',0,28,[21,38,51],'Perfect aceita mais # ms de antecipação.')
chip('Turbo',0,27,[60,111,153],'Recarga de Swing −# ms.')
chip('Backup',1,42,[7,13,17],'Ao entrar em duelo, cure # HP.',{start:(c,v)=>c.heal(v)})
chip('Emboscada',2,51,[33,61,82],'Primeiro golpe do duelo recebe +# de dano.',{hit:(c,v,b)=>c.f.hits===1&&(b.damage+=v)})
chip('Corta-luz',1,41,[0.46,0.82,1.08],'A cada 4 defesas, congele o rival por # s. Intervalo de 1,45 s.',{hit:(c,v)=>c.f.hits%4===0&&c.freeze(v)})
chip('Antivírus',2,44,[22,40,54],'Imune a Silêncio. Receba # de energia após sofrer dano.',{damage:(c,v)=>c.gain(v)})
chip('Rebobinar',2,43,[3.6,6.4,8.4],'Marcar um ponto desacelera aproximações por # s.',{goal:(c,v)=>c.slow(v)})
chip('Quasar',4,115,[48,68,82],'Com 3 chips de energia, Overdrive gera # de energia e 1 escudo. Recarga do escudo de 7 s.',{drive:(c,v)=>c.count(2)>=3&&c.quasar(v)})
chip('Desvio Fatal',5,66,[13,24,32],'Por 2 HP ao iniciar Swing, garanta crítico e +# de dano. Sem saldo, golpe normal.',{swing:(c,v,b)=>{if(!c.f.paid)return false;b.crit=true;b.damage+=v},press:c=>c.f.paid=c.sacrifice(2)})

export const power=(id,n)=>chips[id].values[n-1]??0
export function describe(id,n=1){
  const v=power(id,n)

  return chips[id].description.replace('#',String(v).replace('.',','))
}
export function dispatch(c,event,b){
  for(const id of c.ids){
    if(b?.clone&&!echoes.passives.has(id))continue
    const fn=chips[id].hooks[event], n=c.lv(id)
    if(fn&&n&&invokeChip(c,id,fn,power(id,n),b)){
      c.onProc?.(id,event)
      if(c.f.brain)c.f.brain.lastProc=id
      if(event!=='win')c.activations[id]=c.f.t+.28
    }
  }
}
