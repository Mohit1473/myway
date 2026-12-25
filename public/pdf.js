// Builds a designed A4 trip guide in the visitor's browser with jsPDF (MIT). Nothing is sent anywhere.
// Fonts come from pdf-fonts.js and photos from img/, both loaded only when someone asks for the PDF.
const JSPDF_URL='https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js';
const addScript=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error(src+' did not load'));document.head.append(s)});
const loadPdf=async()=>{if(!window.jspdf)await addScript(JSPDF_URL);if(typeof PDF_FONTS==='undefined')await addScript('pdf-fonts.js')};
// crop a photo to the shape needed and darken it where text will sit
const photo=(src,ratio,focus,from)=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{const w=1280,h=Math.round(w/ratio),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),k=Math.max(w/i.naturalWidth,h/i.naturalHeight),W=i.naturalWidth*k,H=i.naturalHeight*k;x.drawImage(i,(w-W)*focus/100,(h-H)/2,W,H);
let g=x.createLinearGradient(0,h*from,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.82)');x.fillStyle=g;x.fillRect(0,0,w,h);g=x.createLinearGradient(0,0,0,h*.28);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,h);ok(c.toDataURL('image/jpeg',.82))};i.onerror=()=>no(new Error(src));i.src=src});
const ACCENT={syd:[11,104,132],blue:[61,90,152],snow:[53,97,142],reef:[0,116,123],kaka:[84,104,44],red:[178,66,24],ning:[0,112,130],marg:[122,46,77],kang:[146,84,14],road:[28,104,114],melb:[200,0,82],tas:[42,100,74]};
async function makeTripPdf(trip){
await loadPdf();
const doc=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true}),W=210,H=297,L=16,R=194,BOTTOM=280,PINK=[200,0,82],INK=[28,24,26],GREY=[96,90,93],LINE=[222,216,214],SAND=[247,241,235],WHITE=[255,255,255];
for(const[k,v]of Object.entries(PDF_FONTS)){const[f,s]=k.split('-');doc.addFileToVFS(k+'.ttf',v);doc.addFont(k+'.ttf',f,s)}
let y=0;
const clean=s=>String(s).replace(/ā/g,'a');
const font=(face,style,size,color=INK)=>{doc.setFont(face,style);doc.setFontSize(size);doc.setTextColor(...color)};
const text=(s,x,at,o)=>doc.text(clean(s),x,at,o),right=(s,x,at)=>text(s,x,at,{align:'right'}),wrap=(s,w)=>doc.splitTextToSize(clean(s),w),fill=c=>doc.setFillColor(...c);
const rule=(at,x=L,x2=R,c=LINE)=>{doc.setDrawColor(...c);doc.setLineWidth(.2);doc.line(x,at,x2,at)};
const poly=(pts,mode='F')=>doc.lines(pts.slice(1).map((q,i)=>[q[0]-pts[i][0],q[1]-pts[i][1]]),pts[0][0],pts[0][1],[1,1],mode,true);
const star=(x,at,r,c)=>{fill(c);poly(Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;return[x+Math.cos(a)*q,at+Math.sin(a)*q]}))};
const logo=(x,at,s,c=PINK)=>{fill(c);poly([[x+s,at-s],[x+2*s,at],[x+s,at+s],[x,at]]);fill(WHITE);poly([[x+s,at-s*.55],[x+s*1.150,at+s*.55],[x+s*.85,at+s*.55]])};
const link=(s,x,at,url)=>{if(url)doc.link(x,at-3.6,doc.getTextWidth(clean(s)),4.6,{url})};
const tryPhoto=async(...a)=>{try{return await photo(...a)}catch(e){console.warn(e);return null}};

// ---- cover ----
const one=trip.stages.length===1,first=trip.stages[0],ph=150,cover=await tryPhoto(first.img,W/ph,first.focus,.3);
fill(ACCENT[first.id]);doc.rect(0,0,W,ph,'F');if(cover)doc.addImage(cover,'JPEG',0,0,W,ph);
logo(L,17,4.2);font('Mont','bold',17,WHITE);text('MyWay',L+11.500,19.200);
font('Lora','bold',24,WHITE);text(trip.title[0],L,112);
let big=62;font('Lora','bold',big,WHITE);while(doc.getTextWidth(trip.title[1])>R-L){big-=2;doc.setFontSize(big)}text(trip.title[1],L-.5,136);
// boarding pass
const py=158,pb=44,cut=142;fill(SAND);doc.roundedRect(L,py,R-L,pb,3,3,'F');fill(PINK);doc.roundedRect(cut,py,R-cut,pb,3,3,'F');doc.rect(cut,py,5,pb,'F');
fill(WHITE);doc.circle(cut,py,3,'F');doc.circle(cut,py+pb,3,'F');doc.setDrawColor(...WHITE);doc.setLineWidth(.5);doc.setLineDashPattern([1.400,1.400],0);doc.line(cut,py+5,cut,py+pb-5);doc.setLineDashPattern([],0);
trip.pass.forEach((v,i)=>{const x=L+8+i%3*40,at=py+13+Math.floor(i/3)*18;font('Rob','normal',9,GREY);text(v[0],x,at);font('Mont','bold',12.500);text(v[1],x,at+6)});
font('Rob','normal',9.500,WHITE);text('Whole trip, per person',cut+8,py+14);font('Mont','bold',25,WHITE);text(trip.total,cut+8,py+26);font('Rob','normal',9.500,WHITE);text('travel home included',cut+8,py+33);
// map and contents
const top=212,k=.082,mx=L-2,P=([a,b])=>[mx+a*k,top+b*k];fill([236,228,221]);doc.setDrawColor(...WHITE);doc.setLineWidth(.1);for(const ring of trip.map.land)poly(ring.map(P));
doc.setDrawColor(...PINK);doc.setLineWidth(.5);doc.setLineDashPattern([1.200,1.200],0);trip.map.route.map(P).forEach((q,i,a)=>i&&doc.line(...a[i-1],...q));doc.setLineDashPattern([],0);
trip.map.pins.forEach((p,i)=>{const q=P(p);fill(WHITE);doc.circle(...q,3,'F');fill(PINK);doc.circle(...q,2.500,'F');font('Mont','bold',7.500,WHITE);text(String(i+1),q[0],q[1]+.95,{align:'center'})});
const cx=92;font('Lora','bold',16);text(one?'Must-see on this trip':'Your stops',cx,top+4);y=top+9;
if(one){const list=first.must.slice(0,9);for(const m of list){y+=6.300;star(cx+1.700,y-1.200,1.900,PINK);font('Rob','bold',10.500);text(m,cx+7,y)}}
else trip.stages.forEach((s,i)=>{y+=8;fill(ACCENT[s.id]);doc.circle(cx+2.500,y-1.300,2.800,'F');font('Mont','bold',8,WHITE);text(String(i+1),cx+2.500,y-.3,{align:'center'});font('Rob','bold',11);text(s.name,cx+8,y);font('Rob','normal',9.500,GREY);text(s.when,cx+45,y);font('Mont','bold',10.500);right(s.total,R,y);rule(y+2.700,cx)});
font('Rob','normal',8.500,GREY);doc.text(wrap('Main ticket prices were checked in December 2026. Hotel, food and travel prices are estimates, in Australian dollars. Confirm before you book. Check opening hours, road conditions and weather warnings, and book ahead. In an emergency in Australia, call 000.',R-L),L,285);

// ---- one section per stop ----
for(const[i,s]of trip.stages.entries()){const A=ACCENT[s.id],soft=A.map(v=>Math.round(v+(255-v)*.9)),bh=70;
const newPage=()=>{doc.addPage();fill(A);doc.rect(0,0,W,4,'F');font('Mont','bold',9,A);text(s.name,L,13);y=24},room=n=>{if(y+n>BOTTOM)newPage()};
doc.addPage();fill(A);doc.rect(0,0,W,bh,'F');const im=await tryPhoto(s.img,W/bh,s.focus,.25);if(im)doc.addImage(im,'JPEG',0,0,W,bh);
font('Mont','bold',10,WHITE);text(one?s.when:`Stop ${i+1} of ${trip.stages.length}, ${s.when}`,L,46);font('Lora','bold',36,WHITE);text(s.name,L-.3,61);font('Mont','bold',21,WHITE);right(s.total,R,57);font('Rob','normal',9,WHITE);right('about, per person',R,62.500);
y=80;font('Rob','normal',10.500,INK);const why=wrap(s.why,R-L);doc.text(why,L,y);y+=why.length*4.800+3;
// cost bar
const sum=s.split.reduce((a,v)=>a+v.n,0)||1,tone=[1,.72,.48,.28].map(t=>A.map(v=>Math.round(255-(255-v)*t)));let x=L;s.split.forEach((v,j)=>{const w=(R-L)*v.n/sum;fill(tone[j]);doc.rect(x,y,w,4,'F');x+=w});y+=9.500;
s.split.forEach((v,j)=>{const q=L+j*45;fill(tone[j]);doc.circle(q+1.500,y-1.200,1.500,'F');font('Rob','normal',9.500,GREY);text(v.name,q+5,y);const w=doc.getTextWidth(v.name);font('Mont','bold',9.500);text(v.text,q+7+w,y)});y+=9;
// days
for(const d of s.days){const rows=d.rows.map(r=>{font('Rob',r.top?'bold':'normal',10.500);const lines=wrap(r.name,96),w=doc.getTextWidth(lines.at(-1));font('Rob','normal',9);const same=lines.length===1&&w+3+doc.getTextWidth(clean(r.note))<112;return{...r,lines,w,same,h:(lines.length-1)*4.500+(r.note&&!same?4.200:0)+6.200}}),h=Math.max(25,rows.reduce((a,r)=>a+r.h,0)+3);room(h);
fill(A);doc.roundedRect(L,y,17,20,2,2,'F');font('Mont','normal',8,WHITE);text(d.wd,L+8.500,y+5,{align:'center'});font('Mont','bold',17,WHITE);text(String(d.dd),L+8.500,y+12.300,{align:'center'});font('Mont','normal',8,WHITE);text(d.mo,L+8.500,y+17,{align:'center'});
let at=y+4;const lx=L+24,end=y+4+rows.slice(0,-1).reduce((a,r)=>a+r.h,0);doc.setDrawColor(...tone[2]);doc.setLineWidth(.5);doc.line(lx,at-1,lx,end-1);
for(const r of rows){if(r.top){fill(WHITE);doc.circle(lx,at-1.200,2.700,'F');star(lx,at-1.200,2.500,A)}else{fill(r.night?A:WHITE);doc.setDrawColor(...A);doc.setLineWidth(.5);doc.circle(lx,at-1.200,1.300,'FD')}
font('Mont','bold',8.500,r.night?GREY:A);text(r.night?'Stay':r.time,lx+5,at);font('Rob',r.top?'bold':'normal',10.500);r.lines.forEach((t,j)=>{doc.text(t,lx+24,at+j*4.500);link(t,lx+24,at+j*4.500,r.url)});const last=at+(r.lines.length-1)*4.500;
if(r.note){font('Rob','normal',9,GREY);text(r.note,r.same?lx+27+r.w:lx+24,r.same?last:last+4.200)}font('Mont','bold',9);right(r.price,R,at);at+=r.h}
y+=h+2.500;if(d!==s.days.at(-1)&&y+2<BOTTOM)rule(y-2.500,L+24)}
font('Rob','normal',8.500,GREY);star(L+1.500,y-.200,1.700,A);text('marks a must-see place',L+5,y+.800);y+=9;
// hotels
const rowsOf=n=>s.hotels.filter(v=>v.stars===n),most=Math.max(...[3,4,5].map(n=>rowsOf(n).length)),hh=15+most*15;room(hh+14);
font('Lora','bold',17);text('Hotels by star rating',L,y+2);font('Rob','normal',9,GREY);right('Rough price a night, room for two',R,y+2);y+=7;
[3,4,5].forEach((n,j)=>{const w=56.600,q=L+j*(w+4.100);fill(soft);doc.roundedRect(q,y,w,hh-5,2.500,2.500,'F');for(let m=0;m<n;m++)star(q+6.500+m*5,y+6.500,2.100,A);let at=y+15.500;const l=rowsOf(n);if(!l.length){font('Rob','normal',9.500,GREY);doc.text(wrap(`No ${n}-star hotel found here.`,w-10),q+4.500,at)}
for(const v of l){if(v.mine){doc.setDrawColor(...A);doc.setLineWidth(.6);fill(WHITE);doc.roundedRect(q+1.500,at-5,w-3,12.300,1.500,1.500,'FD');font('Mont','bold',7.500,A);text('Your choice',q+w-4.500,y+7.300,{align:'right'})}font('Rob','bold',10);let nm=clean(v.name);if(doc.getTextWidth(nm)>w-9){let f=10;while(f>7.500&&doc.getTextWidth(nm)>w-9){f-=.25;doc.setFontSize(f)}}text(nm,q+4.500,at);link(nm,q+4.500,at,v.url);font('Rob','normal',9,GREY);text(v.area,q+4.500,at+4.600);font('Mont','bold',10.500,A);right(v.price,q+w-4.500,at+4.800);at+=14}});y+=hh;if(s.slept){font('Rob','normal',9,GREY);const sl=wrap(s.slept,R-L);doc.text(sl,L,y);y+=sl.length*4.300}y+=5;
// eat, more time
font('Rob','normal',9.500);const half=84,more=wrap(s.more.join(',  '),half),food=wrap(s.food,half),bh2=Math.max(s.eat.length*10.500+food.length*4.300+8,more.length*4.700+8);room(bh2+4);
font('Lora','bold',14);text(s.eat.length?'Popular places to eat':'Food',L,y+2);text('If you have more time',L+94,y+2);let e=y+9;
for(const v of s.eat){font('Rob','bold',10);text(v.name,L,e);link(v.name,L,e,v.url);font('Mont','bold',9);right(v.price,L+half,e);font('Rob','normal',9,GREY);text(v.what,L,e+4.300);e+=10.500}font('Rob','normal',9,GREY);doc.text(food,L,e);font('Rob','normal',9.500);doc.text(more,L+94,y+9);y+=bh2+6;
// tip
font('Rob','normal',10);const tip=wrap(s.tip,R-L-42),th=tip.length*4.700+7;room(th);fill(A);doc.roundedRect(L,y,R-L,th,2.500,2.500,'F');font('Mont','bold',10,WHITE);text('Good to know',L+6,y+6.500);font('Rob','normal',10,WHITE);doc.text(tip,L+38,y+6.500);
}

const n=doc.getNumberOfPages();for(let p=2;p<=n;p++){doc.setPage(p);font('Rob','normal',8.500,GREY);text('MyWay. Your Australia, your way.',L,289);font('Mont','bold',8.500,GREY);right(`${p} / ${n}`,R,289)}
// one small credit on the last page: the photo licences require the photographer's name
doc.setPage(n);font('Rob','normal',6.500,GREY);const by=wrap('Photos, edited: '+trip.stages.map(s=>s.photo).join('; '),R-L);doc.text(by,L,285-(by.length-1)*2.700);
doc.setProperties({title:trip.title.join(' '),creator:'MyWay'});return doc}
