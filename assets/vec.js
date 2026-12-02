(function(){
  const {F,fs,gauss,showSteps,eqs,inv,mm,num,fromNum,val}=LA;
  const r=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const rnz=(a,b)=>{let x;do{x=r(a,b);}while(!x);return x;};
  const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=r(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;};
  const toF=A=>A.map(w=>w.map(x=>typeof x==='number'?fromNum(x):x));
  const T=A=>A[0].map((_,j)=>A.map(w=>w[j]));
  const n2=x=>fs(fromNum(x));
  const al=i=>`α<sub>${i+1}</sub>`;
  const near=(a,b)=>Math.abs(a-b)<1e-7;
  const cells=(v,y)=>!!v&&v.map((x,j)=>near(x,y[j]));

  /* ---------- zápis ---------- */
  const vs=v=>'('+v.map(n2).join(', ')+')';
  function ps(c){
    const n=c.length;let s='';
    c.forEach((a,i)=>{
      if(near(a,0))return;
      const d=n-1-i,ab=n2(Math.abs(a)),v=d===0?'':d===1?'x':`x<sup>${d}</sup>`;
      const b=(v&&ab==='1')?v:((ab.includes('/')&&v)?`(${ab})`:ab)+v;
      s+=s?(a<0?' − ':' + ')+b:(a<0?'−':'')+b;});
    return s||'0';
  }
  function cs(c,names){
    let s='';
    c.forEach((a,i)=>{
      if(near(a,0))return;
      const ab=n2(Math.abs(a)),b=(ab==='1'?'':ab.includes('/')?`(${ab})·`:ab)+names[i];
      s+=s?(a<0?' − ':' + ')+b:(a<0?'−':'')+b;});
    return s||'o';
  }
  /* číslo plus parametry, například 3 − 2p */
  const ex=(c,ks,pn)=>{let s=near(c,0)?'':n2(c);ks.forEach((a,i)=>{if(near(a,0))return;const t=cs([Math.abs(a)],[pn[i]]);s+=s?(a<0?' − ':' + ')+t:(a<0?'−':'')+t;});return s||'0';};
  /* zpětné dosazení řádek po řádku odspodu; c = čísla, N = vektory u parametrů pn */
  const back=(g,names,c,N,pn)=>'<div class="bk">'+g.piv.map((j,i)=>{const w=g.W[i],k=names.length;
    return `<div>${cs(w.slice(0,k),names)} = ${w.length>k?n2(w[k]):0}<span> → ${names[j]} = <b>${ex(c[j],(N||[]).map(v=>v[j]),pn||[])}</b></span></div>`;}).reverse().join('')+'</div>';
  const UP='Každý řádek poslední matice je zase rovnice. Řeš je odspodu a to, co už znáš, dosazuj výš:';
  const heads=n=>[...Array(n)].map((_,i)=>{const d=n-1-i;return d===0?'1':d===1?'x':`x<sup>${d}</sup>`;});

  /* ---------- výpočty ---------- */
  function rank(A){
    const W=A.map(w=>w.slice());let k=0;if(!W.length)return 0;
    for(let c=0;c<W[0].length&&k<W.length;c++){
      let p=k;for(let i=k;i<W.length;i++)if(Math.abs(W[i][c])>Math.abs(W[p][c]))p=i;
      if(Math.abs(W[p][c])<1e-8)continue;
      [W[k],W[p]]=[W[p],W[k]];
      for(let i=k+1;i<W.length;i++){const q=W[i][c]/W[k][c];W[i]=W[i].map((x,j)=>x-q*W[k][j]);}
      k++;}
    return k;
  }
  const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a;};
  function ints(v){
    const f=v.map(fromNum),l=f.reduce((s,x)=>s*x.d/gcd(s,x.d),1),w=v.map(x=>Math.round(x*l)+0),g=w.reduce((s,x)=>gcd(s,x),0)||1;
    return w.map(x=>x/g+0);
  }
  /* řešení homogenní soustavy: pro každý parametr vektor s jedničkou u volné neznámé */
  function nullsRaw(A){
    const n=A[0].length,g=gauss(toF(A),0,true);
    return [...Array(n).keys()].filter(j=>!g.piv.includes(j)).map(j=>{const v=Array(n).fill(0);v[j]=1;g.piv.forEach((c,i)=>{v[c]=-g.W[i][j]+0;});return v;});
  }
  const nulls=A=>nullsRaw(A).map(ints);
  function solve(cols,t){
    const A=T(cols).map((w,i)=>w.concat([t[i]])),g=gauss(toF(A),1,true),k=cols.length;
    if(g.W.slice(g.piv.length).some(w=>!near(w[k],0)))return null;
    const x=Array(k).fill(0);g.piv.forEach((c,i)=>{x[c]=g.W[i][k]+0;});return x;
  }
  const lc=(c,V)=>V[0].map((_,j)=>c.reduce((s,k,i)=>s+k*V[i][j],0)+0);

  /* báze: uzná se jakákoli správná */
  function judgeBasis(dim,inside){
    return V=>{
      const acc=[];
      const out=V.map(v=>{
        if(v===null)return null;
        if(v.some(isNaN)||!inside(v)||acc.length>=dim||rank(acc.concat([v]))===acc.length)return false;
        acc.push(v);return true;});
      let miss=dim-acc.length-out.filter(x=>x===false).length;
      for(let i=0;i<out.length&&miss>0;i++)if(out[i]===null){out[i]=false;miss--;}
      return out;};
  }

  /* ---------- úlohy z konkrétních čísel ---------- */
  const K={};
  K.dep=(V,poly)=>{
    const k=V.length,n=V[0].length,names=(poly?['p','q','r','s']:['u','v','w','x']).slice(0,k),rk=rank(V),dep=rk<k,bas=!dep&&k===n;
    const sp=poly?`P<sub>${n-1}</sub>`:`ℝ<sup>${n}</sup>`,kind=poly?'polynomy':'vektory',Kind=poly?'Polynomy':'Vektory';
    const A=toF(T(V)),g=gauss(A,0),nz=dep?nulls(T(V))[0]:null;
    const list=V.map((v,i)=>poly?`${names[i]}(x) = ${ps(v)}`:`${names[i]} = ${vs(v)}`).join(', ');
    let sol=`<b>1.</b> Napiš rovnici ${names.map((s,i)=>al(i)+s).join(' + ')} = o a porovnej ${poly?'čísla u stejných mocnin x (nejvyšší mocnina dá první rovnici)':'složky (první čísla vektorů dají první rovnici, druhá druhou)'}:${eqs(A,A.map(()=>F(0)),names.map((_,i)=>al(i)))}<b>2.</b> Gaussova eliminace. Pravá strana jsou samé nuly, psát se nemusí:${showSteps(g.steps,0)}`;
    if(dep)sol+=`<b>3.</b> Nenulových řádků (schodů) je ${rk}, neznámých ${k}. Rovnic je míň než neznámých, takže ${k-rk===1?'jednu neznámou si můžeš zvolit':'některé neznámé si můžeš zvolit'}: ${[...Array(k).keys()].filter(j=>!g.piv.includes(j)).map(j=>`${al(j)} = ${n2(nz[j])}`).join(', ')}. Zbytek dopočítej odspodu:${back(g,names.map((_,i)=>al(i)),nz)}Našlo se řešení, ve kterém nejsou samé nuly. To znamená ${cs(nz,names)} = o. ${Kind} jsou <b>lineárně závislé</b>, takže bázi netvoří.`;
    else sol+=`<b>3.</b> Nenulových řádků (schodů) je ${rk}, stejně jako neznámých. Odspodu vychází jedna nula za druhou:${back(g,names.map((_,i)=>al(i)),names.map(()=>0))}Jediné řešení je ${names.map((_,i)=>al(i)).join(' = ')} = 0, ${kind} jsou <b>lineárně nezávislé</b>. `+(bas?`Je jich ${k} a dim ${sp} = ${n}, takže <b>tvoří bázi</b> ${sp}.`:`Je jich ale jen ${k} a dim ${sp} = ${n}, takže <b>bázi ${sp} netvoří</b>.`);
    return {q:`Zjistěte výpočtem, zda jsou ${kind} z prostoru ${sp} lineárně závislé, nebo nezávislé: ${list}. Tvoří bázi ${sp}?`,
      parts:[{fields:[
        {label:`${kind} jsou`,options:[['n','lineárně nezávislé'],['z','lineárně závislé']],check:x=>x===(dep?'z':'n')},
        {label:'tvoří bázi?',options:[['a','ano'],['e','ne']],check:x=>x===(bas?'a':'e')}]}],sol};
  };

  K.comb=(V,t,poly)=>{
    const k=V.length,n=t.length,names=(poly?['q','r','s']:['u','v','w']).slice(0,k),tn=poly?'p':'x',c=solve(V,t);
    const A=toF(T(V)),b=t.map(fromNum),g=gauss(A.map((w,i)=>w.concat([b[i]])),1),kind=poly?'polynom':'vektor',sp=poly?`P<sub>${n-1}</sub>`:`ℝ<sup>${n}</sup>`;
    const show=(nm,v)=>poly?`${nm}(x) = ${ps(v)}`:`${nm} = ${vs(v)}`;
    let sol=`<b>1.</b> Hledej koeficienty, aby ${tn} = ${names.map((s,i)=>al(i)+s).join(' + ')}. Porovnej ${poly?'čísla u stejných mocnin x (nejvyšší mocnina dá první rovnici)':'složky (první čísla vektorů dají první rovnici, druhá druhou)'}:${eqs(A,b,names.map((_,i)=>al(i)))}<b>2.</b> Gaussova eliminace:${showSteps(g.steps,1)}`;
    sol+=c?`<b>3.</b> ${UP}${back(g,names.map((_,i)=>al(i)),c)}Tedy <b>${tn} = ${cs(c,names)}</b>. Zkouška: dosaď a sečti.`
      :`<b>3.</b> Vyšel řádek, kde jsou vlevo samé nuly a vpravo nenulové číslo. Takový řádek říká 0 = něco jiného než 0, a to nejde. Soustava nemá řešení, ${kind} ${tn} <b>není</b> lineární kombinací.`;
    return {q:`V prostoru ${sp} rozhodněte, zda je ${kind} ${show(tn,t)} lineární kombinací ${poly?'polynomů':'vektorů'} ${V.map((v,i)=>show(names[i],v)).join(', ')}. Pokud ano, vyjádřete ho.`,
      parts:[{fields:[{label:`${kind} ${tn} lineární kombinací`,options:[['a','je'],['e','není']],check:x=>x===(c?'a':'e')}]
        .concat(names.map((s,i)=>({label:`koeficient ${poly?'polynomu':'vektoru'} ${s}:`,check:(x,all)=>c?near(num(x),c[i]):(!String(x).trim()&&all[0]==='e')})))}],
      hint:'Když lineární kombinací není, nech koeficienty prázdné.',sol};
  };

  K.span=(V,nm)=>{
    nm=nm||'u';
    const k=V.length,n=V[0].length,d=rank(V),g=gauss(toF(V),0),B=g.W.slice(0,d),names=V.map((_,i)=>`${nm}<sub>${i+1}</sub>`),pc=gauss(toF(T(V)),0).piv;
    return {q:`Určete dimenzi a bázi podprostoru W = ⟨${names.join(', ')}⟩ prostoru ℝ<sup>${n}</sup>, kde ${V.map((v,i)=>`${names[i]} = ${vs(v)}`).join(', ')}.`,
      parts:[{fields:[{label:'dim W =',check:x=>num(x)===d}]},{label:'báze W (jeden vektor na řádek):',vec:{n,rows:k},judge:judgeBasis(d,v=>rank(V.concat([v]))===d)}],
      hint:'Uzná se každá správná báze. Nepotřebné řádky nech prázdné.',
      sol:`<b>1.</b> Vektory napiš <b>do řádků</b> matice a eliminuj. Řádkové úpravy lineární obal nemění.${showSteps(g.steps,0)}<b>2.</b> Nenulových řádků je ${d}${d<k?`, takže ${k-d===1?'jeden vektor je zbytečný':`${k-d} vektory jsou zbytečné`}`:', žádný vektor není zbytečný'}. Bázi tvoří ze zadaných vektorů <b>${pc.map(i=>names[i]).join(', ')}</b>.<br>Stejně správná báze jsou nenulové řádky poslední matice: ${B.map(vs).join(', ')}.<br><b>3.</b> Dimenze je počet vektorů v bázi, <b>dim W = ${d}</b>.`};
  };

  K.hom=(A,set)=>{
    const n=A[0].length,Af=toF(A),z=A.map(()=>F(0)),R=nullsRaw(A),N=R.map(ints),d=N.length,g=gauss(Af,0),fr=[...Array(n).keys()].filter(j=>!g.piv.includes(j)),pn=['p','q','s'];
    const changed=R.some((v,i)=>!v.every((x,j)=>near(x,N[i][j])));
    return {q:(set?`Najděte bázi a dimenzi vektorového prostoru V všech vektorů x ∈ ℝ<sup>${n}</sup>, pro které platí`:'Určete bázi a dimenzi podprostoru řešení homogenní soustavy')+eqs(Af,z),
      parts:[{fields:[{label:'dimenze =',check:x=>num(x)===d}]},{label:'báze (jeden vektor na řádek):',vec:{n,rows:Math.min(n-1,3)},judge:judgeBasis(d,v=>A.every(w=>near(w.reduce((s,a,j)=>s+a*v[j],0),0)))}],
      hint:'Uzná se každá správná báze, i násobky. Nepotřebné řádky nech prázdné.',
      sol:`<b>1.</b> Eliminace matice soustavy (pravé strany jsou nuly):${showSteps(g.steps,0)}<b>2.</b> Každý nenulový řádek určí jednu neznámou (tu na začátku), ostatní si zvol: ${fr.map((j,i)=>`x<sub>${j+1}</sub> = ${pn[i]}`).join(', ')}.<br><b>3.</b> ${UP}${back(g,[...Array(n)].map((_,j)=>`x<sub>${j+1}</sub>`),Array(n).fill(0),R,pn)}<b>4.</b> Napiš výsledky vedle sebe jako jeden vektor a rozděl ho podle parametrů:<br>x = ${R.map((v,i)=>pn[i]+'·'+vs(v)).join(' + ')}.<br>Vektory u parametrů tvoří bázi${changed?' (zlomků se zbavíš vynásobením)':''}: <b>${N.map(vs).join(', ')}</b>. <br><b>5.</b> Dimenze je počet vektorů v bázi, <b>dimenze = ${d}</b>. Kontrola: ${n} neznámé − ${g.piv.length} ${g.piv.length===1?'nenulový řádek':'nenulové řádky'} = ${d}. Zkouška: každý vektor dosaď do všech rovnic, musí vyjít 0.`};
  };

  /* B = vektory báze, I = jejich obrazy, u = hledáme obraz, w = hledáme vzor */
  K.map=({B,I,u,w,poly})=>{
    const n=B.length,m=I[0].length,f=poly?ps:vs,D=poly?`P<sub>${n-1}</sub>`:`ℝ<sup>${n}</sup>`;
    const S=mm(T(toF(I)),inv(T(toF(B)))).map(x=>x.map(val)),ap=v=>S.map(x=>x.reduce((s,a,j)=>s+a*v[j],0));
    const two=u&&w,an=B.map((_,i)=>al(i)),par=x=>x<0?`(${n2(x)})`:n2(x),Af=v=>poly?`A(${f(v)})`:`A${f(v)}`;
    const parts=[];let q=`Je dáno lineární zobrazení A: ${D} → ℝ<sup>${m}</sup> definované předpisy ${B.map((b,i)=>`${Af(b)} = ${vs(I[i])}`).join(', ')}.`,sol='';
    if(u){
      const c=solve(B,u),y=ap(u),Ab=T(toF(B)),bb=u.map(fromNum),g=gauss(Ab.map((x,i)=>x.concat([bb[i]])),1);
      q+=`<br>${two?'a) ':''}Určete obraz ${poly?'polynomu':'vektoru'} ${f(u)}.`;
      parts.push({label:`${two?'a) ':''}obraz:`,vec:{n:m,rows:1,names:['']},judge:V=>[cells(V[0],y)]});
      sol+=`${two?'<b>a) Obraz.</b> ':''}Vyjádři ${f(u)} jako lineární kombinaci ${poly?'polynomů':'vektorů'}, jejichž obrazy znáš:${eqs(Ab,bb,an)}${showSteps(g.steps,1)}${UP}${back(g,an,c)}Se stejnými čísly α sečti obrazy:<br>${Af(u)} = ${c.map((x,i)=>`${par(x)}·${vs(I[i])}`).join(' + ')} = <b>${vs(y)}</b>.<br>`;}
    if(w){
      const Iw=T(toF(I)),bw=w.map(fromNum),g=gauss(Iw.map((x,i)=>x.concat([bw[i]])),1),a0=solve(I,w),x0=lc(a0,B),N=nullsRaw(T(I)),ker=N.map(a=>lc(a,B));
      q+=`<br>${two?'b) ':''}Nalezněte ${ker.length?'všechny vzory':'vzor'} vektoru ${vs(w)}.`;
      parts.push({label:`${two?'b) ':''}${ker.length?'vzory ve tvaru x = x<sub>0</sub> + p·k':'vzor'}${poly?' (koeficienty polynomu)':''}:`,
        vec:{n,rows:1+ker.length,names:ker.length?['x<sub>0</sub>','k']:[''],heads:poly?heads(n):null},
        judge:V=>[!!V[0]&&!V[0].some(isNaN)&&ap(V[0]).every((y,j)=>near(y,w[j]))].concat(ker.map(()=>!!V[1]&&!V[1].some(isNaN)&&V[1].some(x=>!near(x,0))&&ap(V[1]).every(y=>near(y,0))))});
      sol+=`${two?'<br><b>b) Vzor.</b> ':''}Vyjádři ${vs(w)} jako lineární kombinaci <b>obrazů</b>:${eqs(Iw,bw,an)}${showSteps(g.steps,1)}`;
      if(ker.length){
        const fr=[...Array(n).keys()].find(j=>!g.piv.includes(j)),kz=N[0];
        sol+=`Neznámých je víc než rovnic, jednu si proto zvol pomocí parametru p: ${al(fr)} = ${ex(a0[fr],[kz[fr]],['p'])}.${near(kz[fr],1)?'':' (Číslo u p je zvolené tak, aby nevyšly zlomky.)'} Zbytek dopočítej odspodu:${back(g,an,a0,[kz],['p'])}Se stejnými čísly α sečti ${poly?'původní polynomy':'původní vektory'} ${B.map(f).join(', ')}. Část bez p dá x<sub>0</sub>, část s p dá k:<br><b>x = ${f(x0)} + p·${poly?`(${f(ker[0])})`:f(ker[0])}, p ∈ ℝ</b>.<br>Stroj A udělá z vektoru k samé nuly (říká se, že k je z jádra), proto jde přičíst jakýkoli jeho násobek a výsledek se nezmění. Zkouška: obraz x<sub>0</sub> je ${vs(w)}.`;
      }else sol+=`${UP}${back(g,an,a0)}Se stejnými čísly α sečti původní vektory: x = ${a0.map((x,i)=>`${par(x)}·${f(B[i])}`).join(' + ')} = <b>${f(x0)}</b>.`;}
    return {q,parts,sol};
  };

  /* ---------- náhodná zadání ---------- */
  const rv=(n,a)=>[...Array(n)].map(()=>r(-a,a));
  const isI=x=>near(x,Math.round(x));
  const big=(A,m)=>A.some(w=>w.some(x=>Math.abs(x)>m||!isI(x)));
  const prop=V=>V.some((v,i)=>V.some((w,j)=>j>i&&rank([v,w])<2));
  function indep(k,n,a){for(;;){const V=[...Array(k)].map(()=>rv(n,a));if(rank(V)===k&&!V.some(v=>v.filter(x=>!x).length>n-2))return V;}}
  function depTask(poly){
    const [k,n]=poly?[3,3]:pick([[3,3],[3,4],[4,4]]);
    if(Math.random()<.5)return K.dep(indep(k,n,3),poly);
    for(;;){const V=indep(k-1,n,3),W=V.concat([lc(V.map(()=>rnz(-2,3)),V)]);if(big(W,9)||prop(W))continue;return K.dep(sh(W),poly);}
  }
  function combTask(poly){
    const [k,n]=pick([[2,3],[3,4],[3,3],[3,4]]);
    for(;;){
      const V=indep(k,n,3);let t=lc(V.map(()=>rnz(-3,3)),V);
      if(k<n&&Math.random()<.35){t=t.slice();t[r(0,n-1)]+=rnz(-2,2);if(rank(V.concat([t]))===k)continue;}
      if(big([t],14)||t.every(x=>!x)||(poly&&!t[0]))continue;
      return K.comb(V,t,poly);}
  }
  function spanTask(){
    const [k,n]=pick([[3,4],[3,5],[3,6],[4,4],[4,5]]),d=pick(k===4?[2,3,3]:[2,2,3]);
    for(;;){const V=indep(d,n,2);while(V.length<k)V.push(lc([...Array(d)].map(()=>rnz(-2,2)),V.slice(0,d)));if(big(V,7)||prop(V))continue;return K.span(sh(V));}
  }
  function homTask(){
    const [n,rk]=pick([[3,2],[3,2],[4,2],[4,2],[4,3],[3,1]]);
    for(;;){const A=indep(rk,n,4);if(rk===2&&Math.random()<.6)A.push(lc([rnz(-2,3),rnz(-2,2)],A));if(big(A,12)||prop(A)||big(nulls(A),9))continue;return K.hom(A,Math.random()<.4);}
  }
  function mapTask(kind,want){
    for(;;){
      const n=kind==='R2'?2:3,poly=kind==='P',B=indep(n,n,2),I=[...Array(n)].map(()=>rv(2,3));
      if(rank(I)<2||I.some(v=>v.every(x=>!x)))continue;
      const o={B,I,poly};
      if(want!=='w'){o.u=lc(B.map(()=>r(-4,4)),B);if(big([o.u],9)||o.u.filter(x=>x).length<2)continue;}
      if(want!=='u'){
        o.w=rv(2,5);if(o.w.every(x=>!x))continue;
        const a=solve(I,o.w);if(big([lc(a,B)],12)||a.some(x=>!isI(x)))continue;
        if(nullsRaw(T(I)).some(z=>big([lc(z,B)],12)))continue;}
      return K.map(o);}
  }
  const G=LA.G;
  G.depVec=()=>depTask(false);G.depPoly=()=>depTask(true);
  G.combVec=()=>combTask(false);G.combPoly=()=>combTask(true);
  G.span=spanTask;G.hom=homTask;
  G.obraz=()=>mapTask(pick(['R2','R3','R3','P']),'u');
  G.vzor=()=>mapTask(pick(['R2','R3','P']),'w');
  G.obrazVzor=()=>mapTask(pick(['P','P','R3']),'uw');

  /* rozcvička k základům */
  G.zKomb=()=>{const n=pick([2,3,3]),u=rv(n,5),v=rv(n,5),a=rnz(-3,4),b=rnz(-3,4),y=lc([a,b],[u,v]),m=(k,w)=>vs(w.map(x=>k*x+0));
    return {q:`u = ${vs(u)}, v = ${vs(v)}. Spočítej ${cs([a,b],['u','v'])}.`,parts:[{label:'výsledek:',vec:{n,rows:1,names:['']},judge:V=>[cells(V[0],y)]}],
      sol:`Nejdřív každý vektor vynásob jeho číslem:<br>${n2(a)} krát ${vs(u)} = ${m(a,u)}<br>${n2(b)} krát ${vs(v)} = ${m(b,v)}<br>Pak sečti první čísla, druhá čísla${n>2?', třetí čísla':''}:<br>${m(a,u)} + ${m(b,v)} = <b>${vs(y)}</b>`};};
  G.zPoly=()=>{let c;do{c=rv(3,6);if(Math.random()<.5)c[r(0,2)]=0;}while(c.filter(x=>x).length<2);
    return {q:`Zapiš polynom ${ps(c)} jako trojici čísel v pořadí x², x, číslo bez x.`,parts:[{vec:{n:3,rows:1,names:[''],heads:heads(3)},judge:V=>[cells(V[0],c)]}],
      sol:`Před x² je ${n2(c[0])}, před x je ${n2(c[1])}, bez x je ${n2(c[2])}. ${c.includes(0)?'Co v polynomu chybí, má nulu. ':''}Výsledek: <b>${vs(c)}</b>`};};
  G.zBal=()=>{for(;;){const u=[r(1,4),r(0,4)],v=[r(0,4),r(1,4)],c=[r(1,4),r(1,4)];if(rank([u,v])<2)continue;const t=lc(c,[u,v]),A=toF(T([u,v])),g=gauss(A.map((w,i)=>w.concat([F(t[i])])),1),an=[al(0),al(1)];
    return {q:`Balíček u = ${vs(u)} a balíček v = ${vs(v)}, čísla znamenají (bonbony, lízátka). Kolik kterých balíčků dá dohromady ${vs(t)}?`,
      parts:[{fields:[{label:'kolikrát u:',check:x=>near(num(x),c[0])},{label:'kolikrát v:',check:x=>near(num(x),c[1])}]}],
      sol:`α<sub>1</sub> je počet balíčků u, α<sub>2</sub> počet balíčků v. První rovnice počítá bonbony, druhá lízátka:${eqs(A,t.map(x=>F(x)),an)}Totéž v matici a eliminace:${showSteps(g.steps,1)}${UP}${back(g,an,c)}Zkouška: ${c[0]}·${vs(u)} + ${c[1]}·${vs(v)} = ${vs(t)}`};}};

  const st=document.createElement('style');st.textContent='.bk{margin:6px 0 10px;padding:8px 12px;border-left:3px solid var(--accent);background:var(--bg);border-radius:0 8px 8px 0}.bk span{white-space:nowrap}';document.head.appendChild(st);

  /* řešené příklady ze sbírky */
  function solved(id,list){
    document.getElementById(id).innerHTML=list.map(([t,k])=>`<div class="sol"><div class="sn">${t}</div><div class="sq">${k.q}</div><details><summary>Ukázat řešení</summary><div class="ss">${k.sol}</div></details></div>`).join('');
  }
  Object.assign(LA,{K,solved,vecs:{rank,nulls,solve,vs,ps,lc,back,toF,T,cs,ex,al,UP,judgeBasis,indep,nullsRaw,near,cells,rv,r,rnz,pick,ints}});
})();
