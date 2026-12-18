// Stable IDs are indices. Event priority follows the silicon bus, never purchase order.
export const rarity=['Comum','Incomum','Raro','Épico','Lendário','Corrompido']
export const colors=['#c1cced','#69ffb0','#49cfff','#c493ff','#ffcf5c','#ff526c']
export const families=['Ofensivo','Defensivo','Energia','Economia','Multiplicador','Física','Combo','Regras']
export const chips=[]
function chip(name,tier,description,hooks={}){
  const id=chips.length
  chips.push({id,name,tier,description,hooks,group:Math.floor(id/10),cost:[24,33,46,61,82,48][tier]})
}
// The symbol # denotes a per-level quantity in the catalogue.
chip('Overclock',0,'Cada elo do combo acelera a bola em 24# até o limite.',{hit:(c,n,b)=>b.speed+=24*n*c.f.combo})
chip('Critical Error',1,'Críticos causam mais 9# de dano.',{critical:(c,n,b)=>b.damage+=9*n})
chip('Incinerador',1,'Perfect incendeia. Causa 3# de dano direto.',{perfect:(c,n,b)=>{b.fire=true;c.hurt(3*n)}})
chip('Ice Nine',2,'Críticos congelam a IA por 0,35# s.',{critical:(c,n)=>c.freeze(.35*n)})
chip('Lança Íon',0,'Swing soma 4# de dano.',{swing:(c,n,b)=>b.damage+=4*n})
chip('Pulso EMP',2,'Perfect remove o escudo rival e soma 4# de dano.',{perfect:(c,n,b)=>{c.f.guard=0;b.damage+=4*n}})
chip('Fio Navalha',1,'Acertos nas pontas somam 12# de dano.',{hit:(c,n,b)=>{if(Math.abs(b.aim)>.66)b.damage+=12*n}})
chip('Afterburn',3,'Seu Overdrive queima 9# de integridade inimiga na ativação.',{drive:(c,n)=>c.hurt(9*n)})
chip('Corrupted Code',5,'Dobra o dano base (+20#). Sua raquete perde 28% de altura.',{hit:(c,n,b)=>b.damage+=20*n})
chip('Aríete',2,'Cada ricochete aliado soma 6# de dano.',{wall:(c,n,b)=>b.damage+=6*n})

chip('Vampire Circuit',2,'Marcar um ponto regenera 4# de integridade.',{goal:(c,n)=>c.heal(4*n)})
chip('Mirror Protocol',3,'Um holograma reflete sua posição. Altura de 30#%.')
chip('Aegis',1,'Comece cada duelo com 1# escudo.',{start:(c,n)=>c.shield(n)})
chip('Buffer',0,'Reduz o dano recebido em 2# por gol.',{miss:(c,n,b)=>b.loss-=2*n})
chip('Segunda Vida',4,'Uma vez no duelo, sobrevive a dano fatal com 12# de vida.',{rescue:(c,n)=>{if(!c.f.saved){c.f.saved=true;c.r.hp=12*n}}})
chip('Placa Larga',0,'Aumenta sua raquete em 16# pixels.')
chip('Recompilar',1,'A cada 4 defesas, repare 3# de integridade.',{hit:(c,n)=>{if(c.f.hits%4===0)c.heal(3*n)}})
chip('Faraday',2,'Overdrive ergue uma barreira invulnerável por 4# s.',{drive:(c,n)=>c.f.barrier=4*n})
chip('Casco Frio',1,'Sofrer um gol desacelera o tempo por 3# s.',{damage:(c,n)=>c.f.slow=3*n})
chip('Firewall Vivo',3,'Perfect tem 22#% de chance de gerar escudo.',{perfect:(c,n)=>{if(c.roll(.22*n))c.shield(1)}})

chip('Quantum Loop',2,'Recupere 30# de energia ao usar Overdrive.',{drive:(c,n)=>c.gain(30*n)})
chip('Bateria',0,'Comece o duelo com mais 30# de energia.',{start:(c,n)=>c.gain(30*n)})
chip('Dínamo',0,'Cada defesa gera mais 6# de energia.',{hit:(c,n)=>c.gain(6*n)})
chip('Arco Voltaico',1,'Ricochetes aliados geram 4# de energia.',{wall:(c,n)=>c.gain(4*n)})
chip('Refluxo',1,'Sofrer dano gera 30# de energia.',{damage:(c,n)=>c.gain(30*n)})
chip('Carga Dupla',2,'Perfect gera mais 25# de energia.',{perfect:(c,n)=>c.gain(25*n)})
chip('Ressonância',3,'Gols de Overdrive devolvem 50# de energia.',{goal:(c,n,b)=>{if(b.od)c.gain(50*n)}})
chip('Célula Solar',1,'Gols geram 18# de energia.',{goal:(c,n)=>c.gain(18*n)})
chip('Fusão',4,'No combo 3 ou superior, ganhe 45# de energia por defesa.',{hit:(c,n)=>{if(c.f.combo>=3)c.gain(45*n)}})
chip('Curto',5,'Overdrive custa 2 de integridade e devolve 50 de energia mais 15#.',{drive:(c,n)=>{c.r.hp=Math.max(1,c.r.hp-2);c.gain(50+15*n)}})

chip('Minerador',0,'Cada vitória rende mais 12# Credits.',{win:(c,n)=>c.pay(12*n)})
chip('Caça-prêmios',1,'Perfect rende mais 4# Credits.',{perfect:(c,n)=>c.pay(4*n)})
chip('Cashback',0,'Desconto de 10#% em compras e serviços.')
chip('Juros',2,'Vitória rende 10#% do saldo, até 35# Credits.',{win:(c,n)=>c.pay(n*Math.min(35,Math.floor(c.r.cash/10)))})
chip('Seguro',1,'Receba 5# Credits ao sofrer dano.',{damage:(c,n)=>c.pay(5*n)})
chip('Jackpot',2,'Cada crítico rende 8# Credits.',{critical:(c,n)=>c.pay(8*n)})
chip('Bounty',1,'Vencer elite ou chefe rende mais 30# Credits.',{win:(c,n)=>{if(c.f.strong)c.pay(30*n)}})
chip('Insider',2,'Reduz o custo de atualizar ofertas em 5# Credits.')
chip('Mercado Cinza',3,'Venda chips por mais 15#% do preço por nível.')
chip('Blood Money',5,'Receba 45# Credits por vitória. Dano sofrido +5.',{miss:(c,n,b)=>b.loss+=5,win:(c,n)=>c.pay(45*n)})

chip('Infinite Feedback',3,'Cada gol de Overdrive soma 14# aos próximos na run.',{goal:(c,n,b)=>{if(b.od)c.r.feedback+=14*n}})
chip('Ponto Fraco',0,'Mais 12# pontos percentuais de chance crítica.')
chip('Amplificador',1,'Perfect multiplica o dano por 1 + 0,4#.',{perfect:(c,n,b)=>b.damage*=1+.4*n})
chip('Ruptura',2,'Contra alvos abaixo de meia vida, dano × (1 + 0,6#).',{hit:(c,n,b)=>{if(c.f.hp<c.f.max/2)b.damage*=1+.6*n}})
chip('Sem Freio',2,'Abaixo de 40% de vida, dano × (1 + 0,8#).',{hit:(c,n,b)=>{if(c.r.hp<c.r.max*.4)b.damage*=1+.8*n}})
chip('Blindagem Ativa',2,'Com escudo, some 10# de dano.',{hit:(c,n,b)=>{if(c.f.shields)b.damage+=10*n}})
chip('Dividendos',1,'Cada 25 Credits soma 2# de dano, até 20#.',{hit:(c,n,b)=>b.damage+=Math.min(10,Math.floor(c.r.cash/25))*2*n})
chip('Supernova',3,'Overdrive multiplica o dano por 1 + 0,5#.',{launch:(c,n,b)=>b.damage*=1+.5*n})
chip('Precisão',2,'Perfect tem mais 35# pontos de chance crítica.')
chip('Glass Cannon',5,'Dano × (1 + 1,2#). Dano recebido dobra.',{hit:(c,n,b)=>b.damage*=1+1.2*n,miss:(c,n,b)=>b.loss*=2})

chip('Black Hole',3,'Perfect atrai bolas ao centro vertical por 3# s.',{perfect:(c,n)=>c.f.well=3*n})
chip('Efeito Magnus',0,'O movimento da raquete imprime curva de 170#.',{hit:(c,n,b)=>b.spin+=Math.sign(c.f.dy)*170*n})
chip('Prisma',1,'Ângulos de saída 22#% mais abertos.',{hit:(c,n,b)=>b.aim*=1+.22*n})
chip('Railgun',2,'Acertar o centro dispara um tiro reto com +220# de velocidade.',{hit:(c,n,b)=>{if(Math.abs(b.aim)<.28){b.aim=0;b.speed+=220*n}}})
chip('Time Warp',2,'Perfect desacelera a próxima aproximação por 3# s.',{perfect:(c,n)=>c.f.slow=3*n})
chip('Repulsor',0,'Amplia o alcance horizontal do Swing em 19# pixels.')
chip('Microgravidade',1,'Reduz em 32#% a gravidade sobre bolas inimigas.')
chip('Troca de Fase',2,'Swing tem 26#% de chance de inverter a altura na rede.',{swing:(c,n,b)=>b.warp=c.roll(.26*n)})
chip('Fantasma',2,'A IA reage 0,11# s mais tarde após o seu Swing.',{swing:(c,n)=>c.f.think+=.11*n})
chip('Instabilidade',5,'Ângulo imprevisível. Velocidade extra de 320#.',{hit:(c,n,b)=>{b.aim=c.random()*2-1;b.speed+=320*n}})

chip('Dual Core',2,'A cada 100% gera uma cópia. Chance por Perfect de 50#%.',{perfect:(c,n,b)=>{b.copies+=Math.floor(n/2);if(n%2&&c.roll(.5))b.copies++}})
chip('Fork',1,'A cada 3 defesas, crie 1# cópia.',{hit:(c,n,b)=>{if(c.f.hits%3===0)b.copies+=n}})
chip('Corrente',0,'Cada elo do combo soma 2# de dano.',{hit:(c,n,b)=>b.damage+=c.f.combo*2*n})
chip('Cache',1,'Retenha até 2# elos do combo ao sofrer gol.',{damage:(c,n)=>c.f.keep=Math.min(c.f.combo,2*n)})
chip('Ping',0,'A cada 3 elos receba 8# Credits.',{hit:(c,n)=>{if(c.f.combo%3===0)c.pay(8*n)}})
chip('Echo Shield',2,'A cada 5 elos, ganhe 1# escudo.',{hit:(c,n)=>{if(c.f.combo%5===0)c.shield(n)}})
chip('Cluster',4,'Overdrive cria 3# cópias de cada bola lançada.',{launch:(c,n,b)=>b.copies+=3*n})
chip('Reação em Cadeia',3,'Cópias marcando gol causam mais 14# de dano.',{score:(c,n,b)=>{if(b.clone)b.damage+=14*n}})
chip('Triângulo',2,'A cada 3 defesas, crítico garantido com mais 6# de dano.',{hit:(c,n,b)=>{if(c.f.hits%3===0){b.crit=true;b.damage+=6*n}}})
chip('Tempestade',5,'Cada Swing cria 1# cópia. A IA devolve mais rápido.',{swing:(c,n,b)=>b.copies+=n})

chip('Singularity',4,'Com 4 famílias ativas, Perfect cria 2# bolas e 1 escudo.',{perfect:(c,n,b)=>{if(c.groups()>=4){b.copies+=2*n;c.shield(1);c.signal('synergy')}}})
chip('Janela',0,'Perfect aceita mais 22# milissegundos de antecipação.')
chip('Turbo',0,'Reduz a recarga de Swing em 65# ms.')
chip('Backup',1,'A cada duelo, cure 7# de integridade.',{start:(c,n)=>c.heal(7*n)})
chip('Emboscada',2,'O primeiro golpe do duelo causa mais 25# de dano.',{hit:(c,n,b)=>{if(c.f.hits===1)b.damage+=25*n}})
chip('Corta-luz',1,'A cada 4 defesas trave o rival por 0,5# s.',{hit:(c,n)=>{if(c.f.hits%4===0)c.freeze(.5*n)}})
chip('Antivírus',3,'Imune a bloqueio de chips. Ganhe 12# de energia ao sofrer dano.',{damage:(c,n)=>c.gain(12*n)})
chip('Rebobinar',2,'Cada ponto desacelera a próxima bola por 3# s.',{goal:(c,n)=>c.f.slow=3*n})
chip('Quasar',4,'Com 3 chips de energia, Overdrive gera 1# escudo e 60 de energia.',{drive:(c,n)=>{if(c.count(2)>=3){c.shield(n);c.gain(60);c.signal('synergy')}}})
chip('Desvio Fatal',5,'Swing sempre crítico. Cada Swing custa 1 de vida e soma 9# de dano.',{swing:(c,n,b)=>{b.crit=true;b.damage+=9*n},press:c=>c.r.hp=Math.max(1,c.r.hp-1)})

export function describe(id,n=1){
  return chips[id].description.replace(/(\d+(?:,\d+)?)#/g,(_,x)=>String(+(Number(x.replace(',','.'))*n).toFixed(2)).replace('.',','))
}
export function dispatch(c,event,b){
  for(const id of c.ids){
    const fn=chips[id].hooks[event], n=c.lv(id)
    if(fn && n){
      fn(c,n,b)
      if(event!=='win')c.activations[id]=c.f.t+.28
    }
  }
}
