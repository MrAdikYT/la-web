(function(){
  const r=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const rnz=(a,b)=>{let x;do{x=r(a,b);}while(!x);return x;};

  /* ---------- zlomky ---------- */
  const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a||1;};
  function F(n,d){d=d===undefined?1:d;if(d<0){n=-n;d=-d;}const g=gcd(n,d);return {n:n/g,d:d/g};}
  const add=(a,b)=>F(a.n*b.d+b.n*a.d,a.d*b.d),sub=(a,b)=>F(a.n*b.d-b.n*a.d,a.d*b.d),mul=(a,b)=>F(a.n*b.n,a.d*b.d),div=(a,b)=>F(a.n*b.d,a.d*b.n);
  const isZ=a=>a.n===0,val=a=>a.n/a.d;
  const fs=a=>a.d===1?String(a.n).replace('-','−'):`${a.n<0?'−':''}${Math.abs(a.n)}/${a.d}`;
  const fh=a=>a.d===1?String(a.n).replace('-','−'):`${a.n<0?'−':''}<span class="fr"><sup>${Math.abs(a.n)}</sup><sub>${a.d}</sub></span>`;
  const toF=M=>M.map(row=>row.map(x=>typeof x==='number'?F(x):x));

  /* ---------- zobrazení ---------- */
  function M(m,aug){
    const rows=m.map(row=>'<tr>'+row.map((x,j)=>`<td${aug&&j===row.length-aug?' class="bar"':''}>${typeof x==='object'?fh(x):String(x).replace('-','−')}</td>`).join('')+'</tr>').join('');
    return `<table class="mx"><tbody>${rows}</tbody></table>`;
  }
  const css=document.createElement('style');css.textContent=`
  table.mx{display:inline-table;width:auto;border-collapse:separate;border-spacing:0;margin:4px 6px;vertical-align:middle;font-family:var(--mono);border-left:2px solid var(--ink);border-right:2px solid var(--ink);border-radius:6px;font-size:1rem}
  table.mx td{border:0;padding:3px 9px;text-align:right;min-width:2.2em}
  table.mx td.bar{border-left:1.5px solid var(--muted)}
  .fr{display:inline-flex;flex-direction:column;vertical-align:middle;line-height:1.05;font-size:.85em;text-align:center}
  .fr sup{border-bottom:1px solid currentColor;padding:0 2px}.fr sup,.fr sub{font-size:1em;vertical-align:baseline}
  .steps{display:flex;flex-wrap:wrap;align-items:center;gap:2px 4px;margin:6px 0}
  .steps .op{font-size:.8rem;color:var(--muted);font-family:var(--mono);display:inline-flex;flex-direction:column;align-items:center;white-space:nowrap;padding:0 4px;line-height:1.35}
  .eqs{font-family:var(--mono);line-height:1.7;margin:6px 0}
  .md{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:16px 18px;margin:20px 0}
  .md .mq{font-size:1.1rem;font-weight:600;line-height:1.55;margin-bottom:12px}
  .md .mp{margin:10px 0}.md .ml{font-weight:600;margin-bottom:6px}
  .md .grid{display:inline-grid;gap:6px;padding:6px 10px;border-left:2px solid var(--ink);border-right:2px solid var(--ink);border-radius:8px}
  .md input{font:inherit;font-family:var(--mono);font-size:1.05rem;padding:7px 8px;border-radius:6px;border:1px solid var(--line);background:var(--bg);color:var(--ink);width:5.2em;text-align:center}
  .md input.wide{width:min(100%,14em);text-align:left}
  .md input.ok{border-color:var(--ok);background:var(--ok-soft)}.md input.bad{border-color:var(--bad);background:var(--bad-soft)}
  .md .row1{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}
  .md .row1 label{display:flex;gap:6px;align-items:center}
  .md select{font:inherit;font-size:1rem;padding:7px 8px;border-radius:6px;border:1px solid var(--line);background:var(--bg);color:var(--ink)}
  .md select.ok{border-color:var(--ok);background:var(--ok-soft)}.md select.bad{border-color:var(--bad);background:var(--bad-soft)}
  .md .vgrid{display:grid;gap:6px;align-items:center;justify-content:start}.md .vgrid input{width:100%;min-width:0;padding:7px 2px}
  .md .vl,.md .vh{font-size:.9rem;color:var(--muted);text-align:center}
  .md .mq,.sol .sq{overflow-x:auto}
  .sol{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:14px 18px;margin:12px 0}
  .sol .sn{font-size:.8rem;font-weight:600;color:var(--muted);margin-bottom:4px}.sol details{margin-top:8px}.sol summary{cursor:pointer;font-weight:600;color:var(--link)}.sol .ss{overflow-x:auto;line-height:1.6;margin-top:8px}
  .md .db{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
  .md button{font:inherit;font-size:1rem;padding:8px 14px;border-radius:6px;border:1px solid var(--line);background:var(--bg);color:var(--ink);cursor:pointer}
  .md button.p{background:var(--accent);border-color:var(--accent);color:#fff}
  .md .ds{margin-top:12px;line-height:1.6;overflow-x:auto}.md .dc{margin-top:10px;font-size:.92rem;color:var(--muted)}
  .md .pts{font-weight:600}`;
  document.head.appendChild(css);

  /* ---------- čtení odpovědí ---------- */
  function num(s){s=String(s).trim().replace(/[−–]/g,'-').replace(/\s+/g,'').replace(',','.');if(!s)return NaN;
    const m=s.match(/^([-+]?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);if(m)return Number(m[1])/Number(m[2]);
    if(!/^[-+]?\d+(\.\d+)?$/.test(s))return NaN;return Number(s);}
  function lin(s,vars){
    s=String(s).toLowerCase().replace(/[−–]/g,'-').replace(/\s+/g,'').replace(/,/g,'.').replace(/·|×/g,'*');
    if(!s||!/^[0-9.+\-*/()pqst]+$/.test(s))return null;
    s=s.replace(/(\d|\))(?=[a-z(])/g,'$1*').replace(/([a-z])(?=[\d(a-z])/g,'$1*');
    try{const f=new Function(...vars,'return ('+s+');');f(...vars.map(()=>1));return f;}catch(e){return null;}
  }
  const samples=[[0,0],[1,0],[0,1],[2,-3],[0.5,1.7]];
  function sameLin(g,ans,vars){const f=lin(g,vars);if(!f)return false;
    return samples.every(sm=>{const v=f(...sm);const a=ans(...sm);return isFinite(v)&&Math.abs(v-a)<1e-7;});}

  /* ---------- lineární výraz v parametrech: [c, kp, kq] ---------- */
  const L=(c,p,q)=>[c||F(0),p||F(0),q||F(0)];
  const ladd=(a,b)=>a.map((x,i)=>add(x,b[i])),lsc=(a,k)=>a.map(x=>mul(x,k));
  function lstr(a,names){let s='';const parts=[];
    if(!isZ(a[0]))parts.push({k:a[0],v:''});
    a.slice(1).forEach((k,i)=>{if(!isZ(k))parts.push({k,v:names[i]});});
    if(!parts.length)return '0';
    parts.forEach((t,i)=>{const neg=t.k.n<0,ab=F(Math.abs(t.k.n),t.k.d);let body;
      if(t.v){body=(ab.n===1&&ab.d===1)?t.v:(ab.d===1?ab.n+t.v:`${ab.n}${t.v}/${ab.d}`);}else body=ab.d===1?String(ab.n):`${ab.n}/${ab.d}`;
      s+=i===0?(neg?'−':'')+body:(neg?' − ':' + ')+body;});
    return s;}
  const lfun=a=>(p,q)=>val(a[0])+val(a[1])*(p||0)+val(a[2])*(q||0);

  /* ---------- maticové operace ---------- */
  const mm=(A,B)=>A.map(row=>B[0].map((_,j)=>row.reduce((s,x,k)=>add(s,mul(x,B[k][j])),F(0))));
  const tr=A=>A[0].map((_,j)=>A.map(row=>row[j]));
  function det3(A){const a=A.map(r=>r.map(val));return a[0][0]*(a[1][1]*a[2][2]-a[1][2]*a[2][1])-a[0][1]*(a[1][0]*a[2][2]-a[1][2]*a[2][0])+a[0][2]*(a[1][0]*a[2][1]-a[1][1]*a[2][0]);}
  function inv(A){const n=A.length;let W=A.map((row,i)=>row.concat(A.map((_,j)=>F(i===j?1:0))));
    for(let c=0;c<n;c++){let p=c;while(p<n&&isZ(W[p][c]))p++;if(p===n)return null;[W[c],W[p]]=[W[p],W[c]];
      const pv=W[c][c];W[c]=W[c].map(x=>div(x,pv));for(let i=0;i<n;i++)if(i!==c&&!isZ(W[i][c])){const k=W[i][c];W[i]=W[i].map((x,j)=>sub(x,mul(k,W[c][j])));}}
    return W.map(row=>row.slice(n));}
  const ri=(m,n,a,b)=>[...Array(m)].map(()=>[...Array(n)].map(()=>F(r(a,b))));

  /* ---------- Gaussova eliminace s celými čísly, se záznamem kroků ---------- */
  const sb=i=>'r<sub>'+(i+1)+'</sub>';
  function gauss(Ain,aug,jordan){
    let W=Ain.map(row=>row.map(x=>x.n/x.d));const m=W.length,n=W[0].length-(aug||0);const steps=[{m:W.map(r=>r.slice()),op:''}];
    const norm=row=>{const g=row.reduce((s,x)=>gcd(s,x),0)||1;return row.map(x=>x/g+0);};
    let rr=0;const piv=[];
    for(let c=0;c<n&&rr<m;c++){
      let p=-1,best=Infinity;for(let i=rr;i<m;i++)if(W[i][c]!==0&&Math.abs(W[i][c])<best){best=Math.abs(W[i][c]);p=i;}
      if(p<0)continue;
      if(p!==rr){[W[rr],W[p]]=[W[p],W[rr]];steps.push({m:W.map(r=>r.slice()),op:`${sb(rr)} ↔ ${sb(p)}`});}
      const ops=[];
      for(let i=(jordan?0:rr+1);i<m;i++){if(i===rr||W[i][c]===0)continue;
        const a=W[rr][c],b=W[i][c],g=gcd(a,b)*(a<0?-1:1),ka=a/g,kb=b/g;
        W[i]=W[i].map((x,j)=>ka*x-kb*W[rr][j]);
        const before=W[i].find(x=>x!==0);W[i]=norm(W[i]);const after=W[i].find(x=>x!==0);const fct=before&&after?before/after:1;
        const term=(c,nm,first)=>{const a=Math.abs(c),k=(a===1?'':a)+nm;return first?(c<0?'−':'')+k:(c<0?' − ':' + ')+k;};
        const body=term(ka,sb(i),true)+term(-kb,sb(rr)),d_=Math.abs(fct);
        ops.push(`${sb(i)}: ${d_===1?body:`(${body}) : ${d_}`}`);}
      if(ops.length)steps.push({m:W.map(r=>r.slice()),op:ops.join('<br>')});
      piv.push(c);rr++;
    }
    if(jordan){const ops=[];for(let i=0;i<piv.length;i++){const d=W[i][piv[i]];if(d!==1){ops.push(`${sb(i)} : ${d<0?`(−${-d})`:d}`);}}
      if(ops.length){W=W.map((row,i)=>i<piv.length?row.map(x=>x/W[i][piv[i]]+0):row);steps.push({m:W.map(r=>r.map(x=>x)),op:ops.join('<br>')});}}
    return {steps,piv,W};
  }
  function showSteps(st,aug){
    return '<div class="steps">'+st.map((s,i)=>(i?`<span class="op"><span>~</span><span>${s.op}</span></span>`:'')+M(s.m.map(row=>row.map(x=>Number.isInteger(x)?x:fh(fromNum(x)))),aug)).join('')+'</div>';
  }
  function fromNum(x){for(let d=1;d<=720;d++){const n=Math.round(x*d);if(Math.abs(n/d-x)<1e-9)return F(n,d);}return F(Math.round(x*1000),1000);}

  /* ---------- komponenta úlohy ---------- */
  function mount(id,gen,opt){
    opt=opt||{};const root=document.getElementById(id);if(!root)return null;root.classList.add('md');
    let task,tries=0,good=0,checked=false;const api={};
    function next(){task=gen();checked=false;root.innerHTML='';
      const q=document.createElement('div');q.className='mq';q.innerHTML=task.q;root.appendChild(q);
      task.parts.forEach((p,pi)=>{const d=document.createElement('div');d.className='mp';
        if(p.label)d.innerHTML=`<div class="ml">${p.label}</div>`;
        if(p.mat){const g=document.createElement('div');g.className='grid';g.style.gridTemplateColumns=`repeat(${p.mat[0].length},auto)`;
          p.mat.forEach((row,i)=>row.forEach((x,j)=>{const inp=document.createElement('input');inp.id=`${id}-${pi}-${i}-${j}`;inp.autocomplete='off';inp.inputMode='text';inp.dataset.k=pi;inp.setAttribute('aria-label',`${p.name||'prvek'} ${i+1},${j+1}`);g.appendChild(inp);}));d.appendChild(g);}
        else if(p.vec){const g=document.createElement('div');g.className='vgrid';g.style.gridTemplateColumns=`auto repeat(${p.vec.n},minmax(0,4.2em))`;
          if(p.vec.heads)g.innerHTML='<span></span>'+p.vec.heads.map(h=>`<span class="vh">${h}</span>`).join('');
          for(let i=0;i<p.vec.rows;i++){const l=document.createElement('span');l.className='vl';l.innerHTML=p.vec.names?p.vec.names[i]:`${i+1}.`;g.appendChild(l);
            for(let j=0;j<p.vec.n;j++){const inp=document.createElement('input');inp.id=`${id}-${pi}-${i}-${j}`;inp.autocomplete='off';inp.setAttribute('aria-label',`vektor ${i+1}, složka ${j+1}`);g.appendChild(inp);}}
          d.appendChild(g);}
        else{const w=document.createElement('div');w.className='row1';
          p.fields.forEach((f,fi)=>{const l=document.createElement('label');l.innerHTML=`<span>${f.label}</span>`;const inp=document.createElement(f.options?'select':'input');inp.id=`${id}-${pi}-f${fi}`;if(f.options)inp.innerHTML='<option value="">vyber</option>'+f.options.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('');else inp.autocomplete='off';if(f.wide)inp.className='wide';l.appendChild(inp);w.appendChild(l);});d.appendChild(w);}
        root.appendChild(d);});
      if(task.hint){const h=document.createElement('p');h.className='side';h.innerHTML=task.hint;root.appendChild(h);}
      const b=document.createElement('div');b.className='db';
      const bc=document.createElement('button');bc.type='button';bc.className='p';bc.textContent='Zkontrolovat';bc.id=id+'-check';bc.onclick=()=>check();
      const bs=document.createElement('button');bs.type='button';bs.textContent=opt.help||'Ukázat postup';bs.id=id+'-sol';bs.onclick=()=>{show();if(opt.onDone)opt.onDone(false);};
      b.append(bc,bs);if(!opt.exam){const bn=document.createElement('button');bn.type='button';bn.textContent='Další příklad';bn.id=id+'-next';bn.onclick=next;b.appendChild(bn);}
      root.appendChild(b);
      const s=document.createElement('div');s.className='ds';s.hidden=true;root.appendChild(s);
      if(!opt.exam){const c=document.createElement('div');c.className='dc';c.textContent=cnt();root.appendChild(c);}
    }
    const cnt=()=>`Správně ${good} z ${tries} příkladů. Hodnoty se pokaždé mění. Zlomky piš jako 3/5.`;
    function check(silent){let okN=0,all=0;
      task.parts.forEach((p,pi)=>{
        const J=p.mat&&p.judge?p.judge(p.mat.map((row,i)=>row.map((_,j)=>num(root.querySelector(`#${id}-${pi}-${i}-${j}`).value)))):null;
        if(p.mat)p.mat.forEach((row,i)=>row.forEach((x,j)=>{const inp=root.querySelector(`#${id}-${pi}-${i}-${j}`);const v=num(inp.value);const ok=J?J[i][j]:!isNaN(v)&&Math.abs(v-val(x))<1e-9;inp.classList.toggle('ok',ok);inp.classList.toggle('bad',!ok);all++;if(ok)okN++;}));
        else if(p.vec){const R=[...Array(p.vec.rows)].map((_,i)=>[...Array(p.vec.n)].map((_,j)=>root.querySelector(`#${id}-${pi}-${i}-${j}`)));
          const V=R.map(row=>row.every(x=>!x.value.trim())?null:row.map(x=>num(x.value)));
          p.judge(V).forEach((res,i)=>{const c=Array.isArray(res)?res:null,ok=c?c.every(Boolean):res;R[i].forEach((x,j)=>{const t=c?c[j]:ok;x.classList.toggle('ok',t===true);x.classList.toggle('bad',t===false);});if(ok!==null){all++;if(ok)okN++;}});}
        else p.fields.forEach((f,fi)=>{const inp=root.querySelector(`#${id}-${pi}-f${fi}`);const ok=f.check(inp.value,p.fields.map((_,k)=>root.querySelector(`#${id}-${pi}-f${k}`).value));inp.classList.toggle('ok',ok);inp.classList.toggle('bad',!ok);all++;if(ok)okN++;});});
      const win=okN===all;
      if(!opt.exam){if(!checked){tries++;if(win)good++;checked=true;}root.querySelector('.dc').textContent=cnt();}
      if(!silent){if(win){show(true);if(opt.onDone)opt.onDone(true);}else{const s=root.querySelector('.ds');s.hidden=false;s.innerHTML=`<b>Správně ${okN} z ${all} odpovědí.</b> Červená oprav, nebo klikni na „${opt.help||'Ukázat postup'}“.`;}}
      return okN/all;}
    function show(win){const s=root.querySelector('.ds');s.hidden=false;s.innerHTML=(win?'<b>Správně.</b><br>':'')+(typeof task.sol==='function'?task.sol(!!win):task.sol);}
    root.addEventListener('input',e=>e.target.classList.remove('ok','bad'));
    if(!opt.exam||opt.onDone)root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')check();});
    next();api.check=check;api.show=show;api.next=next;return api;
  }

  /* ---------- generátory ---------- */
  const G={};
  const pf=x=>x.n<0?`(${fs(x)})`:fs(x);
  G.linComb=()=>{const A=ri(3,3,-3,4),B=ri(3,3,-3,4),a=rnz(-3,3),b=rnz(-3,3);const C=A.map((row,i)=>row.map((x,j)=>add(mul(F(a),x),mul(F(b),B[i][j]))));
    const t=(k,s)=>`${k===1?'':k===-1?'−':String(k).replace('-','−')}${s}`;const expr=`${t(a,'A')} ${b<0?'−':'+'} ${t(Math.abs(b),'B')}`;
    return {q:`Jsou dány matice A = ${M(A)} a B = ${M(B)}. Najděte matici C = ${expr}.`,parts:[{label:'C =',mat:C}],
      sol:`Násob každý prvek a sečti po pozicích: c<sub>ij</sub> = ${pf(F(a))}·a<sub>ij</sub> ${b<0?'−':'+'} ${Math.abs(b)}·b<sub>ij</sub>. Například c<sub>11</sub> = ${pf(F(a))}·${pf(A[0][0])} ${b<0?'−':'+'} ${Math.abs(b)}·${pf(B[0][0])} = ${fs(C[0][0])}.<br>C = ${M(C)}`};};
  G.matVec=()=>{const A=ri(3,3,-3,4),v=ri(3,1,-3,3);const R=mm(A,v);
    return {q:`Je dána matice A = ${M(A)} a vektor v = ${M(v)}. Vypočtěte A · v.`,parts:[{label:'A · v =',mat:R}],
      sol:`Každý řádek A vynásob skalárně s v:<br>${A.map((row,i)=>row.map((x,k)=>`${pf(x)}·${pf(v[k][0])}`).join(' + ')+` = ${fs(R[i][0])}`).join('<br>')}`};};
  G.matMul=()=>{const s=pick([[3,3,2],[3,3,2],[2,3,3],[3,2,3],[3,3,3]]);const A=ri(s[0],s[1],-2,3),B=ri(s[1],s[2],-2,3),C=mm(A,B);
    return {q:`Jsou dány matice A = ${M(A)} (${s[0]}×${s[1]}) a B = ${M(B)} (${s[1]}×${s[2]}). Vypočtěte A · B.`,parts:[{label:`A · B (${s[0]}×${s[2]}) =`,mat:C}],
      sol:`Prvek c<sub>ij</sub> = i-tý řádek A krát j-tý sloupec B. Například c<sub>11</sub> = ${A[0].map((x,k)=>`${pf(x)}·${pf(B[k][0])}`).join(' + ')} = ${fs(C[0][0])}.<br>Rozměr: (${s[0]}×${s[1]})·(${s[1]}×${s[2]}) = ${s[0]}×${s[2]}.<br>A·B = ${M(C)}`};};
  G.matSq=()=>{const A=ri(3,3,-3,4),C=mm(A,A);
    return {q:`Je dána matice A = ${M(A)}. Určete matici A · A.`,parts:[{label:'A · A =',mat:C}],
      sol:`Řádek krát sloupec té samé matice. c<sub>12</sub> = ${A[0].map((x,k)=>`${pf(x)}·${pf(A[k][1])}`).join(' + ')} = ${fs(C[0][1])}.<br>A·A = ${M(C)}`};};
  G.transpose=()=>{const A=ri(2,3,-4,5),B=ri(2,3,-3,3);const C=mm(tr(A),B);
    return {q:`A = ${M(A)}, B = ${M(B)}. Vypočtěte A<sup>T</sup> · B.`,parts:[{label:'A<sup>T</sup>·B =',mat:C}],
      sol:`A<sup>T</sup> = ${M(tr(A))} (řádky se stanou sloupci), rozměr 3×2 · 2×3 = 3×3.<br>A<sup>T</sup>B = ${M(C)}`};};

  function eqs(A,b,names){return '<div class="eqs">'+A.map((row,i)=>{let s='',first=true;row.forEach((x,j)=>{const v=val(x);if(v===0)return;const ab=Math.abs(v);const c=(ab===1?'':fs(F(Math.abs(x.n),x.d)))+(names?names[j]:`x<sub>${j+1}</sub>`);s+=first?(v<0?'−':'')+c:(v<0?' − ':' + ')+c;first=false;});return (s||'0')+' = '+fs(b[i]);}).join('<br>')+'</div>';}
  function rand3(){let A;do{A=ri(3,3,-3,4);A[0][0]=F(pick([1,1,2,-1,3]));}while(Math.abs(det3(A))<1||Math.abs(det3(A))>40);return A;}
  G.gaussUnique=()=>{const A=rand3(),x=[...Array(3)].map(()=>F(r(-3,4)));const b=A.map(row=>row.reduce((s,a,k)=>add(s,mul(a,x[k])),F(0)));
    const g=gauss(A.map((row,i)=>row.concat([b[i]])),1);
    return {q:`Gaussovou eliminační metodou vyřešte soustavu`+eqs(A,b),parts:[{fields:[0,1,2].map(i=>({label:`x<sub>${i+1}</sub> =`,check:s=>Math.abs(num(s)-val(x[i]))<1e-9}))}],
      sol:`Rozšířená matice a úpravy na schodovitý tvar:${showSteps(g.steps,1)}Zpětné dosazení odspodu dá x = (${x.map(fs).join(', ')}). Zkouška: dosaď do všech tří rovnic.`};};
  G.gaussType=()=>{const kind=pick(['none','inf','inf','uni']);if(kind==='uni')return G.gaussUnique();
    let A,b,x0;
    for(;;){A=ri(2,3,-3,4);A[0][0]=F(pick([1,1,2,-1]));const d2=val(A[0][0])*val(A[1][1])-val(A[0][1])*val(A[1][0]);if(Math.abs(d2)<1||Math.abs(d2)>12)continue;break;}
    x0=[F(r(-3,3)),F(r(-3,3)),F(r(-2,2))];b=A.map(row=>row.reduce((s,a,k)=>add(s,mul(a,x0[k])),F(0)));
    const al=rnz(-2,2),be=rnz(-2,2);A.push(A[0].map((x,j)=>add(mul(F(al),x),mul(F(be),A[1][j]))));b.push(add(add(mul(F(al),b[0]),mul(F(be),b[1])),F(kind==='none'?rnz(-3,3):0)));
    const g=gauss(A.map((row,i)=>row.concat([b[i]])),1);
    if(kind==='none')return {q:`Gaussovou eliminační metodou vyřešte soustavu. Kolik má řešení? (napiš 0, 1, nebo „nekonečně“)`+eqs(A,b),
      parts:[{fields:[{label:'počet řešení:',wide:true,check:s=>/^\s*(0|žádné|zadne|nemá|nema)/i.test(s)}]}],sol:`${showSteps(g.steps,1)}Poslední řádek říká 0 = ${fs(fromNum(g.W[2][3]))}, což nejde: <b>soustava nemá řešení</b>.`};
    // nekonečně mnoho: x3 = p, x1, x2 lineárně v p
    const Af=A.slice(0,2),bf=b.slice(0,2);const D=sub(mul(Af[0][0],Af[1][1]),mul(Af[0][1],Af[1][0]));
    const sol2=(c0,c1)=>{const x1=div(sub(mul(c0,Af[1][1]),mul(Af[0][1],c1)),D),x2=div(sub(mul(Af[0][0],c1),mul(Af[1][0],c0)),D);return [x1,x2];};
    const s0=sol2(bf[0],bf[1]),s1=sol2(F(-Af[0][2].n,Af[0][2].d),F(-Af[1][2].n,Af[1][2].d));
    const x1=L(s0[0],s1[0]),x2=L(s0[1],s1[1]);
    return {q:`Gaussovou eliminační metodou najděte všechna řešení soustavy. Volte x<sub>3</sub> = p a vyjádřete x<sub>1</sub>, x<sub>2</sub> pomocí p (např. 3 − 2p, nebo (1+3p)/2).`+eqs(A,b),
      parts:[{fields:[{label:'x<sub>1</sub> =',wide:true,check:s=>sameLin(s,lfun(x1),['p'])},{label:'x<sub>2</sub> =',wide:true,check:s=>sameLin(s,lfun(x2),['p'])}]}],
      sol:`${showSteps(g.steps,1)}Vynuloval se celý řádek, zbydou 2 rovnice o 3 neznámých → jeden parametr x<sub>3</sub> = p. Zpětným dosazením: x<sub>2</sub> = ${lstr(x2,['p'])}, x<sub>1</sub> = ${lstr(x1,['p'])}.<br>x = [${lstr(x1,['p'])}, ${lstr(x2,['p'])}, p], p ∈ ℝ.`};};

  /* částečně vyřešené soustavy, zpětné dosazení */
  G.backSub=()=>{
    const cfg=pick([{n:4,piv:[0,1,3]},{n:4,piv:[0,2,3]},{n:5,piv:[0,1,3]},{n:5,piv:[0,2,4]},{n:4,piv:[0,1]},{n:5,piv:[0,1,2]},{n:5,piv:[0,1,3,4]}]);
    const n=cfg.n,piv=cfg.piv,m=piv.length,free=[...Array(n).keys()].filter(j=>!piv.includes(j));if(free.length>2)return G.backSub();
    const names=free.length===1?['p']:['p','q'];
    const A=[];for(let i=0;i<m;i++){const row=[...Array(n)].map((_,j)=>j<piv[i]?F(0):F(r(-3,3)));row[piv[i]]=F(pick([1,1,1,-1,2]));A.push(row);}
    const xp=[...Array(n)].map(()=>F(r(-3,3)));const b=A.map(row=>row.reduce((s,a,k)=>add(s,mul(a,xp[k])),F(0)));
    // řešení: každá proměnná jako lineární výraz v (p,q)
    const X=[];free.forEach((j,k)=>{X[j]=L(F(0),k===0?F(1):F(0),k===1?F(1):F(0));});
    for(let i=m-1;i>=0;i--){let e=L(b[i]);for(let j=piv[i]+1;j<n;j++)e=ladd(e,lsc(X[j],F(-A[i][j].n,A[i][j].d)));X[piv[i]]=lsc(e,div(F(1),A[i][piv[i]]));}
    let shown=A.map(r=>r.slice()),sb_=b.slice(),partial='';
    if(m>=3&&Math.random()<.5){const k=rnz(-2,2);shown[m-1]=shown[m-1].map((x,j)=>add(x,mul(F(k),A[m-2][j])));sb_[m-1]=add(sb_[m-1],mul(F(k),b[m-2]));
      partial=` Soustava je jen částečně upravená: v poslední rovnici nejdřív odstraň x<sub>${piv[m-2]+1}</sub> (přičti ${fs(F(-k))}× předposlední rovnici).`;}
    const fn=free.map((j,k)=>`x<sub>${j+1}</sub> = ${names[k]}`).join(', ');
    return {q:`Najděte všechna řešení soustavy.${partial} Volte ${fn} a ostatní neznámé vyjádřete pomocí ${names.join(', ')}.`+eqs(shown,sb_),
      parts:[{fields:piv.map(j=>({label:`x<sub>${j+1}</sub> =`,wide:true,check:s=>sameLin(s,lfun(X[j]),names)}))}],
      sol:`${n} neznámých, ${m} rovnic se schodem → ${n-m} parametr${n-m>1?'y':''}: ${fn}.<br>`+(partial?`Po úpravě: ${eqs(A,b)}`:'')+
        `Odspodu: ${piv.slice().reverse().map(j=>`x<sub>${j+1}</sub> = ${lstr(X[j],names)}`).join(', ')}.<br>x = [${[...Array(n)].map((_,j)=>lstr(X[j],names)).join(', ')}], ${names.join(', ')} ∈ ℝ.`};};

  /* inverzní matice */
  function niceInv(){for(;;){
      let A;if(Math.random()<.65){const Lm=[[1,0,0],[r(-2,2),1,0],[r(-2,2),r(-2,2),1]],U=[[pick([1,-1]),r(-2,2),r(-2,2)],[0,pick([1,-1]),r(-2,2)],[0,0,pick([1,-1])]];
        A=toF(Lm.map((row,i)=>U[0].map((_,j)=>row.reduce((s,x,k)=>s+x*U[k][j],0))));const P=pick([[0,1,2],[1,0,2],[0,2,1],[2,1,0]]);A=P.map(i=>A[i]);}
      else A=ri(3,3,-2,3);
      const d=det3(A);if(!d||Math.abs(d)>6)continue;const I=inv(A);if(!I)continue;
      if(A.flat().some(x=>Math.abs(val(x))>5)||I.flat().some(x=>Math.abs(val(x))>8||x.d>6))continue;return {A,I,d};}}
  G.inverse=()=>{const {A,I,d}=niceInv();const g=gauss(A.map((row,i)=>row.concat([0,1,2].map(j=>F(i===j?1:0)))),3,true);
    return {q:`Určete inverzní matici A<sup>−1</sup> k matici A = ${M(A)}`,parts:[{label:'A<sup>−1</sup> =',mat:I}],
      sol:`Gaussova-Jordanova metoda: [A | I] ~ [I | A<sup>−1</sup>].${showSteps(g.steps,3)}A<sup>−1</sup> = ${M(I)}${Math.abs(d)!==1?` = <span class="fr"><sup>1</sup><sub>${Math.abs(d)}</sub></span>${d<0?'·(−1)':''}·${M(I.map(row=>row.map(x=>F(Math.round(val(x)*Math.abs(d)*(d<0?-1:1))))))}`:''}<br>Zkouška: A · A<sup>−1</sup> = I.`};};
  G.invSolve=()=>{const {A,I}=niceInv();const x=[...Array(3)].map(()=>[F(r(-3,4))]);const b=mm(A,x);
    return {q:`Užitím inverzní matice řešte soustavu A·x = b`+eqs(A,b.map(r=>r[0]))+`(Nejdřív spočítej A<sup>−1</sup>, pak x = A<sup>−1</sup>·b.)`,
      parts:[{label:'A<sup>−1</sup> =',mat:I},{fields:[0,1,2].map(i=>({label:`x<sub>${i+1}</sub> =`,check:s=>Math.abs(num(s)-val(x[i][0]))<1e-9}))}],
      sol:`A<sup>−1</sup> = ${M(I)}, x = A<sup>−1</sup>·b = ${M(I)}·${M(b)} = ${M(x)}.`};};
  G.elemMatrix=()=>{const i=r(0,2);let j;do{j=r(0,2);}while(j===i);let k;do{k=r(-1,2);}while(k===0);const a=pick([1,1,-1]),c=rnz(-5,5);
    const E=[0,1,2].map(rw=>[0,1,2].map(cl=>F(rw===cl?1:0)));E[i]=[0,1,2].map(cl=>F((cl===i?a:0)+(cl===j?c:0)));
    return {q:`Jakou maticí E musíme zleva vynásobit matici typu 3×3, aby se provedla operace ${a===-1?'−':''}${sb(i)} ${c<0?'−':'+'} ${Math.abs(c)===1?'':Math.abs(c)}${sb(j)} → ${sb(i)}?`,parts:[{label:'E =',mat:E}],
      sol:`Stejnou úpravu proveď na jednotkové matici I: změní se jen ${i+1}. řádek. E = ${M(E)}`};};

  const mix=list=>{const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};return list.map(x=>{const o=sh(x.a.map((_,i)=>i));return {q:x.q,a:o.map(i=>x.a[i]),ok:o.indexOf(x.ok),why:x.why};});};
  window.LA={num,fromNum,val,mix,F,fs,fh,M,mount,G,gauss,showSteps,eqs,inv,mm,sameLin};
})();
