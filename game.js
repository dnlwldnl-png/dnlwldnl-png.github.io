(() => {
  const canvas = document.querySelector('#game-canvas');
  const archive = window.CV_ARCHIVE;
  if (!canvas || !archive) return;
  const ctx = canvas.getContext('2d');
  const cell = 20, cols = 32, rows = 21;
  const directions = { up:{x:0,y:-1}, down:{x:0,y:1}, left:{x:-1,y:0}, right:{x:1,y:0} };
  const obstacles = new Set(['7,5','8,5','9,5','7,6','8,6','20,4','21,4','20,5','21,5','14,14','15,14','16,14','14,15','15,15']);
  const regionTiles = [{id:'village',x:1,y:1,w:14,h:8},{id:'career-woods',x:17,y:1,w:14,h:8},{id:'project-cave',x:1,y:12,w:14,h:8},{id:'research-library',x:17,y:12,w:14,h:8}];
  const ui = { message:document.querySelector('#game-message'), start:document.querySelector('#start-game'), pause:document.querySelector('#pause-game'), region:document.querySelector('#region-name'), level:document.querySelector('#explorer-level'), mission:document.querySelector('#mission-count'), count:document.querySelector('#dex-count'), objectiveTitle:document.querySelector('#objective-title'), objectiveCopy:document.querySelector('#objective-copy'), capture:document.querySelector('#capture-panel'), captureTitle:document.querySelector('#capture-title'), captureCopy:document.querySelector('#capture-copy'), captureQuiz:document.querySelector('#capture-quiz'), captureAction:document.querySelector('#capture-action'), captureClose:document.querySelector('#capture-close'), dex:document.querySelector('#dex-panel'), dexList:document.querySelector('#dex-list') };
  let player, monsters = [], state = 'ready', timer = null, nearby = null, encounter = null, unlocked = new Set(loadDex()), region = 'village', level = 1;

  function loadDex() { try { return JSON.parse(localStorage.getItem('arcane-career-dex') || '[]'); } catch { return []; } }
  function saveDex() { localStorage.setItem('arcane-career-dex', JSON.stringify([...unlocked])); }
  function regionAt(x,y) { return regionTiles.find(area => x>=area.x&&x<area.x+area.w&&y>=area.y&&y<area.y+area.h) || regionTiles[0]; }
  function start() { clearInterval(timer); player={x:7,y:4,dir:'down',steps:0}; region='village'; monsters=[]; state='running'; ui.message.classList.add('hidden'); spawnAll(); timer=setInterval(tick,150); updateUi(); draw(); }
  function resetToReady() { clearInterval(timer); timer=null; player={x:7,y:4,dir:'down',steps:0}; monsters=[]; region='village'; state='ready'; updateUi(); draw(); }
  function pause() { if(state==='running'){state='paused';showMessage('시간이 멈췄습니다','P 또는 버튼으로 탐험을 계속하세요','계속하기')}else if(state==='paused'){state='running';ui.message.classList.add('hidden');} }
  function showMessage(title,copy,button){ui.message.classList.remove('hidden');ui.message.querySelector('strong').textContent=title;ui.message.querySelector('span').textContent=copy;ui.start.textContent=button;}
  function spawnAll(){ archive.monsters.forEach((data,index)=>{ const area=regionTiles.find(tile=>tile.id===data.region)||regionTiles[1]; const point=findFree(area,index*2); monsters.push({...data,x:point.x,y:point.y,telegraph:10,age:0}); }); }
  function findFree(area,offset=0){ for(let i=0;i<area.w*area.h;i++){const x=area.x+(i+offset)%area.w,y=area.y+Math.floor((i+offset)/area.w);if(!obstacles.has(`${x},${y}`)&&!(player&&player.x===x&&player.y===y))return{x,y};}return{x:area.x,y:area.y}; }
  function move(name){if(state!=='running'||encounter)return;const next=directions[name];if(!next)return;player.dir=name;const x=player.x+next.x,y=player.y+next.y;if(x<0||x>=cols||y<0||y>=rows||obstacles.has(`${x},${y}`))return;player.x=x;player.y=y;player.steps++;const area=regionAt(x,y);if(area.id!==region){region=area.id;updateUi();}const found=monsters.find(monster=>monster.x===x&&monster.y===y&&!unlocked.has(monster.id)&&monster.telegraph<=0);if(found)openEncounter(found);updateUi();draw();}
  function interact(){if(state!=='running')return;if(nearby)openEncounter(nearby);else {const found=monsters.find(monster=>monster.region===region&&Math.abs(monster.x-player.x)<=4&&Math.abs(monster.y-player.y)<=4&&!unlocked.has(monster.id)&&monster.telegraph<=0);if(found)openEncounter(found);}}
  function openEncounter(monster){encounter=monster;state='capture';ui.capture.hidden=false;ui.captureTitle.textContent=`${monster.name} · ${monster.type}`;ui.captureCopy.textContent=`${monster.hint}. 기억의 조각을 포획하면 ${archive.entries[monster.entry].title}의 기록이 도감에 해금됩니다.`;ui.captureQuiz.innerHTML=`<span class="capture-rune">✦</span><span>문양을 눌러 기억을 안정시키세요</span>`;ui.captureAction.textContent='기억 포획';draw();}
  function capture(){if(!encounter)return;const data=archive.entries[encounter.entry];unlocked.add(encounter.id);saveDex();level=Math.min(9,1+Math.floor(unlocked.size/2));ui.capture.hidden=true;encounter=null;state='running';renderDex();updateUi();showMessage('기억이 도감에 등록되었습니다',`${data.title} · ${data.period}`,'계속 탐험');setTimeout(()=>{if(state==='running')ui.message.classList.add('hidden');},1700);draw();}
  function closeCapture(){encounter=null;ui.capture.hidden=true;state='running';draw();}
  function tick(){if(state!=='running')return;monsters.forEach(monster=>{if(monster.telegraph>0){monster.telegraph--;return;}monster.age++;if(monster.age% (monster.type==='fast'?2:4)!==0)return;const dx=player.x-monster.x,dy=player.y-monster.y;if(Math.abs(dx)+Math.abs(dy)<5&&monster.type!=='rare'){const x=monster.x+Math.sign(dx),y=monster.y+Math.sign(dy);if(!obstacles.has(`${x},${y}`)){monster.x=x;monster.y=y;}}else if(monster.age%12===0){const area=regionTiles.find(tile=>tile.id===monster.region);const next=findFree(area,monster.age);monster.x=next.x;monster.y=next.y;monster.telegraph=5;}});nearby=monsters.find(monster=>monster.region===region&&Math.abs(monster.x-player.x)<=4&&Math.abs(monster.y-player.y)<=4&&!unlocked.has(monster.id)&&monster.telegraph<=0)||null;draw();}
  function updateObjective(){if(!ui.objectiveTitle)return;const next=archive.monsters.find(monster=>!unlocked.has(monster.id));if(!next){ui.objectiveTitle.textContent='모든 기억을 해금했습니다';ui.objectiveCopy.textContent='Career Dex를 열어 이력서의 전체 기록을 확인하세요.';return;}const area=archive.regions.find(item=>item.id===next.region)||archive.regions[0];ui.objectiveTitle.textContent=`다음 목표: ${next.name}`;ui.objectiveCopy.textContent=`${area.name}으로 이동해 ${next.hint}을(를) 찾아 포획하세요.`;}
  function updateUi(){const area=archive.regions.find(item=>item.id===region)||archive.regions[0];ui.region.textContent=area.name;ui.level.textContent=String(level);ui.mission.textContent=`${unlocked.size} / ${archive.monsters.length}`;ui.count.textContent=`${unlocked.size} / ${archive.monsters.length}`;updateObjective();}
  function renderDex(){ui.dexList.innerHTML=archive.monsters.map(monster=>{const open=unlocked.has(monster.id),entry=archive.entries[monster.entry];return `<article class="dex-card ${open?'is-open':'is-locked'}"><div class="dex-icon" style="--monster-color:${monster.color}">${open?'✦':'?'}</div><div><p class="card-kicker">${open?entry.category:'미발견 기억'}</p><h4>${open?monster.name:'미지의 몬스터'}</h4><p>${open?`${entry.title} · ${entry.period}`:monster.hint}</p>${open?`<div class="chips">${entry.tags.map(tag=>`<span>${tag}</span>`).join('')}</div>`:''}</div></article>`;}).join('');}
  function draw(){ctx.fillStyle='#0b1220';ctx.fillRect(0,0,canvas.width,canvas.height);regionTiles.forEach(area=>{const info=archive.regions.find(item=>item.id===area.id);ctx.fillStyle=`${info.color}28`;ctx.fillRect(area.x*cell,area.y*cell,area.w*cell,area.h*cell);ctx.strokeStyle=`${info.color}99`;ctx.strokeRect(area.x*cell+.5,area.y*cell+.5,area.w*cell-1,area.h*cell-1);ctx.fillStyle='#d8b771';ctx.font='11px Arial';ctx.fillText(info.name,area.x*cell+8,area.y*cell+16);});obstacles.forEach(key=>{const[x,y]=key.split(',').map(Number);ctx.fillStyle='#2b2e3b';ctx.fillRect(x*cell+2,y*cell+2,cell-4,cell-4);ctx.strokeStyle='#7c6549';ctx.strokeRect(x*cell+5,y*cell+5,cell-10,cell-10);});monsters.forEach(monster=>{const x=monster.x*cell+10,y=monster.y*cell+10;ctx.save();ctx.translate(x,y);if(monster.telegraph>0){ctx.strokeStyle=monster.color;ctx.setLineDash([3,3]);ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);ctx.stroke();}else{ctx.fillStyle=monster.color;ctx.beginPath();ctx.arc(0,0,monster.type==='boss'?9:7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#111827';ctx.beginPath();ctx.arc(-3,-2,1.5,0,Math.PI*2);ctx.arc(3,-2,1.5,0,Math.PI*2);ctx.fill();}ctx.restore();});const px=player.x*cell+10,py=player.y*cell+10;ctx.fillStyle='#f2d38a';ctx.beginPath();ctx.arc(px,py,7,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff2c2';ctx.strokeRect(px-8,py-8,16,16);if(nearby) {ctx.strokeStyle='#f2d38a';ctx.setLineDash([2,3]);ctx.beginPath();ctx.arc(nearby.x*cell+10,nearby.y*cell+10,15,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);}}
  function toggleDex(open){ui.dex.hidden=!open; if(open)renderDex();}
  document.addEventListener('keydown',event=>{const map={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};if(map[event.key]){event.preventDefault();move(map[event.key]);}if(event.key===' '||event.key==='p'){event.preventDefault();if(state==='capture')capture();else pause();}if(event.key==='Enter'){if(state==='ready'||state==='gameover')start();else if(state==='capture')capture();else interact();}if(event.key==='e')toggleDex(true);if(event.key==='Escape'){if(state==='capture')closeCapture();toggleDex(false);}});
  document.querySelectorAll('[data-direction]').forEach(button=>button.addEventListener('pointerdown',()=>move(button.dataset.direction)));document.querySelector('#interact-game').addEventListener('click',interact);ui.start.addEventListener('click',()=>{if(state==='paused'){pause();}else if(state==='ready'||state==='gameover'){start();}else if(state==='capture'){capture();}});ui.pause.addEventListener('click',pause);ui.captureAction.addEventListener('click',capture);ui.captureClose.addEventListener('click',closeCapture);document.querySelector('#open-dex').addEventListener('click',()=>toggleDex(true));document.querySelector('#close-dex').addEventListener('click',()=>toggleDex(false));
  resetToReady();renderDex();
})();
(() => {
  const archive = window.CV_ARCHIVE;
  const aboutCopy = document.querySelector('#about .section-body p:nth-of-type(2)');
  if (aboutCopy) {
    aboutCopy.textContent = '이력서에 기재된 연구 경력은 Deep Machine Lab의 멀티모달 감정인식(2021.03–2021.12.31), 산업통상자원부 로봇 자연어 인식·감정 대화 기술 개발(2017.09–2021.11.30), 고려대학교 로봇 음성인식(2017.06–2019.08)입니다. 연구 관심 분야는 딥러닝, 멀티모달 감정인식, 음성인식, 영상처리이며, 추가 경력·연락처 공개 범위는 [사람 확인 필요]로 남깁니다.';
  }
  const contactCopy = document.querySelector('#contact > p:last-child');
  if (contactCopy) {
    contactCopy.innerHTML = '공개 연구 기록과 작업 노트는 <a href="https://dnlwldnl.tistory.com/" target="_blank" rel="noreferrer">Tistory</a>에서 확인할 수 있습니다.';
  }
  const count = document.querySelector('#dex-count');
  const canvasWrap = document.querySelector('.adventure-canvas-wrap');
  if (!archive || !count || !canvasWrap) return;
  let shown = false;
  const ending = document.createElement('div');
  ending.className = 'ending-panel';
  ending.hidden = true;
  ending.setAttribute('role', 'dialog');
  ending.setAttribute('aria-labelledby', 'ending-title');
  const records = archive.monsters.map(monster => {
    const entry = archive.entries[monster.entry];
    return `<article class="ending-record"><strong>${entry.title}</strong><span>${entry.category} · ${entry.period}</span><small>${entry.tags.join(' · ')}</small></article>`;
  }).join('');
  ending.innerHTML = `<p class="eyebrow">The final page</p><h3 id="ending-title">모험이 끝났습니다</h3><p>모든 기억을 모았습니다. 이력서에서 확인된 기록을 정리했습니다.</p><div class="ending-records">${records}</div><div class="ending-actions"><button class="button button-gold ending-open-dex" type="button">도감 열기</button><button class="text-link ending-new-adventure" type="button">새 모험 시작</button></div>`;
  canvasWrap.appendChild(ending);
  ending.querySelector('.ending-open-dex').addEventListener('click', () => {
    ending.hidden = true;
    document.querySelector('#open-dex')?.click();
  });
  ending.querySelector('.ending-new-adventure').addEventListener('click', () => {
    localStorage.removeItem('arcane-career-dex');
    window.location.reload();
  });
  const showEnding = () => {
    if (shown || count.textContent.trim() !== `${archive.monsters.length} / ${archive.monsters.length}`) return;
    shown = true;
    document.querySelector('#pause-game')?.click();
    ending.hidden = false;
  };
  const endingTimer = window.setInterval(() => {
    showEnding();
    if (shown) window.clearInterval(endingTimer);
  }, 200);
  showEnding();
})();
