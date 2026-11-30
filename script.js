
(function(){
  var btn=document.getElementById('menuBtn'),list=document.getElementById('navList');
  btn.addEventListener('click',function(){var o=list.classList.toggle('open');btn.setAttribute('aria-expanded',o)});
  list.addEventListener('click',function(e){if(e.target.tagName==='A'){list.classList.remove('open');btn.setAttribute('aria-expanded','false')}});

  var sel=document.getElementById('f-service');
  document.querySelectorAll('[data-offer]').forEach(function(a){
    a.addEventListener('click',function(){sel.value=a.getAttribute('data-offer');toast('Oferta elegida: '+a.getAttribute('data-offer'))});
  });

  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var toastEl=document.getElementById('toast'),tt;
  function toast(m){toastEl.textContent=m;toastEl.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){toastEl.classList.remove('show')},3200)}

  // progreso
  var prog=document.getElementById('progress');
  function onScroll(){var h=document.documentElement;var p=h.scrollTop/((h.scrollHeight-h.clientHeight)||1);prog.style.width=(p*100)+'%'}
  addEventListener('scroll',onScroll,{passive:true});onScroll();

  // luz del cursor + inclinación de la luna
  var glow=document.getElementById('glow'),seal=document.getElementById('seal');
  if(!reduce){
    addEventListener('pointermove',function(e){
      glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px';
      var r=seal.getBoundingClientRect();
      if(r.bottom>0&&r.top<innerHeight){
        var dx=(e.clientX-(r.left+r.width/2))/innerWidth,dy=(e.clientY-(r.top+r.height/2))/innerHeight;
        seal.style.transform='perspective(800px) rotateY('+(dx*18)+'deg) rotateX('+(-dy*18)+'deg)';
      }
    },{passive:true});
  }
  var phrases=['La luna te observa','Tu piel, tu ritual','Noche de tinta','Hoy hay café negro'];var pi=0;
  function spin(){seal.classList.remove('spin');void seal.offsetWidth;seal.classList.add('spin');toast(phrases[pi++%phrases.length])}
  seal.addEventListener('click',spin);
  seal.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();spin()}});

  // tarjetas que se voltean
  document.querySelectorAll('.arch').forEach(function(c){
    function f(){c.classList.toggle('flip')}
    c.addEventListener('click',f);
    c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}});
  });

  // aparición al scroll (todo visible en reposo; solo se anima lo que está fuera de pantalla)
  if(!reduce&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.remove('pre');io.unobserve(en.target)}})},{threshold:.12});
    document.querySelectorAll('.rv,.offer,.step').forEach(function(el){
      if(el.getBoundingClientRect().top>innerHeight){el.classList.add('rv','pre');io.observe(el)}
    });
  }

  // quiz
  var Q=[
    {q:'¿Qué ambiente te representa?',a:[['Cementerio victoriano','g'],['Bosque de noche','n'],['Ciudad bajo la lluvia','u'],['Catedral en ruinas','s']]},
    {q:'¿Qué buscas para tu piel?',a:[['Algo pequeño y delicado','n'],['Letras con significado','g'],['Una pieza grande y fuerte','s'],['Metal: un piercing','u']]},
    {q:'¿Cómo tomas el café?',a:[['Negro, sin azúcar','s'],['Con canela y un libro','g'],['Frío y rápido','u'],['Con leche, a la luz de la luna','n']]}
  ];
  var R={
    g:{t:'Lettering gótico',d:'Letras góticas y frases con peso. Ideal para un primer tatuaje con significado.',o:'Primer tatuaje'},
    n:{t:'Fine line nocturno',d:'Lunas, estrellas y trazos finos. Delicado, elegante y rápido de sanar.',o:'Primer tatuaje'},
    u:{t:'Metal urbano',d:'Piercings y joyería de titanio para un look afilado que se nota.',o:'Piercing + joya'},
    s:{t:'Black work sagrado',d:'Negro sólido, ornamentos y simbología. Para quienes van en serio.',o:'Combo Blood Moon'}
  };
  var quiz=document.getElementById('quiz'),step=0,score={};
  function dots(){return '<div class="qdots">'+Q.map(function(_,i){return '<i class="'+(i<=step?'on':'')+'"></i>'}).join('')+'</div>'}
  function renderQ(){
    if(step>=Q.length){
      var best=Object.keys(score).sort(function(a,b){return score[b]-score[a]})[0],r=R[best];
      quiz.innerHTML='<div class="result"><span class="eyebrow">Tu estilo es</span><div class="big">'+r.t+'</div><p>'+r.d+'</p><p>Oferta recomendada: <strong style="color:var(--bone)">'+r.o+'</strong></p><a class="btn solid" href="#cita" id="qbook">Reservar este estilo</a><button class="linkbtn" id="qagain" type="button">Repetir la prueba</button></div>';
      document.getElementById('qagain').onclick=function(){step=0;score={};renderQ()};
      document.getElementById('qbook').onclick=function(){sel.value=r.o;idea.value='Estilo: '+r.t+'. ';upd()};
      return;
    }
    var item=Q[step];
    quiz.innerHTML=dots()+'<h3>'+item.q+'</h3><div class="chips">'+item.a.map(function(x){return '<button type="button" class="chip" data-v="'+x[1]+'">'+x[0]+'</button>'}).join('')+'</div>';
    quiz.querySelectorAll('.chip').forEach(function(b){b.onclick=function(){score[b.dataset.v]=(score[b.dataset.v]||0)+1;b.setAttribute('aria-pressed','true');setTimeout(function(){step++;renderQ()},220)}});
  }

  // estimador
  var size=document.getElementById('e-size'),sv=document.getElementById('e-sizeval'),ep=document.getElementById('e-price'),et=document.getElementById('e-time');
  function pick(g){g.addEventListener('click',function(e){var b=e.target.closest('.chip');if(!b)return;g.querySelectorAll('.chip').forEach(function(c){c.setAttribute('aria-pressed',c===b)});calc()})}
  function k(id){return parseFloat(document.querySelector('#'+id+' [aria-pressed="true"]').dataset.k)}
  function lbl(id){return document.querySelector('#'+id+' [aria-pressed="true"]').textContent}
  var cur=0,target=0,raf;
  function calc(){
    var cm=+size.value;sv.textContent=cm;
    target=Math.round((25+cm*cm*0.55)*k('e-style')*k('e-color')/5)*5;
    var hrs=Math.max(1,Math.round(cm*cm*0.012*k('e-style')*2)/2);
    et.textContent='≈ '+hrs+' h de sesión';
    cancelAnimationFrame(raf);(function tick(){cur+=(target-cur)*.2;if(Math.abs(target-cur)<1)cur=target;ep.textContent='$'+Math.round(cur);if(cur!==target)raf=requestAnimationFrame(tick)})();
  }
  size.addEventListener('input',calc);pick(document.getElementById('e-style'));pick(document.getElementById('e-color'));
  document.getElementById('e-book').addEventListener('click',function(){sel.value='Tatuaje';idea.value=lbl('e-style')+', '+lbl('e-color').toLowerCase()+', '+size.value+' cm (aprox. $'+target+'). ';upd()});

  var idea=document.getElementById('f-idea'),cnt=document.getElementById('f-count');
  function upd(){cnt.textContent=idea.value.length+' / 400'}
  idea.addEventListener('input',upd);
  renderQ();calc();

  // ===== Galería =====
  var W='#f2efe8',V='#b07cff';
  function spark(x,y,s,c){return '<path fill="'+(c||W)+'" d="M'+x+' '+(y-s)+'Q'+(x+s*.12)+' '+(y-s*.12)+' '+(x+s)+' '+y+'Q'+(x+s*.12)+' '+(y+s*.12)+' '+x+' '+(y+s)+'Q'+(x-s*.12)+' '+(y+s*.12)+' '+(x-s)+' '+y+'Q'+(x-s*.12)+' '+(y-s*.12)+' '+x+' '+(y-s)+'Z"/>'}
  function word(t,y,sz,op){return '<text x="150" y="'+y+'" text-anchor="middle" font-family="UnifrakturCook,Pirata One,serif" font-size="'+sz+'" fill="'+W+'" opacity="'+(op||1)+'">'+t+'</text>'}
  function lines(n,seed){var o='',x;for(var i=0;i<n;i++){x=(i*37+seed*13)%300;o+='<line x1="'+x+'" y1="0" x2="'+((x+seed*7)%300)+'" y2="420" stroke="'+W+'" stroke-width=".4" opacity=".12"/>'}return o}
  function stars(seed){var o='';for(var i=0;i<14;i++){o+='<circle cx="'+((i*71+seed*29)%290+5)+'" cy="'+((i*53+seed*17)%400+10)+'" r="'+(i%3?0.8:1.4)+'" fill="'+W+'" opacity=".7"/>'}return o}
  function wrap(id,inner,seed,tint,card){if(card)inner='<g transform="translate(42 22) scale(.72)">'+inner+'</g>';return '<svg class="art" viewBox="0 0 300 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="bg'+id+'" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="'+(tint||'#1d1528')+'"/><stop offset="1" stop-color="#000"/></radialGradient><filter id="gr'+id+'"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="'+seed+'"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .18 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs><rect width="300" height="420" fill="url(#bg'+id+')"/>'+lines(9,seed)+stars(seed)+inner+'<rect width="300" height="420" filter="url(#gr'+id+')"/></svg>'}
  var ART={
    luna:function(){var o='<circle cx="150" cy="190" r="100" fill="'+W+'"/>';[[110,150,14],[95,200,9],[130,240,18],[115,280,7],[85,170,6],[145,120,8],[100,235,5]].forEach(function(c){o+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+c[2]+'" fill="#3a3540" stroke="#000" stroke-width="1.5"/>'});o+='<circle cx="195" cy="175" r="92" fill="#06040a"/>';o+='<path d="M168 150q14-8 26 2M160 200q10 10 20 6" stroke="'+W+'" stroke-width="2" fill="none"/>';o+=spark(240,90,22)+spark(60,330,16)+spark(250,320,10,V);return o+word('Nocturna',62,46)},
    daga:function(){var o='<path d="M150 70 L162 250 L150 268 L138 250Z" fill="'+W+'"/><line x1="150" y1="80" x2="150" y2="250" stroke="#000" stroke-width="1.5"/><rect x="105" y="250" width="90" height="12" rx="6" fill="'+W+'"/><rect x="143" y="262" width="14" height="58" fill="'+W+'"/><circle cx="150" cy="330" r="12" fill="'+W+'"/>';for(var i=0;i<7;i++){var a=i/7*Math.PI*2;o+='<ellipse cx="'+(150+Math.cos(a)*30)+'" cy="'+(290+Math.sin(a)*22)+'" rx="16" ry="10" fill="none" stroke="'+W+'" stroke-width="1.5" transform="rotate('+(a*57)+' '+(150+Math.cos(a)*30)+' '+(290+Math.sin(a)*22)+')"/>'}return o+spark(70,120,18)+spark(235,180,12,V)+word('Ritual',62,48)},
    calavera:function(){return '<ellipse cx="150" cy="190" rx="78" ry="86" fill="'+W+'"/><rect x="105" y="240" width="90" height="56" rx="14" fill="'+W+'"/><ellipse cx="120" cy="195" rx="22" ry="25" fill="#000"/><ellipse cx="180" cy="195" rx="22" ry="25" fill="#000"/><circle cx="120" cy="198" r="4" fill="'+V+'"/><circle cx="180" cy="198" r="4" fill="'+V+'"/><path d="M150 225 l-10 22 h20Z" fill="#000"/>'+[0,1,2,3,4,5].map(function(i){return '<rect x="'+(114+i*12.5)+'" y="266" width="9" height="24" rx="2" fill="#000"/>'}).join('')+'<path d="M90 120q60-60 120 0" stroke="#000" stroke-width="2" fill="none" opacity=".4"/>'+spark(60,90,14)+spark(245,330,18)+word('Eterno',62,48)},
    ojo:function(){var o='';for(var i=0;i<36;i++){var a=i/36*Math.PI*2;o+='<line x1="'+(150+Math.cos(a)*80)+'" y1="'+(210+Math.sin(a)*80)+'" x2="'+(150+Math.cos(a)*(i%2?130:110))+'" y2="'+(210+Math.sin(a)*(i%2?130:110))+'" stroke="'+W+'" stroke-width="1.2"/>'}return o+'<path d="M60 210Q150 120 240 210Q150 300 60 210Z" fill="'+W+'"/><circle cx="150" cy="210" r="36" fill="#000"/><circle cx="150" cy="210" r="24" fill="none" stroke="'+V+'" stroke-width="2"/><circle cx="150" cy="210" r="10" fill="'+W+'"/>'+spark(150,64,14)+'<text x="150" y="40" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="11" letter-spacing="6" fill="'+W+'" opacity=".8">VIDENTE · DOTWORK</text>'},
    rosa:function(){var o='<path d="M150 250 Q140 320 150 400" stroke="'+W+'" stroke-width="3" fill="none"/><path d="M150 320q-40-20-60 0q30 20 60 0M150 350q40-20 60 0q-30 20-60 0" fill="'+W+'"/>';for(var i=6;i>0;i--){o+='<path d="M'+(150-i*14)+' 190 Q150 '+(190-i*22)+' '+(150+i*14)+' 190 Q150 '+(190+i*20)+' '+(150-i*14)+' 190Z" fill="'+(i%2?W:'#000')+'" stroke="'+W+'" stroke-width="1.2" transform="rotate('+(i*25)+' 150 190)"/>'}[[120,320],[185,300],[160,370]].forEach(function(t){o+='<path d="M'+t[0]+' '+t[1]+'l6-10l4 12Z" fill="'+W+'"/>'});return o+spark(240,80,16,V)+spark(55,260,12)+word('Sangre',62,48)},
    aro:function(){return '<circle cx="150" cy="200" r="90" fill="none" stroke="'+W+'" stroke-width="10"/><circle cx="150" cy="200" r="66" fill="none" stroke="'+W+'" stroke-width="2" stroke-dasharray="3 6"/><circle cx="150" cy="110" r="16" fill="'+W+'"/><circle cx="150" cy="110" r="6" fill="#000"/>'+[0,1,2,3,4,5].map(function(i){return '<ellipse cx="150" cy="'+(300+i*16)+'" rx="6" ry="9" fill="none" stroke="'+W+'" stroke-width="2"/>'}).join('')+spark(150,200,26,V)+'<text x="150" y="70" text-anchor="middle" font-family="Pirata One,serif" font-size="52" fill="'+W+'">METAL</text>'},
    anillo:function(){return '<ellipse cx="150" cy="250" rx="80" ry="34" fill="none" stroke="'+W+'" stroke-width="14"/><path d="M100 230 L150 140 L200 230" fill="none" stroke="'+W+'" stroke-width="3"/><path d="M120 150 L150 100 L180 150 L150 200Z" fill="'+W+'"/><path d="M150 100 L150 200 M120 150 L180 150" stroke="#000" stroke-width="1.5"/><circle cx="150" cy="150" r="8" fill="'+V+'"/>'+spark(70,110,14)+spark(235,120,20)+spark(220,340,10,V)+word('Reliquia',62,46)},
    cafe:function(){var o='<path d="M85 200h120v60a50 50 0 01-50 50h-20a50 50 0 01-50-50z" fill="'+W+'"/><path d="M205 215h14a22 22 0 010 44h-14" fill="none" stroke="'+W+'" stroke-width="8"/><ellipse cx="145" cy="200" rx="60" ry="10" fill="#1a1410"/><rect x="70" y="318" width="160" height="8" rx="4" fill="'+W+'"/>';[115,145,175].forEach(function(x){o+='<path d="M'+x+' 185q-14-20 0-40q14-20 0-40" stroke="'+W+'" stroke-width="2.5" fill="none" opacity=".75"/>'});[[70,90,1],[220,70,.8],[240,150,.6]].forEach(function(b){o+='<path transform="translate('+b[0]+' '+b[1]+') scale('+b[2]+')" d="M0 0q-10-12-24-6q8 4 6 10q-8-2-14 4q14 0 20 6q2-6 12-6q10 0 12 6q6-6 20-6q-6-6-14-4q-2-6 6-10q-14-6-24 6z" fill="'+W+'"/>'});return o+'<text x="150" y="62" text-anchor="middle" font-family="Pirata One,serif" font-size="44" fill="'+W+'">Café Negro</text>'}
  };
  var G=[
    {k:'luna',t:'Luna nocturna',s:'Fine line',c:'Tatuaje',d:'Media luna con cráteres y estrellas de cuatro puntas, la pieza insignia de la casa.',m:[['Zona','Antebrazo'],['Tamaño','10 cm'],['Sesión','≈ 2 h']],tint:'#1d1528'},
    {k:'daga',t:'Daga y rosas',s:'Black work',c:'Tatuaje',d:'Daga ceremonial rodeada de pétalos. Contraste sólido y líneas firmes.',m:[['Zona','Pantorrilla'],['Tamaño','15 cm'],['Sesión','≈ 3 h']],tint:'#22101a'},
    {k:'aro',t:'Hélix de titanio',s:'Perforación + joya',c:'Piercing',d:'Aro de titanio grado implante en el hélix, con bola de cierre a presión.',m:[['Zona','Oreja'],['Material','Titanio'],['Sanación','6–9 meses']],tint:'#141a24'},
    {k:'calavera',t:'Calavera eterna',s:'Neo tradicional',c:'Tatuaje',d:'Calavera clásica con un destello morado en la mirada.',m:[['Zona','Hombro'],['Tamaño','12 cm'],['Sesión','≈ 3 h']],tint:'#1a1424'},
    {k:'ojo',t:'El vidente',s:'Dotwork',c:'Tatuaje',d:'Ojo que todo lo ve con rayos de puntillismo. Simetría total.',m:[['Zona','Esternón'],['Tamaño','14 cm'],['Sesión','≈ 4 h']],tint:'#1d1528'},
    {k:'anillo',t:'Anillo reliquia',s:'Acero quirúrgico',c:'Accesorio',d:'Anillo con piedra violeta engastada en un rombo gótico.',m:[['Material','Acero 316L'],['Tallas','6 a 12'],['Stock','En vitrina']],tint:'#18122a'},
    {k:'rosa',t:'Rosa de sangre',s:'Ornamental',c:'Tatuaje',d:'Rosa en capas con espinas, pensada para combinar con lettering.',m:[['Zona','Mano'],['Tamaño','8 cm'],['Sesión','≈ 2 h']],tint:'#240f14'},
    {k:'cafe',t:'Café de la cripta',s:'Mientras esperas',c:'Estudio',d:'Café de especialidad, música oscura y un rincón para esperar tu turno.',m:[['Horario','Todo el día'],['Incluido en','Combo Blood Moon'],['Wi‑Fi','Sí']],tint:'#1a1410'}
  ];
  var gal=document.getElementById('gallery');
  gal.innerHTML=G.map(function(g,i){return '<button type="button" class="gcard" data-i="'+i+'" data-c="'+g.c+'" aria-label="Ver '+g.t+'">'+wrap('c'+i,ART[g.k](),i+3,g.tint,true)+'<span class="gcap"><b>'+g.t+'</b><span>'+g.s+'</span><em>Ver más</em></span></button>'}).join('');
  var gf=document.getElementById('gFilters');
  gf.addEventListener('click',function(e){var b=e.target.closest('.chip');if(!b)return;gf.querySelectorAll('.chip').forEach(function(c){c.setAttribute('aria-pressed',c===b)});var f=b.dataset.f;gal.querySelectorAll('.gcard').forEach(function(c){c.hidden=!(f==='all'||c.dataset.c===f)})});
  var lb=document.getElementById('lb'),cur=0;
  function visible(){return [].slice.call(gal.querySelectorAll('.gcard:not([hidden])')).map(function(c){return +c.dataset.i})}
  function show(i){cur=i;var g=G[i];document.getElementById('lbArt').innerHTML=wrap('l'+i,ART[g.k](),i+3,g.tint).replace('class="art" ','');document.getElementById('lbCat').textContent=g.c+' · '+g.s;document.getElementById('lbTitle').textContent=g.t;document.getElementById('lbDesc').textContent=g.d;document.getElementById('lbMeta').innerHTML=g.m.map(function(x){return '<li><span>'+x[0]+'</span><span>'+x[1]+'</span></li>'}).join('')}
  function step2(d){var v=visible(),p=v.indexOf(cur);show(v[(p+d+v.length)%v.length])}
  gal.addEventListener('click',function(e){var c=e.target.closest('.gcard');if(!c)return;show(+c.dataset.i);if(lb.showModal)lb.showModal();else lb.setAttribute('open','')});
  document.getElementById('lbClose').onclick=function(){lb.close()};
  document.getElementById('lbPrev').onclick=function(){step2(-1)};
  document.getElementById('lbNext').onclick=function(){step2(1)};
  lb.addEventListener('click',function(e){if(e.target===lb)lb.close()});
  lb.addEventListener('keydown',function(e){if(e.key==='ArrowRight')step2(1);if(e.key==='ArrowLeft')step2(-1)});
  var tx=0;lb.addEventListener('touchstart',function(e){tx=e.touches[0].clientX},{passive:true});
  lb.addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)step2(d<0?1:-1)});
  document.getElementById('lbBook').onclick=function(){var g=G[cur];sel.value=g.c==='Piercing'?'Piercing':g.c==='Accesorio'?'Accesorios':g.c==='Estudio'?'Asesoría de estilo':'Tatuaje';idea.value='Me gustó "'+g.t+'" de la galería ('+g.s+'). ';upd();lb.close();toast('Pieza añadida a tu reserva')};


  var form=document.getElementById('bookForm'),ok=document.getElementById('okMsg');
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var n=document.getElementById('f-name'),p=document.getElementById('f-phone');
    if(!n.value.trim()||!p.value.trim()){
      ok.hidden=false;ok.textContent='Escribe tu nombre y tu WhatsApp para poder contactarte.';
      (n.value.trim()?p:n).focus();return;
    }
    ok.hidden=false;
    ok.textContent='Solicitud lista, '+n.value.trim()+'. (Vista previa: conecta este formulario al WhatsApp o correo del local para recibirla.)';
    form.reset();upd();toast('Solicitud lista ✦ te contactaremos pronto');
  });
})();
