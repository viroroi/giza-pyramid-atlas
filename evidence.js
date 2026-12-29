function ierCards(t){
 const site=atlas[t],rows=site.d,existing=sum(rows,0),cut=sum(rows,2),rate=100*cut/existing
 const q=notchData(t)
 const cards=[
 ['Less than 0.9% of the surviving volume',`The simulated ramps intersect <b>${F(rate,3)}%</b> of ${site.name}’s surviving volume in the 3D model. This amounts to ${F(cut,0)} m³ out of ${F(existing,0)} m³.`,'The denominator excludes the reconstructed envelope.',0],
 ...t==='khufu'?[
 ['Four corner recesses at one level','All four peaks fall between <b>80.85 and 81.35 m</b>. Turn 4 is at 80.23 m. Three peaks lie within 1 m and the southwest peak is 1.12 m higher.','The model was adjusted near the NE recess, so this is not an independent test.',4],
 ['Three successive turns near SE recesses','The southeast peaks at <b>102.25, 110.75 and 117.75 m</b> lie within 0.70 m of turns 6, 7 and 8. Southwest peaks also occur near turns 6 and 7.','The adjacent profiles provide stronger support for some peaks than for others.',-1]
 ]:[
 ['Recesses and a thickness change near 100 m','Turn 6 at <b>99.87 m</b> lies near the SE and NW recesses at 100.25 and 100.45 m. Thickness rises from 0.477 m in course 135 to 0.776 m in course 136, which starts at 100.51 m.','All three observations fall within 0.65 m of the modelled turn.',6],
 ['A shift to thicker masonry near turn 4','Turn 4 is at <b>78.07 m</b>. From course 108 to 113, thickness rises from 0.418 to 1.253 m over 3.56 m of elevation.','The increase spans several courses. Course 112 starts 1.99 m above the turn.',4]
 ]]
 cards.push(['The '+Math.round(q.h)+'-metre notch and the ramp turn',`The <b>${q.edge} recess at ${F(q.h)} m</b> in course ${q.n} lies <b>${F(q.offset)} m above</b> turn ${q.g} at ${F(q.z)} m.`,'Compare the surviving corner with the projected ramp and the corresponding notch on the other pyramid.',q.g])
 return cards
}
function ierFindings(name,rows){
 return `<section class="ierFindings" aria-label="IER model findings for ${name}">${ierCards(tag).map(([title,text,note],j)=>`<article class="${j===3?'notchFeature':''}">${j===3?'<img alt="" src="'+tag+'-notch.png">':''}<small>0${j+1} / ${name}</small><h3>${title}</h3><p>${text}</p><p class="hint">${note}</p><button class="btn primary" onclick="ierOpen(${j})" aria-label="Explore evidence for ${title}">Explore evidence</button></article>`).join('')}</section>`
}
async function ierOpen(num){
 const t=tag,site=atlas[t],rows=site.d,turns=ierTurns[t],media=$('media'),dialog=$('modal')
 const [title,text,note,initial]=ierCards(t)[num]
 $('mt').textContent=site.name+' / '+title
 media.innerHTML='<div class="ev">Loading profiles…</div>'
 dialog.showModal()
 try{await get(t+'Rad')}catch{media.textContent='Cannot load the local radial profiles. Keep the data files beside index.html.';return}
 if(!dialog.open||tag!==t)return
 const edges=['NE','SE','SW','NW'],col=['#006e68','#9d4125','#61428d','#1b6098']
 const zturn=g=>Object.values(g).reduce((a,b)=>a+b)/Object.keys(g).length
 const th=r=>r.h-r.l, signed=x=>(x>0?'+':'')+F(x,3)
 media.innerHTML=`<div class="ev"><p>${text} ${note}</p>
 ${num===3?notchImage(t)+'<p class="hint">The ring marks the radial peak. Teal shows the projected floors of both ramp runs, including hidden portions. Move the slider to zero for the uncut surface. View width 26 m.</p>'+notchPair(false)+'<h3>'+site.name+' · Vertical profile and courses</h3>':''}
 <div class="evtools"><label>Elevation range <select id="evRange">${initial===-1?'<option value="-1">Turns 6–8</option>':''}<option value="0">All turns</option>${turns.map((g,i)=>`<option value="${i+1}">Turn ${i+1} · ${F(zturn(g))} m</option>`).join('')}</select></label>
 ${edges.map((c,i)=>`<label style="color:${col[i]}"><input type="checkbox" ${num!==3||c===notchData(t).edge?"checked":""} value="${i}"> ${c}</label>`).join('')}</div>
 <div id="evPlot"></div><p class="hint">Profiles sample the present-day exterior every 0.10 m before IER cuts. Positive radial setback means inward from the ideal corner. Dots mark local recess candidates between 5 and 125 m. Support counts rays within ±2° that show at least 0.35 m of local excess within ±0.50 m of the peak. Neighbouring rays are not independent.</p>
 <p class="hint">Turn heights average the adjoining inner ramp floor endpoints in the 3D model. The amber band spans ±1 m for visual comparison. Proximity alone cannot establish how the pyramid was built.</p></div>`
 const select=$('evRange');select.value=initial
 function draw(){
  const choice=+select.value,all=choice===0,mid=choice>0?zturn(turns[choice-1]):0
  const lo=all?0:choice<0?98:Math.floor(mid)-5,hi=all?site.H:choice<0?121:Math.min(site.H,Math.ceil(mid)+5)
  const active=Array.from(media.querySelectorAll('input:checked'),el=>+el.value)
  const groups=turns.map((g,i)=>[i+1,g,zturn(g)]).filter(([i,g,z])=>z>=lo&&z<=hi)
  const peaks=site.peaks.filter(p=>active.includes(edges.indexOf(p[0]))&&p[2]>=lo&&p[2]<=hi)
  const courses=rows.map((r,j)=>[r,j]).filter(([r])=>r.h>lo&&r.l<hi)
  const X=z=>74+896*(z-lo)/(hi-lo),seq=Array.from({length:Math.floor(window[t+'Rad'].length/360)},(_,j)=>j).filter(j=>j/10+.05>=lo&&j/10+.05<=hi)
  const series=active.map(i=>[i,seq.map(j=>{const z=j/10+.05;return [z,half(site,z)*Math.SQRT2-R(t,j,45+90*i)]})])
  const vals=series.flatMap(([,s])=>s.map(p=>p[1])).filter(Number.isFinite)
  const min=Math.floor(Math.min(0,...vals)),max=Math.ceil(Math.max(1,...vals)),Y=v=>245-170*(v-min)/(max-min)
  const ceiling=Math.ceil(2*Math.max(...courses.map(([r])=>th(r))))/2
  let svg='<svg viewBox="0 0 1000 500" role="img" aria-label="Radial setback and course thickness plotted against the same elevation scale">'
  const label=(x,y,v,color='#244447',anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}">${v}</text>`
  for(const [i,g,z] of groups)svg+=`<rect x="${X(z-1)}" y="58" width="${X(z+1)-X(z-1)}" height="375" fill="#fbe8bf"/>`+label(X(z),all&&i%2?32:49,'G'+i,'#834e03')
  svg+=label(8,21,'Corner setback (m)','#123b39','start')+label(8,287,'Course thickness (m)','#123b39','start')
  for(let i=0;i<5;i++){
   for(const [y,v] of [[245-i*42.5,min+i*(max-min)/4],[433-i*32,ceiling*i/4]])svg+=label(64,y+5,F(v,2),'#476364','end')+`<path d="M74 ${y}H970" stroke="#cddbd7"/>`
  }
  for(const [i,s] of series)svg+=`<path fill="none" stroke="${col[i]}" stroke-width="2" d="${s.map(([z,v],j)=>Number.isFinite(v)?(j&&Number.isFinite(s[j-1][1])?'L':'M')+X(z).toFixed(2)+' '+Y(v).toFixed(2):'').join(' ')}"/>`
  for(const [c,n,h,r] of peaks)svg+=`<circle cx="${X(h)}" cy="${Y(r)}" r="5" stroke="white" fill="${col[edges.indexOf(c)]}"><title>${c} · ${F(h)} m · course ${n}</title></circle>`
  for(const [r,j] of courses){
   const x=X(Math.max(lo,r.l)),w=X(Math.min(hi,r.h))-x,h=128*th(r)/ceiling
   svg+=`<rect x="${x}" width="${Math.max(.3,w-.5)}" y="${433-h}" height="${h}" fill="${r.V[0]?'#497477':'#a2adac'}"><title>Course ${j+1} · ${F(th(r),3)} m</title></rect>`
   if(w>32)svg+=label(x+w/2,427,j+1,'white')
  }
  for(const [i,g,z] of groups)svg+=`<path d="M${X(z)} 54V250 M${X(z)} 300V433" stroke="#975305" stroke-width="2" stroke-dasharray="6 3"/>`
  for(let j=0;j<=8;j++)svg+=label(74+112*j,458,F(lo+j*(hi-lo)/8,1))
  svg+=label(520,487,'Elevation above base (m)')+'</svg>'
  const volume=absolute=>{
   const points=courses.map(([r,j])=>{
    const [x,y,u,v]=r.V
    return [X(Math.max(lo,r.l)),X(Math.min(hi,r.h)),j+1,x>0?(absolute?u:100*u/x):null,x+y>0?(absolute?u+v:100*(u+v)/(x+y)):null]
   })
   const peak=Math.max(1,...points.flatMap(p=>p.slice(3))),step=10**Math.floor(Math.log10(peak/4)),top=absolute?4*step*Math.ceil(peak/(4*step)):20
   const Y=v=>219-170*Math.min(v,top)/top,unit=absolute?' m³':'%',colors=['#aa3b21','#00666b']
   let chart='<svg viewBox="0 0 1000 280" role="img" aria-label="Existing and expected course volume affected by the IER">'
   for(const [i,g,z] of groups)chart+=`<rect x="${X(z-1)}" y="49" width="${X(z+1)-X(z-1)}" height="170" fill="#fbe8bf"/><path d="M${X(z)} 49V219" stroke="#975305" stroke-dasharray="5 4"/>`+label(X(z),all&&i%2?16:33,'G'+i,'#834e03')
   for(let i=0;i<=4;i++)chart+=label(65,Y(top*i/4)+5,F(top*i/4,absolute&&step<1?1:0)+(absolute?'':'%'),'#476364','end')+`<path d="M74 ${Y(top*i/4)}H970" stroke="#cddbd7"/>`
   for(let k of [1,0]){
    let path='',join=false
    for(let p of points){
     const v=p[3+k]
     if(v===null){join=false;continue}
     path+=(join?'L':'M')+p[0]+' '+Y(v)+'H'+p[1]
     join=true
    }
    chart+=`<path stroke="${colors[k]}" stroke-width="2.6" fill="none" stroke-dasharray="${k?'7 3':'none'}" d="${path}"/>`
   }
   if(!absolute)for(const [a,b,n,u,v] of points){
    for(const [k,value] of [u,v].entries())if(value>20){
     const x=(a+b)/2,y=47+9*k
     chart+=`<path d="M${x} ${y-6}l-3.5 6h7z" fill="${colors[k]}"/>`
    }
   }
   const fmt=v=>v==null?'—':F(v,absolute?2:3)+unit
   for(const [a,b,n,u,v] of points)chart+=`<rect x="${a}" width="${b-a}" y="49" height="170" fill="transparent"><title>Course ${n} · Existing ${fmt(u)} · Expected ${fmt(v)}</title></rect>`
   for(let j=0;j<=8;j++)chart+=label(74+112*j,242,F(lo+j*(hi-lo)/8,1))
   return chart+label(520,270,'Elevation above base (m)')+'</svg>'+(!absolute&&peak>20?'<p class="hint">▲ Values above 20% are shown at the chart limit. Hover over a course or see Course measurements for the actual percentages.</p>':'')
  }
  const volPanel=`<section><h3>Volume affected by the IER per course</h3>
   <div class="row"><strong style="color:#aa3b21">━━ Existing</strong><strong style="color:#00666b">┄┄ Expected (full)</strong>
   <select id="evUnits" aria-label="Volume chart units"><option value="pct">Share of course (%)</option><option value="m3">Volume (m³)</option></select></div>
   <div class="evscroll" id="evVolume"></div>
   <p class="hint">Existing compares the cut in surviving masonry with its original volume. Expected includes the reconstructed envelope in both the cut and the full course volume. Each step represents one course across all corners. Gaps indicate missing reference volume. Hover for values.</p></section>`
  const near=peaks.map(([c,n,h,r,e,pc,l,s])=>{
    const candidates=turns.map((g,i)=>[i+1,g[c]]).filter(x=>x[1]!=null).sort((a,b)=>Math.abs(a[1]-h)-Math.abs(b[1]-h))
    const [gi,z]=candidates[0]
    return [c,n,F(h),F(e,3),s+'/5','G'+gi,F(z),signed(h-z)]
  })
  const mode=$('evUnits')?.value||'pct'
  $('evPlot').innerHTML=`${num===0?volPanel:''}<div class="evscroll">${svg}</div><p class="hint">G = modelled turn. Bars show individual courses. Grey marks a reconstructed cap. Select a turn to zoom in.</p>
  ${num===0?'':volPanel}
  <h3>Modelled turns</h3>${table('Turn|Mean elevation (m)|Active corners',groups.map(([i,g,z])=>['G'+i,F(z,3),edges.filter(c=>c in g).join(', ')]))}
  <h3>Recesses in view</h3>${near.length?table('Edge|Course|Peak (m)|Local excess (m)|Support|Nearest turn on edge|Turn (m)|Peak − turn (m)',near):'<p>No matching peaks in this view.</p>'}
  <h3>Course measurements</h3>${table('Course|Base (m)|Top (m)|Thickness (m)|Change (m)|Existing cut (%)|Full cut (%)',courses.map(([r,j])=>{const [x,y,u,v]=r.V;return [j+1,F(r.l,3),F(r.h,3),F(th(r),3),j&&x?signed(th(r)-th(rows[j-1])):'—',x?F(100*u/x,3):'—',F(100*(u+v)/(x+y),3)]}))}`
  const units=$('evUnits')
  units.value=mode
  units.onchange=()=>$('evVolume').innerHTML=volume(units.value==='m3')
  units.onchange()
 }
 media.querySelector('.evtools').onchange=draw;draw();media.scrollTop=0;media.scrollLeft=0
}


function notchData(t){
 const [edge,g,h]=t==='khufu'?['NE',4,80.85]:['NW',6,100.45]
 const peak=atlas[t].peaks.find(p=>p[0]===edge&&p[2]===h)
 const z=ierTurns[t][g-1][edge]
 return {t,edge,g,h,z,offset:h-z,n:peak[1],excess:peak[4],support:peak[7],name:atlas[t].name}
}
function notchImage(t){
 const {name,edge,h}=notchData(t)
 return `<figure class="notchPic"><svg viewBox="0 0 1200 720" role="img" aria-label="${name} ${edge} corner centred on the radial peak at ${F(h)} m"><image href="${t}-notch.png" width="1200" height="720"/><g opacity=".48" fill="#008b84" stroke="#003f42" stroke-width="4">${window[t+'Overlay'].map(poly=>'<polygon points="'+poly.join(' ')+'"/>').join('')}</g><circle cx="600" cy="360" r="13" fill="none" stroke="#fff" stroke-width="7"/><circle cx="600" cy="360" r="13" fill="none" stroke="#a83319" stroke-width="4"/></svg>
 <figcaption><b>${name} · ${edge} · ${F(h)} m</b><label>IER opacity <input type="range" min="0" max="100" value="48" oninput="this.closest('figure').querySelector('g').setAttribute('opacity',this.value/100)"></label></figcaption></figure>`
}
function notchPair(pictures=true){
 const pair=['khufu','khafre'].map(notchData)
 return `<div class="notchPair"><div class="eyebrow">IER hypothesis · Selected corners</div><h2>Two pyramids, two notches, a similar vertical offset</h2>
 <p>Both recess peaks lie about 0.6 m above a modelled turn. Their depths differ considerably. The local excess at Khufu is about five times that at Khafre.</p>
 ${pictures?'<div class="notchPhotos">'+pair.map(p=>notchImage(p.t)).join('')+'</div><p class="hint">Each view spans 26 m. The ring marks the sampled peak. Teal shows the projected ramp floors, including hidden portions. Set opacity to zero to inspect the surviving surface.</p>':''}
 ${table('Corner|Course|Recess peak|Turn|Turn height|Peak − turn|Local excess|Support',pair.map(p=>[p.name+' '+p.edge,p.n,F(p.h)+' m','G'+p.g,F(p.z,3)+' m','+'+F(p.offset,2)+' m',F(p.excess,3)+' m',p.support+'/5']))}
 <p class="hint">Local excess measures how far the surface recedes relative to its surroundings. Support counts neighbouring profiles including the central ray. The offset difference (about 4 cm) is smaller than the 10 cm sampling interval. The Khufu ramp was adjusted near this notch. These selected examples cannot independently establish a shared building method.</p></div>`
}

