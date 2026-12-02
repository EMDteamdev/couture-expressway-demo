(() => {
  const en = document.documentElement.lang.startsWith('en');
  const t = text => en ? (window.coutureTranslations?.[text] || text) : text;
  document.querySelectorAll('[data-language]').forEach(link => {
    const url = new URL(link.href); url.search = location.search; url.hash = location.hash; link.href = url.href;
  });
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#navigation');
  function closeMenu() { menu?.setAttribute('aria-expanded', 'false'); nav?.classList.remove('is-visible'); }
  menu?.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-visible', open);
  });
  document.addEventListener('keydown', event => { if(event.key === 'Escape' && nav?.classList.contains('is-visible')) { closeMenu(); menu.focus(); } });
  nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  window.matchMedia('(min-width:901px)').addEventListener('change', closeMenu);

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Barre d'action mobile : apparaît une fois le premier écran dépassé, pour ne pas couvrir ses boutons.
  const bar = document.querySelector('.mobile-contact');
  if (bar) {
    const first = document.querySelector('.hero, .page-intro');
    const place = () => bar.classList.toggle('is-shown', !first || scrollY > first.offsetHeight * .6);
    addEventListener('scroll', place, { passive: true }); place();
  }
  // Apparition sobre au défilement : sans script ou en mouvement réduit, tout reste visible.
  if (!reduceMotion.matches && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('motion');
    const seen = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in'); seen.unobserve(entry.target);
    }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.reveal').forEach(el => {
      const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
      el.style.setProperty('--d', Math.min(siblings.indexOf(el), 3) * .09 + 's');
      seen.observe(el);
    });
    // Filet de sécurité : rien ne reste masqué si l'observateur ne se déclenche pas.
    setTimeout(() => document.querySelectorAll('.reveal:not(.in)').forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight) el.classList.add('in'); }), 1500);
  }
  // One quiet entrance for the landscape photograph; content stays visible without JS.
  if (!reduceMotion.matches) {
    const arrivals = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const photo = entry.target;
        arrivals.unobserve(photo);
        if (reduceMotion.matches) return;
        const motion = photo.animate(
          [{ transform: 'scale(1.035)' }, { transform: 'scale(1)' }],
          { duration: 1100, easing: 'cubic-bezier(.2,.7,.3,1)' }
        );
        reduceMotion.addEventListener('change', () => motion.cancel(), { once: true });
      });
    }, { threshold: .18 });
    document.querySelectorAll('[data-photo-arrival]').forEach(photo => arrivals.observe(photo));
  }
  const video = document.querySelector('[data-auto-video]');
  const toggle = document.querySelector('.video-toggle');
  if(video && toggle) {
    // Lecture automatique demandée pour cette vidéo; le bouton garde la priorité.
    video.muted = true;
    video.defaultMuted = true;
    video.autoplay = true;
    let wantsPlay = true;
    let visible = false;
    const load = () => { const source=video.querySelector('source'); if(source.dataset.src) {source.src=source.dataset.src;delete source.dataset.src;video.load();} };
    const update = () => { const playing=!video.paused; toggle.replaceChildren(); const icon=document.createElement('span');icon.setAttribute('aria-hidden','true');icon.textContent=playing?'Ⅱ ':'▶ ';toggle.append(icon,document.createTextNode(playing?t('Pause vidéo'):t('Lire la vidéo')));toggle.setAttribute('aria-label',playing?t('Mettre la vidéo de la route en pause'):t('Lire la vidéo de la route')); };
    const sync = () => { if(wantsPlay && !document.hidden){load();video.play().catch(update);} else if(!video.paused) video.pause();update(); };
    new IntersectionObserver(entries => {visible=entries[0].isIntersecting;sync();},{threshold:[0,.15,.5,.9,1]}).observe(video);
    toggle.addEventListener('click',()=>{wantsPlay=video.paused;sync();});
    video.addEventListener('play', update); video.addEventListener('pause', update);
    video.addEventListener('error',()=>{wantsPlay=false;toggle.textContent=t('Vidéo indisponible');toggle.disabled=true;});
    video.addEventListener('loadeddata',sync);
    window.addEventListener('pageshow',sync);
    document.addEventListener('pointerdown',()=>{if(wantsPlay && visible && video.paused) sync();},{passive:true});
    document.addEventListener('visibilitychange',sync);
    sync();
  }

  const lightbox = document.querySelector('.lightbox');
  let opener;
  document.querySelectorAll('[data-image]').forEach(button=>button.addEventListener('click',()=>{
    opener=button;const image=lightbox.querySelector('img');image.src=button.dataset.image;image.alt=button.dataset.caption;
    document.querySelector('#photo-caption').textContent=button.dataset.caption;lightbox.showModal();document.body.classList.add('is-open');
  }));
  lightbox?.querySelector('.close-dialog').addEventListener('click',()=>lightbox.close());
  lightbox?.addEventListener('click',event=>{if(event.target===lightbox){const r=lightbox.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)lightbox.close();}});
  lightbox?.addEventListener('close',()=>{document.body.classList.remove('is-open');opener?.focus();});

  const requested = new URLSearchParams(location.search).get('service');
  document.querySelectorAll('.quote-form').forEach(form=>{
    if(requested && [...form.elements.service.options].some(o=>o.value===requested))form.elements.service.value=requested;
    form.addEventListener('input',event=>{
      if(event.target.closest('.quote-result'))return;
      const result=form.querySelector('.quote-result');
      result.hidden=true;result.querySelector('textarea').value='';
      result.querySelector('.copy-status').textContent='';
    });
    form.addEventListener('submit',event=>{
      event.preventDefault(); if(!form.reportValidity())return;
      const f=new FormData(form);const summary=[t("DEMANDE DE TRANSPORT — COUTURE EXPRESSWAY"),`${t("Nom")} : ${f.get('nom')}`,`${t("Téléphone")} : ${f.get('telephone')||t('Non précisé')}`,`${t("Courriel")} : ${f.get('courriel')}`,`${t("Départ")} : ${f.get('origine')}`,`Destination : ${f.get('destination')}`,`Service : ${t(f.get('service')||'À préciser')}`,`${t("Chargement")} : ${f.get('details')||t('À préciser')}`].join('\n');
      const result=form.querySelector('.quote-result');result.hidden=false;result.querySelector('textarea').value=summary;result.querySelector('.copy-status').textContent='';result.focus();result.scrollIntoView({behavior:reduceMotion.matches?'auto':'smooth',block:'center'});
    });
    form.querySelector('.copy').addEventListener('click',async()=>{
      const text=form.querySelector('.quote-result textarea');const status=form.querySelector('.copy-status');
      try{await navigator.clipboard.writeText(text.value);status.textContent=t('Résumé copié.');}catch{ text.focus();text.select();status.textContent=t('Le presse-papiers est indisponible. Le résumé est sélectionné : utilisez Copier.'); }
    });
  });

  const terminals={beauce:{name:'Saint-Benoît-Labre',address:'27, rue Industrielle\nSaint-Benoît-Labre, QC G0M 1P0',query:'27 rue Industrielle Saint-Benoit-Labre QC'},centre:{name:'Notre-Dame-du-Bon-Conseil',address:'2846, route 122\nNotre-Dame-du-Bon-Conseil, QC J0C 1A0',query:'2846 route 122 Notre-Dame-du-Bon-Conseil QC'}};
  document.querySelectorAll('[data-terminal]').forEach(button=>button.addEventListener('click',()=>{
    const t=terminals[button.dataset.terminal];document.querySelector('#map-name').textContent=t.name;const address=document.querySelector('#map-address');address.textContent=t.address;address.style.whiteSpace='pre-line';
    const map=document.querySelector('#terminal-map');map.src='https://www.google.com/maps?q='+encodeURIComponent(t.query)+'&output=embed';map.title=(en?'Terminal location: ':'Localisation du terminal de ')+t.name;
    document.querySelector('#map-directions').href='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(t.query);
    document.querySelectorAll('[data-terminal]').forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
  }));
})();
