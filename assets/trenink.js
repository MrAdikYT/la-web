(function(){
  const {F,fs,gauss,showSteps,eqs,num,M,mount,fromNum,sameLin,K,G}=LA;
  const {rank,solve,vs,lc,back,toF,T,cs,ex,al,UP,judgeBasis,indep,nullsRaw,near,rv,r,rnz,pick,ints}=LA.vecs;
  const xn=n=>n===2?['x','y']:[...Array(n)].map((_,i)=>`x<sub>${i+1}</sub>`);
  const n2=x=>fs(fromNum(x)),par=x=>typeof x==='string'?x:x<0?`(${n2(x)})`:n2(x);
  const small=(A,m)=>A.every(w=>w.every(x=>near(x,Math.round(x))&&Math.abs(x)<=m));
  const ap=(S,v)=>S.map(w=>w.reduce((s,a,j)=>s+a*v[j],0)+0);
  const vx=(v)=>'('+v.map(x=>typeof x==='string'?x:n2(x)).join(', ')+')';
  const P=[[0,4,8],[1,5,6],[2,3,7]],N=[[2,4,6],[0,5,7],[1,3,8]];
  const det=V=>{const a=V.flat();const s=L=>L.reduce((t,i)=>t+i.reduce((p,k)=>p*a[k],1),0);return s(P)-s(N);};

  /* ---------- determinant ---------- */
  const sar=V=>`<pre class="calc">${V.map(w=>w.concat(w.slice(0,2)).map((x,j)=>(j===3?' | ':'')+String(typeof x==='string'?x:n2(x)).padStart(3)).join('')).join('\n')}</pre>`;
  const prod=(V,L)=>L.map(i=>i.map(k=>par(V.flat()[k])).join('·')).join(' + ');
  K.det=V=>{
    const d=det(V),a=V.flat(),s=L=>L.reduce((t,i)=>t+i.reduce((p,k)=>p*a[k],1),0)+0;
    return {q:`Pomocí determinantu rozhodněte, zda jsou vektory ${V.map(vs).join(', ')} lineárně nezávislé.`,
      parts:[{fields:[{label:'determinant =',check:x=>near(num(x),d)},{label:'vektory jsou',options:[['n','lineárně nezávislé'],['z','lineárně závislé']],check:x=>x===(d?'n':'z')}]}],
      sol:`Vektory do řádků a první dva sloupce opiš ještě jednou vpravo:${sar(V)}Šikmo dolů: ${prod(V,P)} = ${n2(s(P))}<br>Šikmo nahoru: ${prod(V,N)} = ${n2(s(N))}<br>Determinant = ${n2(s(P))} − ${par(s(N))} = <b>${n2(d)}</b>. `+(d?'Není to nula, vektory jsou <b>lineárně nezávislé</b>. Jsou tři v ℝ<sup>3</sup>, takže tvoří i bázi.':'Vyšla nula, vektory jsou <b>lineárně závislé</b>.')};
  };
  K.detPar=(V,i,j)=>{
    const W=t=>V.map((w,a)=>w.map((x,b)=>a===i&&b===j?t:x)),S=W('a'),d0=det(W(0)),c=det(W(1))-d0,root=-d0/c;
    const lin=L=>{const f=t=>{const a=W(t).flat();return L.reduce((s,q)=>s+q.reduce((p,k)=>p*a[k],1),0);};return ex(f(0),[f(1)-f(0)],['a']);};
    return {q:`Pro jaké a ∈ ℝ jsou vektory ${S.map(vx).join(', ')} lineárně závislé?`,parts:[{fields:[{label:'a =',check:x=>near(num(x),root)}]}],
      sol:`Závislé jsou přesně tehdy, když je determinant nula. S písmenem a počítej jako s číslem:${sar(S)}Šikmo dolů: ${prod(S,P)} = ${lin(P)}<br>Šikmo nahoru: ${prod(S,N)} = ${lin(N)}<br>Determinant = ${lin(P)} − (${lin(N)}) = ${ex(d0,[c],['a'])}<br>${ex(d0,[c],['a'])} = 0 → <b>a = ${n2(root)}</b>. Pro všechna ostatní a jsou nezávislé.`};
  };
  K.lkPar=(V,w,j)=>{
    const R=[0,1,2].filter(i=>i!==j),c=solve(V,w),S=w.map((x,i)=>i===j?'p':x),A=R.map(i=>V.map(v=>v[i])),b=R.map(i=>w[i]),an=[al(0),al(1)];
    const g=gauss(toF(A.map((q,i)=>q.concat([b[i]]))),1);
    return {q:`Pro jaké p ∈ ℝ je vektor x = ${vx(S)} lineární kombinací vektorů u = ${vs(V[0])}, v = ${vs(V[1])}?`,parts:[{fields:[{label:'p =',check:x=>near(num(x),w[j])}]}],
      sol:`Rozepiš α<sub>1</sub>u + α<sub>2</sub>v = x po složkách. Dvě rovnice p neobsahují, a ty stačí na obě α:${eqs(toF(A),b.map(x=>F(x)),an)}${showSteps(g.steps,1)}${UP}${back(g,an,c)}Rovnice s p (${j+1}. složka) pak řekne, kolik p musí být:<br>p = ${par(V[0][j])}·${par(c[0])} + ${par(V[1][j])}·${par(c[1])} = <b>${n2(w[j])}</b>.<br>Pro jiné p by rovnice neplatila a x by lineární kombinací nebyl.`};
  };

  /* ---------- podprostor zadaný tvarem ---------- */
  K.tvar=V=>{
    const n=V[0].length,nm=['a','b','c'].slice(0,V.length),d=rank(V),show=[...Array(n)].map((_,j)=>ex(0,V.map(v=>v[j]),nm)).join(', ');
    return {q:`Určete dimenzi a bázi podprostoru W = {(${show}) : ${nm.join(', ')} ∈ ℝ}.`,
      parts:[{fields:[{label:'dim W =',check:x=>num(x)===d}]},{label:'báze W (jeden vektor na řádek):',vec:{n,rows:V.length},judge:judgeBasis(d,v=>rank(V.concat([v]))===d)}],
      hint:'Uzná se každá správná báze. Nepotřebné řádky nech prázdné.',
      sol:`<b>1.</b> Rozděl vektor podle písmen. Z každého místa vezmi číslo u ${nm[0]}, pak číslo u ${nm[1]}${nm[2]?', pak číslo u '+nm[2]:''}. Kde písmeno není, je nula:<br>(${show}) = ${V.map((v,i)=>nm[i]+'·'+vs(v)).join(' + ')}<br><b>2.</b> Zkontroluj, jestli není některý zbytečný. `+(V.length===2?(d===2?'Jeden není násobkem druhého, jsou nezávislé.':'Jeden je násobkem druhého, stačí tedy jeden.'):`Vektory do řádků a eliminace:${showSteps(gauss(toF(V),0).steps,0)}Nenulových řádků je ${d}${d<V.length?', jeden vektor je zbytečný':', žádný vektor není zbytečný'}.`)+`<br><b>3.</b> <b>dim W = ${d}</b>, báze je například ${(d===V.length?V:d===1?[V.find(v=>v.some(x=>x))]:gauss(toF(V),0).W.slice(0,d)).map(vs).join(', ')}.`};
  };

  /* ---------- zobrazení zadané předpisem ---------- */
  const fdef=S=>{const x=xn(S[0].length);return `f(${x.join(', ')}) = (${S.map(w=>cs(w,x).replace(/^o$/,'0')).join(', ')})`;};
  K.fob=(S,u)=>{
    const x=xn(u.length),y=ap(S,u);
    return {q:`Je dáno lineární zobrazení ${fdef(S)}. Určete obraz vektoru ${vs(u)}.`,parts:[{label:'obraz:',vec:{n:S.length,rows:1,names:['']},judge:V=>[!!V[0]&&V[0].every((a,j)=>near(a,y[j]))]}],
      sol:`Dosaď ${x.map((s,i)=>`${s} = ${n2(u[i])}`).join(', ')}. Záporná čísla dávej do závorek:<br>${S.map((w,i)=>`${i+1}. složka: ${w.map((a,j)=>a?`${par(a)}·${par(u[j])}`:'').filter(Boolean).join(' + ')||'0'} = ${n2(y[i])}`).join('<br>')}<br>f${vs(u)} = <b>${vs(y)}</b>`};
  };
  K.fvz=(S,w)=>{
    const n=S[0].length,x=xn(n),A=toF(S),b=w.map(t=>F(t)),g=gauss(A.map((q,i)=>q.concat([b[i]])),1),c=solve(T(S),w),Z=c?nullsRaw(S):[],kind=!c?'0':Z.length?'i':'1',fr=[...Array(n).keys()].filter(j=>!g.piv.includes(j));
    let sol=`f(x) = ${vs(w)} rozepiš po složkách. Je to obyčejná soustava:${eqs(A,b,x)}${showSteps(g.steps,1)}`;
    if(!c)sol+='Vyšel řádek, který říká 0 = nenulové číslo. Soustava nemá řešení, <b>vzor neexistuje</b>.';
    else if(!Z.length)sol+=`${UP}${back(g,x,c)}Je <b>jediný vzor ${vs(c)}</b>. Zkouška: dosaď ho do předpisu, musí vyjít ${vs(w)}.`;
    else sol+=`Neznámá ${x[fr[0]]} nemá schod, zvol ${x[fr[0]]} = p. ${UP}${back(g,x,c,Z,['p'])}Vzorů je <b>nekonečně mnoho: ${vs(c)} + p·${vs(Z[0])}, p ∈ ℝ</b>. Zkouška pro p = 0: dosaď ${vs(c)} do předpisu, musí vyjít ${vs(w)}.`;
    return {q:`Je dáno lineární zobrazení ${fdef(S)}. Najděte všechny vzory vektoru ${vs(w)}.`,
      parts:[{fields:[{label:'počet vzorů:',options:[['0','žádný'],['1','jeden'],['i','nekonečně mnoho']],check:t=>t===kind}]},
        {label:'vzor x<sub>0</sub>, případně vektor k u parametru:',vec:{n,rows:2,names:['x<sub>0</sub>','k']},
          judge:V=>[c?!!V[0]&&!V[0].some(isNaN)&&ap(S,V[0]).every((y,j)=>near(y,w[j])):V[0]===null,
            Z.length?!!V[1]&&!V[1].some(isNaN)&&V[1].some(t=>!near(t,0))&&ap(S,V[1]).every(y=>near(y,0)):V[1]===null]}],
      hint:'Vzor neexistuje: nech obojí prázdné. Vzor je jeden: vyplň jen x<sub>0</sub>.',sol};
  };

  /* ---------- náhodná zadání ---------- */
  G.det3=()=>{for(;;){let V=indep(3,3,3);if(Math.random()<.4)V[2]=lc([rnz(-2,2),rnz(-2,2)],V.slice(0,2));if(!small(V,6)||Math.abs(det(V))>40)continue;return K.det(V);}};
  G.detPar=()=>{for(;;){const V=indep(2,3,3);const w=lc([rnz(-2,2),rnz(-2,2)],V),j=r(0,2),W=V.concat([w]);if(!small(W,9))continue;const t=W.map(q=>q.slice());t[2][j]=0;const d0=det(t);t[2][j]=1;if(near(det(t),d0))continue;return K.detPar(W,2,j);}};
  G.lkPar=()=>{for(;;){const V=indep(2,3,3),w=lc([rnz(-3,3),rnz(-3,3)],V),j=r(0,2),R=[0,1,2].filter(i=>i!==j);if(!small([w],12)||rank(R.map(i=>V.map(v=>v[i])))<2)continue;return K.lkPar(V,w,j);}};
  G.tvar=()=>{for(;;){const k=pick([2,2,3]),n=pick([3,4]),V=indep(k,n,2);if(Math.random()<.3)V[k-1]=k===2?V[0].map(x=>2*x):lc([1,pick([1,-1])],V.slice(0,2));if(!small(V,4)||V.some(v=>v.every(x=>!x))||[...Array(n).keys()].some(j=>V.every(v=>!v[j])&&Math.random()<.7))continue;return K.tvar(V);}};
  const rS=(m,n)=>{let S;do S=[...Array(m)].map(()=>rv(n,3));while(S.some(w=>w.filter(x=>x).length<2&&n>2||w.every(x=>!x)));return S;};
  G.fob=()=>{const n=pick([2,3,3]),S=rS(pick([2,3]),n);let u;do u=rv(n,4);while(u.filter(x=>x).length<2);return K.fob(S,u);};
  G.fvz=()=>{for(;;){
    const [m,n]=pick([[2,3],[2,3],[3,3],[2,2],[3,2]]),S=rS(m,n);if(rank(S)!==Math.min(m,n))continue;
    let w=ap(S,rv(n,3));if(m===3&&n===2&&Math.random()<.6)w[r(0,2)]+=rnz(-2,2);
    if(!small([w],14)||w.every(x=>!x))continue;
    const c=solve(T(S),w);if(c&&!small([c],12))continue;if(n>m&&!small(nullsRaw(S),6))continue;
    return K.fvz(S,w);}};

  /* ---------- průvodce: jeden příklad po krocích ---------- */
  const FL=f=>({fields:f});
  const sel=(label,o,ok)=>({label,options:o,check:x=>x===ok});
  const val=(label,v)=>({label,check:x=>near(num(x),v)});
  const same=(a,b)=>a.every(x=>!isNaN(x))&&(b.every(x=>near(x,0))?a.every(x=>near(x,0)):a.some(x=>!near(x,0))&&rank([a,b])===1);
  const mx=(m,aug)=>M(m.map(w=>w.map(x=>Number.isInteger(x)?x:n2(x))),aug);
  function elim(g,aug){
    const out=[];let carry='',cur=g.steps[0].m;
    g.steps.slice(1).forEach(s=>{
      if(s.op.includes('↔')){carry+=`Nejdřív prohoď řádky: ${s.op}. `;cur=s.m;return;}
      const ch=s.m.map((_,i)=>i).filter(i=>s.m[i].some((x,j)=>x!==cur[i][j])),R=ch.map(i=>s.m[i]);
      out.push({t:`Eliminace. ${carry}Z matice<br>${mx(cur,aug)}<br>spočítej nov${ch.length>1?'é řádky':'ý řádek'}:<br>${s.op}`,
        parts:[{vec:{n:R[0].length,rows:R.length,names:ch.map(i=>`r<sub>${i+1}</sub>`)},judge:V=>V.map((v,i)=>!!v&&same(v,R[i]))}],
        sol:`Matice je teď ${mx(s.m,aug)}`});
      carry='';cur=s.m;});
    if(carry&&out.length)out[out.length-1].sol+=`<br>${carry}`;
    return out;
  }
  const okG=(g,m)=>g.steps.length<=4&&g.steps.length>1&&g.steps.every(s=>small(s.m,m))&&!g.steps[g.steps.length-1].op.includes('↔');
  const mat=(A,what)=>({t:what,parts:[{mat:toF(A)}],sol:`Správná matice: ${M(toF(A))}`});
  const vzRad=[['s','do sloupců'],['r','do řádků']];
  const W={};

  W.dep=()=>{for(;;){
    const V=indep(3,3,2);if(Math.random()<.5)V[2]=lc([rnz(-2,2),rnz(-2,2)],V.slice(0,2));
    const A=T(V),g=gauss(toF(A),0),k=rank(V);if(!small(V,5)||V[2].every(x=>!x)||!okG(g,9))continue;
    const z=k<3;
    return {q:`Jsou vektory u = ${vs(V[0])}, v = ${vs(V[1])}, w = ${vs(V[2])} lineárně závislé? Tvoří bázi ℝ<sup>3</sup>?`,steps:[
      mat(A,'Napiš rovnici α<sub>1</sub>u + α<sub>2</sub>v + α<sub>3</sub>w = o. Do matice dej u, v, w jako <b>sloupce</b>:'),...elim(g,0),
      {t:'Přečti výsledek. Kolik řádků není samá nula?',parts:[FL([val('nenulových řádků:',k)])],sol:`Nenulových řádků je ${k}, vektory jsou 3.`},
      {t:'Jaký je závěr?',parts:[FL([sel('vektory jsou',[['n','lineárně nezávislé'],['z','lineárně závislé']],z?'z':'n'),sel('báze ℝ<sup>3</sup>:',[['a','ano'],['e','ne']],z?'e':'a')])],
        sol:z?`${k} &lt; 3, takže jsou závislé a bázi netvoří.`:'3 = 3, takže jsou nezávislé. Jsou tři a dim ℝ<sup>3</sup> = 3, tvoří tedy bázi.'}],
      end:z?'Na test napiš: „Soustava má i nenulové řešení, vektory jsou lineárně závislé, a proto netvoří bázi ℝ<sup>3</sup>.“':'Na test napiš: „Soustava má jen nulové řešení, vektory jsou lineárně nezávislé. Jsou tři a dim ℝ<sup>3</sup> = 3, tvoří tedy bázi ℝ<sup>3</sup>.“'};}};

  W.comb=()=>{for(;;){
    const k=pick([2,3]),V=indep(k,3,2),nm=['u','v','w'].slice(0,k),c=V.map(()=>rnz(-3,3));let x=lc(c,V);
    const bad=k===2&&Math.random()<.35;if(bad){x=x.slice();x[r(0,2)]+=rnz(-2,2);if(rank(V.concat([x]))<3)continue;}
    const A=T(V).map((w,i)=>w.concat([x[i]])),g=gauss(toF(A),1),an=nm.map((_,i)=>al(i));if(!small([x],9)||x.every(t=>!t)||!okG(g,14))continue;
    const s=[mat(A,`Hledáš ${nm.map((t,i)=>al(i)+t).join(' + ')} = x. Dej ${nm.join(', ')} do <b>sloupců</b> a x do posledního sloupce (za čáru):`),...elim(g,1),
      {t:'Podívej se na poslední řádek. Má soustava řešení?',parts:[FL([sel('',[['a','ano, má řešení'],['e','ne, je tam 0 = nenulové číslo']],bad?'e':'a')])],sol:bad?'Vlevo samé nuly, vpravo ne. To nejde splnit.':'Žádný řádek neříká 0 = nenulové číslo.'}];
    if(!bad)s.push({t:'Řádky jsou zase rovnice. Dopočítej α odspodu:',parts:[FL(an.map((a,i)=>val(a+' =',c[i])))],sol:back(g,an,c)});
    return {q:`Je x = ${vs(x)} lineární kombinací vektorů ${nm.map((t,i)=>`${t} = ${vs(V[i])}`).join(', ')}?`,steps:s,
      end:bad?'Na test napiš: „Soustava nemá řešení, x není lineární kombinací vektorů u, v.“':`Na test napiš: „x = ${cs(c,nm)}“ a zkoušku: ${c.map((t,i)=>`${par(t)}·${vs(V[i])}`).join(' + ')} = ${vs(x)}.`};}};

  W.span=()=>{for(;;){
    const n=pick([3,4]),V=indep(2,n,2);V.push(lc([rnz(-2,2),rnz(-1,2)],V));const d=rank(V),g=gauss(toF(V),0);if(!small(V,6)||!okG(g,9))continue;
    const B=g.W.slice(0,d);
    return {q:`Najdi bázi a dimenzi W = ⟨${V.map(vs).join(', ')}⟩.`,steps:[
      {t:'Podprostor je zadaný vektory. Kam je v matici napíšeš?',parts:[FL([sel('vektory',vzRad,'r')])],sol:`Do řádků: ${M(toF(V))}`},...elim(g,0),
      {t:'Kolik vyšlo nenulových řádků?',parts:[FL([val('dim W =',d)])],sol:`Nenulové řádky jsou ${d}, dim W = ${d}.`},
      {t:'Napiš bázi.',parts:[{vec:{n,rows:d},judge:judgeBasis(d,v=>rank(V.concat([v]))===d)}],sol:`Stačí opsat nenulové řádky: ${B.map(vs).join(', ')}`}],
      end:`Na test napiš: „dim W = ${d}, bázi tvoří například vektory ${B.map(vs).join(' a ')}.“`};}};

  W.hom=()=>{for(;;){
    const n=pick([3,4]),A=indep(2,n,3),g=gauss(toF(A),0),R=nullsRaw(A),fr=[...Array(n).keys()].filter(j=>!g.piv.includes(j)),pn=['p','q'],x=[...Array(n)].map((_,i)=>`x<sub>${i+1}</sub>`);
    if(!okG(g,12)||!small(R,6))continue;const d=R.length;
    return {q:`Najdi bázi a dimenzi prostoru všech řešení soustavy${eqs(toF(A),A.map(()=>F(0)))}`,steps:[
      mat(A,'Podprostor je zadaný rovnicemi. Opiš čísla u neznámých, kde neznámá chybí, je 0 (pravé strany jsou nuly, nepíšou se):'),...elim(g,0),
      {t:`Neznámé jsou ${n}. Kolik si jich smíš zvolit?`,parts:[FL([val('dimenze =',d)])],sol:`${n} neznámé − ${g.piv.length} nenulové řádky = ${d}`},
      {t:'Které neznámé si zvolíš? Ty, které nejsou na začátku žádného řádku.',parts:[FL(x.map((t,j)=>sel(t,[['d','dopočítám'],['z','zvolím']],fr.includes(j)?'z':'d')))],sol:fr.map((j,i)=>`${x[j]} = ${pn[i]}`).join(', ')},
      {t:`Zvol ${fr.map((j,i)=>`${x[j]} = ${pn[i]}`).join(', ')} a odspodu vyjádři zbytek (piš třeba 2p${d>1?' − q':''}):`,parts:[FL(g.piv.slice().reverse().map(j=>({label:x[j]+' =',wide:true,check:s=>sameLin(s,(p,q)=>R[0][j]*p+(R[1]?R[1][j]*q:0),pn)})))],sol:back(g,x,Array(n).fill(0),R,pn)},
      {t:`x = (${x.map((_,j)=>ex(0,R.map(v=>v[j]),pn)).join(', ')}). Rozděl ho podle písmen a napiš bázi:`,parts:[{vec:{n,rows:d},judge:judgeBasis(d,v=>ap(A,v).every(y=>near(y,0)))}],sol:`x = ${R.map((v,i)=>pn[i]+'·'+vs(v)).join(' + ')}`}],
      end:`Na test napiš: „dimenze je ${d}, bázi tvoří například ${R.map(vs).join(' a ')}.“ Zkouška: každý vektor dosaď do obou rovnic, musí vyjít 0.`};}};

  const co=[['v','vzorů (vektorů v závorce za A)'],['o','obrazů (vektorů za rovnítkem)']];
  W.obraz=()=>{for(;;){
    const n=pick([2,3]),B=indep(n,n,2),I=[...Array(n)].map(()=>rv(2,3)),c=B.map(()=>rnz(-3,3)),u=lc(c,B),A=T(B).map((w,i)=>w.concat([u[i]])),g=gauss(toF(A),1),an=c.map((_,i)=>al(i)),y=lc(c,I);
    if(!small([u],9)||I.some(v=>v.every(x=>!x))||!okG(g,14))continue;
    return {q:`Lineární zobrazení A: ${B.map((b,i)=>`A${vs(b)} = ${vs(I[i])}`).join(', ')}. Najdi <b>obraz</b> vektoru ${vs(u)}.`,steps:[
      {t:`Z čeho budeš skládat vektor ${vs(u)}?`,parts:[FL([sel('z',co,'v')])],sol:'Hledáš obraz, takže zadaný vektor je vzor a skládá se ze vzorů.'},
      mat(A,`Vzory do sloupců, ${vs(u)} do posledního sloupce:`),...elim(g,1),
      {t:'Dopočítej α odspodu:',parts:[FL(an.map((a,i)=>val(a+' =',c[i])))],sol:back(g,an,c)},
      {t:`Stejná čísla použij na <b>obrazy</b>: ${c.map((t,i)=>`${par(t)}·${vs(I[i])}`).join(' + ')} =`,parts:[{vec:{n:2,rows:1,names:['']},judge:V=>[!!V[0]&&V[0].every((x,j)=>near(x,y[j]))]}],sol:vs(y)}],
      end:`Na test napiš: „A${vs(u)} = ${vs(y)}“.`};}};

  W.vzor=()=>{for(;;){
    const B=indep(3,3,1),I=[...Array(3)].map(()=>rv(2,2)),w=rv(2,4),A=T(I).map((q,i)=>q.concat([w[i]]));if(rank(I)<2||I.some(v=>v.every(x=>!x))||w.every(x=>!x))continue;
    const g=gauss(toF(A),1);if(!okG(g,12)||g.piv.join()!=='0,1')continue;
    const a0=solve(I,w),Z=nullsRaw(T(I))[0];if(!small([a0,Z],6))continue;
    const x0=lc(a0,B),k=lc(Z,B),an=[0,1,2].map(al),S=ap2(B,I);
    return {q:`Lineární zobrazení A: ${B.map((b,i)=>`A${vs(b)} = ${vs(I[i])}`).join(', ')}. Najdi <b>všechny vzory</b> vektoru ${vs(w)}.`,steps:[
      {t:`Z čeho budeš skládat vektor ${vs(w)}?`,parts:[FL([sel('z',co,'o')])],sol:'Hledáš vzor, takže zadaný vektor je obraz a skládá se z obrazů.'},
      mat(A,`Obrazy do sloupců, ${vs(w)} do posledního sloupce:`),...elim(g,1),
      {t:'Dvě rovnice, tři neznámé. Zvol α<sub>3</sub> = p a dopočítej zbytek (piš třeba 1 + 2p):',parts:[FL([1,0].map(i=>({label:an[i]+' =',wide:true,check:s=>sameLin(s,p=>a0[i]+Z[i]*p,['p'])})))],sol:back(g,an,a0,[Z],['p'])},
      {t:`Stejná čísla použij na <b>vzory</b> ${B.map(vs).join(', ')}. Část bez p dá x<sub>0</sub>, čísla u p dají k:`,parts:[{vec:{n:3,rows:2,names:['x<sub>0</sub>','k']},
        judge:V=>[!!V[0]&&!V[0].some(isNaN)&&S(V[0]).every((y,j)=>near(y,w[j])),!!V[1]&&!V[1].some(isNaN)&&V[1].some(t=>!near(t,0))&&S(V[1]).every(y=>near(y,0))]}],
        sol:`x<sub>0</sub> = ${a0.map((t,i)=>`${par(t)}·${vs(B[i])}`).join(' + ')} = ${vs(x0)}<br>k = ${Z.map((t,i)=>`${par(t)}·${vs(B[i])}`).join(' + ')} = ${vs(k)}`}],
      end:`Na test napiš: „Vzory jsou x = ${vs(x0)} + p·${vs(k)}, p ∈ ℝ.“`};}};
  function ap2(B,I){return v=>lc(solve(B,v),I);}

  const st=document.createElement('style');st.textContent='.gd .gq{font-size:1.1rem;font-weight:600;line-height:1.55;margin:14px 0}.gd .md{margin:10px 0}.gd .grid input{width:min(5.2em,14.5vw);padding:7px 2px}.gd .md .mq{font-size:1rem;font-weight:400}.gd .gn{display:block;font-size:.8rem;font-weight:700;color:var(--accent);margin-bottom:4px}.gd .md.hotovo .db{display:none}.gd .md.hotovo{border-color:var(--ok)}.gd .ge button{font:inherit;padding:8px 14px;border-radius:6px;border:1px solid var(--accent);background:var(--accent);color:#fff;cursor:pointer}';document.head.appendChild(st);
  function guide(id,gen){
    const root=document.getElementById(id);root.classList.add('gd');
    function next(){
      const t=gen(),n=t.steps.length;let own=0;root.innerHTML=`<div class="gq">${t.q}</div>`;
      const add=i=>{
        const d=document.createElement('div');
        if(i===n){d.className='box rule ge';d.innerHTML=`<p><b>Hotovo.</b> Bez nápovědy: ${own} z ${n} kroků.</p><p>${t.end}</p><button type="button" id="${id}-dalsi">Další příklad</button>`;root.appendChild(d);d.querySelector('button').onclick=()=>{next();root.scrollIntoView({block:'start'});};return;}
        d.id=`${id}-k${i}`;root.appendChild(d);const s=t.steps[i];let done=false;
        mount(d.id,()=>({q:`<span class="gn">KROK ${i+1} Z ${n}</span>${s.t}`,parts:s.parts,sol:s.sol}),{exam:true,help:'Nevím, ukaž',onDone:ok=>{if(done)return;done=true;if(ok)own++;d.classList.add('hotovo');add(i+1);}});
      };
      add(0);
    }
    next();
  }
  Object.assign(LA,{W,guide});
})();
