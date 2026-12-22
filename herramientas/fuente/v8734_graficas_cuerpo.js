  /* ===================== v8.7.26 · Gráficas del cuerpo ===================== */
  // Solo app de Jaider. Va al final, justo antes de `initV7();` (después de v8733). Reemplaza `bodyChartHtml` (Cuerpo → Peso y medidas): peso de cada día en
  // puntos y la tendencia (promedio de 7 días) en línea, fechas a escala real, periodo (1M/3M/6M/Todo), tocar para ver un día, ritmo por semana y una
  // tarjeta por medida. El mapa de músculos (silueta) se redibujó dentro de v8678 (`V78_SHAPES`). Sin claves de datos nuevas.
  if(typeof V8661_ON!=='undefined'&&V8661_ON){
    const M=[['kg','Peso','kg'],['waist','Cintura','cm'],['chest','Pecho','cm'],['arm','Brazo','cm'],['thigh','Muslo','cm']],P=[[30,'1 M'],[90,'3 M'],[180,'6 M'],[0,'Todo']];
    let per=90,cur=null;const D=864e5,n1=v=>Number(v).toLocaleString('es-CO',{minimumFractionDigits:1,maximumFractionDigits:1}),sg=v=>(v>0?'+':v<0?'−':'')+n1(Math.abs(v)),t0=d=>parseD(d).getTime();
    const serie=k=>{const m={};for(const x of k==='kg'?data.bodyWeights||[]:data.bodyMeasurements||[])if(x?.date&&Number(x[k])>0)m[x.date]=Number(x[k]);return Object.keys(m).sort().map(d=>({d,t:t0(d),y:m[d]}))};
    const media=S=>S.map(p=>{const w=S.filter(q=>q.t<=p.t&&q.t>p.t-7*D);return {...p,a:w.reduce((n,q)=>n+q.y,0)/w.length}});
    function ritmo(S){const e=S.at(-1)?.t,L=S.filter(p=>p.t>e-28*D);if(L.length<4||e-L[0].t<10*D)return null;const mx=L.reduce((n,p)=>n+p.t,0)/L.length,my=L.reduce((n,p)=>n+p.y,0)/L.length;return L.reduce((n,p)=>n+(p.t-mx)*(p.y-my),0)/L.reduce((n,p)=>n+(p.t-mx)**2,0)*7*D}
    function spark(S){if(S.length<2)return '<svg viewBox="0 0 60 20"></svg>';const L=S.slice(-20),a=L[0].t,b=L.at(-1).t||1,lo=Math.min(...L.map(p=>p.a??p.y)),hi=Math.max(...L.map(p=>p.a??p.y));return `<svg viewBox="0 0 60 20" aria-hidden="true"><polyline points="${L.map(p=>`${(2+(p.t-a)/(b-a||1)*56).toFixed(1)},${(17-((p.a??p.y)-lo)/(hi-lo||1)*14).toFixed(1)}`).join(' ')}"/></svg>`}
    function chart(S,kg,u){
      const w=340,h=212,L=36,R=12,T=22,B=26,a=S[0].t,b=Math.max(S.at(-1).t,a+D),V=S.flatMap(p=>kg?[p.y,p.a]:[p.y]);let lo=Math.min(...V),hi=Math.max(...V);
      const st=[.2,.5,1,2,5,10,20].find(s=>(hi-lo||.6)/s<=4)||50;lo=Math.floor(lo/st-.15)*st;hi=Math.ceil(hi/st+.15)*st;
      const X=t=>L+(t-a)/(b-a)*(w-L-R),Y=v=>T+(hi-v)/(hi-lo)*(h-T-B),val=p=>kg?p.a:p.y,pt=S.map(p=>`${X(p.t).toFixed(1)} ${Y(val(p)).toFixed(1)}`);
      let g='';for(let v=lo;v<=hi+1e-6;v+=st)g+=`<line class="gl" x1="${L}" x2="${w-R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${L-6}" y="${Y(v)+4}" text-anchor="end">${st<1?n1(v):Math.round(v)}</text>`;
      const nx=Math.min(4,Math.round((b-a)/D)+1),fx=Array.from({length:nx},(_,i)=>a+(b-a)*i/(nx-1||1)).map((t,i)=>{const d=new Date(t+D/3);return `<text class="ax" x="${X(t)}" y="${h-7}" text-anchor="${i===0?'start':i===nx-1?'end':'middle'}">${d.toLocaleDateString('es-CO',{day:'numeric',month:'short'}).replace('.','').replace(' de ',' ')}</text>`}).join('');
      const e=S.at(-1);cur={S,kg,u,X,Y,val,w,L,R,T,h,B};
      return `<div class="v34-g"><svg viewBox="0 0 ${w} ${h}" class="v34-s" role="img" aria-label="${kg?'Peso':'Medida'} de ${dateLabel(S[0].d)} a ${dateLabel(e.d)}: de ${n1(val(S[0]))} a ${n1(val(e))} ${u}"><defs><linearGradient id="v34a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--hyp-chart,var(--green))" stop-opacity=".32"/><stop offset="1" stop-color="var(--hyp-chart,var(--green))" stop-opacity="0"/></linearGradient></defs>
        ${g}${fx}<path d="M${pt.join('L')}L${X(e.t)} ${h-B}L${X(a)} ${h-B}Z" fill="url(#v34a)"/>${kg?S.map(p=>`<circle class="d" cx="${X(p.t).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="2.6"/>`).join(''):''}<path class="ln" d="M${pt.join('L')}"/>${kg?'':S.map(p=>`<circle class="p" cx="${X(p.t)}" cy="${Y(p.y)}" r="4"/>`).join('')}<circle class="p" cx="${X(e.t)}" cy="${Y(val(e))}" r="5"/><g class="cur" style="display:none"><line y1="${T}" y2="${h-B}"/><circle r="5.500"/></g></svg><div class="v34-t" hidden></div></div>`;
    }
    bodyChartHtml=function(){
      const all=M.map(([k,l,u])=>{const S=serie(k);return {k,l,u,S:k==='kg'?media(S):S}}),o=all.find(x=>x.k===bodyMetric)||all[0],kg=o.k==='kg',fin=o.S.at(-1);
      let S=per&&fin?o.S.filter(p=>p.t>fin.t-per*D):o.S;const corto=S.length<2&&o.S.length>1;if(corto)S=o.S;cur=null;
      const cards=all.map(x=>{const e=x.S.at(-1),i=x.S[0],v=e?(e.a??e.y):0,d=x.S.length>1?v-(i.a??i.y):null;return `<button type="button" class="v34-c ${x===o?'on':''}" data-body="${x.k}"><span>${x.l}</span><b>${e?n1(v):'—'}<small> ${x.u}</small></b>${spark(x.S)}<small>${d==null?(e?'1 registro':'sin datos'):sg(d)+' '+x.u}</small></button>`}).join('');
      let c;
      if(S.length>1){
        const v=p=>kg?p.a:p.y,ch=v(S.at(-1))-v(S[0]),r=kg?ritmo(o.S):null,ys=S.map(p=>p.y);
        c=`<div class="v34-h"><div><b>${n1(v(fin))} <small>${o.u}</small></b><span>${kg?'promedio de 7 días':'última medida'} · ${shortDate(fin.d)}</span></div><div><b>${sg(ch)} <small>${o.u}</small></b><span>desde ${shortDate(S[0].d)}</span></div></div>
          <div class="v34-p" role="group" aria-label="Periodo">${P.map(([d,l])=>`<button type="button" class="${per===d?'on':''}" data-v34p="${d}">${l}</button>`).join('')}</div>${chart(S,kg,o.u)}
          ${kg?'<div class="v34-l"><span><i class="l"></i>Tendencia (7 días)</span><span><i></i>Peso de cada día</span></div>':''}
          <div class="v34-k">${kg?`<div><b>${r==null?'—':sg(Math.round(r*10)/10)}</b><span>kg/semana</span></div>`:''}<div><b>${n1(Math.min(...ys))}</b><span>mínimo</span></div><div><b>${n1(Math.max(...ys))}</b><span>máximo</span></div></div>
          ${corto?'<p class="small">En ese periodo hay menos de dos registros, así que muestro todo.</p>':''}`;
      }else c=`<p class="small" style="margin:14px 0 2px">${S.length?`Llevas un registro (${n1(S[0].y)} ${o.u}). Con otro más sale la gráfica.`:'Aún no hay registros. Anótalos más abajo.'}</p>`;
      return `<div class="card v34"><div class="v34-cs">${cards}</div>${c}</div>`;
    };
    const redraw=()=>{const h=$('#bodyChart');if(h){const x=h.querySelector('.v34-cs')?.scrollLeft||0;h.innerHTML=bodyChartHtml();const s=h.querySelector('.v34-cs');if(s)s.scrollLeft=x}};
    document.addEventListener('click',e=>{const b=e.target.closest?.('[data-v34p]');if(b){per=Number(b.dataset.v34p);redraw();return}const m=e.target.closest?.('#bodyChart [data-body]');if(m){e.stopPropagation();bodyMetric=m.dataset.body;redraw()}},true);
    function mira(e){
      const s=e.target.closest?.('.v34-s');if(!s||!cur)return;const r=s.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*cur.w,p=cur.S.reduce((b,q)=>Math.abs(cur.X(q.t)-x)<Math.abs(cur.X(b.t)-x)?q:b),g=s.querySelector('.cur'),t=s.parentNode.querySelector('.v34-t'),px=cur.X(p.t),py=cur.Y(cur.val(p));
      g.style.display='';g.querySelector('line').setAttribute('transform',`translate(${px})`);g.querySelector('circle').setAttribute('cx',px);g.querySelector('circle').setAttribute('cy',py);
      t.hidden=false;t.innerHTML=`<b>${n1(p.y)} ${cur.u}</b>${cur.kg?`<span>tendencia ${n1(p.a)}</span>`:''}<span>${esc(dateLabel(p.d).replace(/ de \d{4}$/,''))}</span>`;const q=px/cur.w;t.style.left=q*100+'%';t.style.transform=`translateX(${q<.25?'-10%':q>.75?'-90%':'-50%'})`;
    }
    document.addEventListener('pointerdown',mira);document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)mira(e)});
    document.head.insertAdjacentHTML('beforeend',`<style id="v8734css">
      .v34-cs{display:flex;gap:8px;overflow-x:auto;margin:0 -4px 14px;padding:2px 4px;scrollbar-width:none}.v34-cs::-webkit-scrollbar{display:none}
      .v34-c{flex:1 0 86px;margin:0;padding:9px 10px;text-align:left;border:1px solid var(--line);border-radius:15px;background:var(--panel2);color:var(--text)}.v34-c.on{border-color:var(--green);background:color-mix(in srgb,var(--green) 14%,var(--panel2))}
      .v34-c span{display:block;font-size:12.5px;color:var(--muted)}.v34-c b{font-size:17px}.v34-c small{font-size:12px;color:var(--muted);font-weight:400}.v34-c svg{display:block;width:100%;height:20px;margin:3px 0}.v34-c polyline{fill:none;stroke:var(--hyp-chart,var(--green));stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}
      .v34-h{display:flex;justify-content:space-between;gap:12px}.v34-h div:last-child{text-align:right}.v34-h b{font-size:26px;line-height:1.1}.v34-h small{font-size:14px;font-weight:600;color:var(--muted)}.v34-h span,.v34-k span{display:block;font-size:12.5px;color:var(--muted)}
      .v34-p{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:12px 0 4px;padding:4px;border-radius:13px;background:var(--panel2)}.v34-p button{margin:0;min-height:36px;padding:0;border:0;border-radius:10px;background:transparent;color:var(--muted);font-size:13.5px;font-weight:700}.v34-p .on{background:var(--panel);color:var(--text);box-shadow:0 1px 5px #0004}
      .v34-g{position:relative}.v34-s{display:block;width:100%;height:auto;overflow:visible;touch-action:pan-y;user-select:none;-webkit-user-select:none}.v34-s .gl{stroke:var(--line);stroke-width:1}.v34-s .ax{fill:var(--muted);font-size:11.5px}
      .v34-s .ln{fill:none;stroke:var(--hyp-chart,var(--green));stroke-width:2.4;stroke-linejoin:round;stroke-linecap:round}.v34-s .d{fill:var(--muted);opacity:.65}.v34-s .p,.v34-s .cur circle{fill:var(--hyp-chart,var(--green));stroke:var(--panel);stroke-width:2}.v34-s .cur line{stroke:var(--text);stroke-opacity:.5;stroke-dasharray:3 3}
      .v34-t{position:absolute;top:-6px;pointer-events:none;background:var(--text);color:var(--bg);border-radius:11px;padding:6px 10px;font-size:12.5px;line-height:1.3;white-space:nowrap;box-shadow:0 6px 18px #0006}.v34-t b{display:block;font-size:14px}.v34-t span+span:before{content:' · '}
      .v34-l{display:flex;gap:16px;font-size:12.5px;color:var(--muted);margin:4px 0 0}.v34-l i{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--muted);margin-right:6px;vertical-align:middle}.v34-l .l{width:16px;height:3px;border-radius:2px;background:var(--hyp-chart,var(--green))}
      .v34-k{display:flex;gap:8px;margin-top:12px}.v34-k div{flex:1;padding:9px 10px;border-radius:13px;background:var(--panel2)}.v34-k b{font-size:17px}
    </style>`);
  }
  /* ---------- Vidrio en las barras de abajo y botones de la app ---------- */
  document.head.insertAdjacentHTML('beforeend',`<style id="v8734glass">.nav{background:color-mix(in srgb,var(--bg) 80%,transparent)!important;backdrop-filter:blur(20px) saturate(1.5)!important;-webkit-backdrop-filter:blur(20px) saturate(1.5)!important;border-top-color:color-mix(in srgb,var(--text) 12%,transparent)!important}</style>`);
