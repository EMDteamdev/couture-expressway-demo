(() => {
 const el=document.getElementById('couture-map');if(!el)return;
 const en=document.documentElement.lang.startsWith('en');
 const terminals={beauce:{name:'Saint-Benoît-Labre',region:'Beauce',lat:46.0739658,lng:-70.7818303,address:'27, rue Industrielle · Saint-Benoît-Labre, QC',query:'27 rue Industrielle Saint-Benoît-Labre QC'},centre:{name:'Notre-Dame-du-Bon-Conseil',region:'Centre-du-Québec',lat:46.006843701939,lng:-72.332649506783,address:'2846, route 122 · Notre-Dame-du-Bon-Conseil, QC',query:'2846 route 122 Notre-Dame-du-Bon-Conseil QC'}};
 let map,markers={};const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function select(key,move=true){const t=terminals[key];document.getElementById('cartography-name').textContent=t.name;document.getElementById('cartography-address').textContent=t.address;document.getElementById('cartography-directions').href='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(t.query);document.querySelectorAll('[data-map-terminal]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mapTerminal===key)));if(map&&move){map.setView([t.lat,t.lng],Math.max(map.getZoom(),10),{animate:!reduce});markers[key].openPopup();}}
 document.querySelectorAll('[data-map-terminal]').forEach(b=>b.addEventListener('click',()=>select(b.dataset.mapTerminal)));
 const unavailable=()=>{document.querySelector('.map-unavailable').hidden=false;};
 if(!window.L){unavailable();return;}
 map=L.map(el,{scrollWheelZoom:false,zoomControl:false});
 L.control.zoom({position:'bottomright'}).addTo(map);
 const bounds=L.latLngBounds(Object.values(terminals).map(t=>[t.lat,t.lng]));
 const fit=()=>{map.stop();map.fitBounds(bounds,{padding:[65,90],maxZoom:9,animate:false});};
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
 let failed=0;tiles.on('tileerror',()=>{if(++failed>=3)unavailable();});tiles.on('tileload',()=>{document.querySelector('.map-unavailable').hidden=true;});
 Object.entries(terminals).forEach(([key,t])=>{
  const icon=L.divIcon({className:'couture-truck-marker',html:'<span class="map-truck-photo"><img src="assets/media/camion-124-detoure.png" alt=""></span><span class="map-pin-tip"></span>',iconSize:[94,72],iconAnchor:[47,72],popupAnchor:[0,-72]});
  const m=L.marker([t.lat,t.lng],{icon,title:t.name,alt:(en?'Couture truck — ':'Camion Couture — ')+t.name,keyboard:true}).addTo(map);
  m.bindTooltip(t.region,{permanent:true,direction:key==='beauce'?'top':'bottom',offset:[0,key==='beauce'?-74:6],className:'terminal-map-label'});
  m.bindPopup('<strong>'+t.name+'</strong><p>'+t.address+'</p><a href="https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(t.query)+'" target="_blank" rel="noopener">'+(en?'Get directions':'Obtenir l’itinéraire')+' ↗</a>',{maxWidth:260});
  m.on('click',()=>select(key,false));markers[key]=m;
 });
 fit();document.querySelector('.map-reset').addEventListener('click',()=>{map.closePopup();fit();});
 new ResizeObserver(()=>{map.invalidateSize({pan:false});fit();}).observe(el);
})();
