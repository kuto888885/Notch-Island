
'use strict';
const $ = id => document.getElementById(id);
const settings = Object.freeze({version:'1.10.1',productURL:'https://notch-island-live.kuto888885.workers.dev'});
let lang = new URL(location.href).searchParams.get("lang") || 'ja';
if(!['ja','en'].includes(lang)) lang='ja';
const storeURL = /^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(settings.productURL) ? settings.productURL : '';
const tr=(ja,en)=>lang==='ja'?ja:en;
const icons={
  frame:'<rect x="2" y="4" width="20" height="15" rx="2"/><path d="M8 22h8M12 19v3"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  bag:'<path d="M4 7h16l1 14H3ZM9 10V6a3 3 0 0 1 6 0v4"/>',
  play:'<path fill="currentColor" stroke="none" d="M6 4Q6 1 9 3l13 8q2 1 0 2L9 21q-3 2-3-1Z"/>',
  pause:'<g fill="currentColor" stroke="none"><rect x="4" y="3" width="6" height="18" rx="1.6"/><rect x="14" y="3" width="6" height="18" rx="1.6"/></g>',
  next:'<path fill="currentColor" stroke="none" d="M1 5q0-2 2-1l9 6V5q0-2 2-1l10 7q1 1 0 2l-10 7q-2 1-2-1v-5l-9 6q-2 1-2-1Z"/>',
  heart:'<path d="M12 21C-5 10 4-1 12 6c8-7 17 4 0 15Z"/>',
  loop:'<path d="m16 2 4 4-4 4M20 6H6a4 4 0 0 0-4 4v2m6 10-4-4 4-4M4 18h14a4 4 0 0 0 4-4v-2"/>',
  grid:'<path d="M7 5h15M7 12h15M7 19h15M2 5h.2M2 12h.2M2 19h.2" stroke-width="2.7"/>',
  archive:'<path d="M3 10h6l1 3h4l1-3h6M2 10l4-6h12l4 6v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z"/>',
  timer:'<path d="M9 2v3a9 9 0 1 0 4-1M8 8l5 5" stroke-width="2.5"/>',
  bars:'<g fill="currentColor" stroke="none"><rect x="1" y="11" width="6" height="11" rx="1.7"/><rect x="9" y="6" width="6" height="16" rx="1.7"/><rect x="17" y="2" width="6" height="20" rx="1.7"/></g>',
  solo:'<path d="M2 15v-3a10 10 0 0 1 20 0v3M2 13h3l1 7H4q-2 0-2-2zm20 0h-3l-1 7h2q2 0 2-2z"/>',
  wifi:'<path d="M1 9Q12 0 23 9M5 13q7-6 14 0m-10 4q3-3 6 0m-3 3h.01" stroke-width="2.65"/>',
  battery:'<rect x="1" y="6" width="19" height="12" rx="3"/><path d="M23 11v2"/><rect x="4" y="9" width="13" height="6" rx="1" fill="currentColor" stroke="none"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="M16 16l6 6"/>',
  sliders:'<rect x="2" y="3" width="20" height="7" rx="3.5"/><rect x="2" y="14" width="20" height="7" rx="3.5"/><circle cx="6" cy="6.5" r="1"/><circle cx="18" cy="17.5" r="1"/>',
  note:'<path d="M9 17V6l12-3v11m0-7L9 10" stroke-width="2.6"/><g fill="currentColor"><ellipse cx="6" cy="18" rx="3" ry="2.6"/><ellipse cx="18" cy="15" rx="3" ry="2.6"/></g>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>',
  pin:'<path d="M8 8 5 3h14l-3 5v3l4 4v1H4v-1l4-4ZM12 16v6"/>',
  check:'<path d="m4 12 5 5 11-11"/>',
  circle:'<circle cx="12" cy="12" r="10"/><path fill="currentColor" d="M10 8v8l6-4Z"/>',
  plus:'<path d="M3 12h18M12 3v18"/>',
  reset:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>'
};
function icon(id){return `<svg aria-hidden="true" class="i i-${id}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[id==='prev'?'next':id]}</svg>`}
const button=(action,i,label,extra='')=>`<button type="button" data-act="${action}" aria-label="${label}" title="${label}" ${extra}>${icon(i)}</button>`;
const modes=()=>[
  tr("プレーヤー","Player"),tr("複数再生","Multi-player"),tr("タイマー","Timer"),tr("Macの状態","Mac stats")
];
const tracks=[['Afterglow','Sora'],['Blue Hour','Nagi'],['Horizon','Aoi']];
const sourceName=i=>i?'Spotify':tr('ミュージック','Apple Music');
const initial=()=>({mode:0,active:0,tracks:[0,1],play:[true,true],vol:[64,42],solo:null,pin:null,positions:[84,36],get progress(){return this.positions[this.active]},set progress(x){this.positions[this.active]=x},loop:false,liked:new Set(),remaining:300,timing:false});
let st=initial();
const times=x=>Math.floor(x/60)+':'+String(x%60).padStart(2,'0');
const palette=i=>['0deg','244deg','64deg'][i];
const cover=i=>`<img class="cover" src="./assets/dusk.svg" alt="" style="filter:hue-rotate(${palette(i)})">`;
const pulse=on=>`<span aria-hidden="true" class="meter ${on?'':'still'}">${[38,72,98,49,66,31].map((h,i)=>`<b style="height:${h}%;animation-delay:-${i*.14}s"></b>`).join('')}</span>`;
function player(){
  const s=st.active,t=st.tracks[s],playing=st.play[s];
  const steps=Array.from({length:58},(_,i)=>`<b style="height:${(18+Math.abs(Math.sin(i*1.24)*Math.cos(i*.31))*77).toFixed(1)}%"></b>`).join('');
  return `<div class="player">
    <button data-act="list" class="sleeve ${playing?'':'paused'}" aria-label="${modes()[1]}"><span class="vinyl"></span>${cover(t)}</button>
    <div class="deck"><div class="heading"><div><strong>${tracks[t][0]}</strong><small><i>${icon('note')}</i>${tracks[t][1]}</small></div>${pulse(playing)}</div>
    <div class="seek"><div class="wave">${steps}</div><input type="range" aria-label="${tr('再生位置','Playback position')}" min="0" max="243" value="${st.progress}" data-seek></div>
    <div class="time"><span id="position"></span><span id="left"></span></div>
    <div class="transport">
    ${button('like','heart',tr('お気に入り','Favorite'),`aria-pressed="${st.liked.has(t)}"`)}
    ${button('prev','prev',tr('前の曲','Previous track'))}
    ${button('play',playing?'pause':'play',playing?tr('一時停止','Pause'):tr('再生','Play'),'class="primary"')}
    ${button('next','next',tr('次の曲','Next track'))}
    ${button('repeat','loop',tr('リピート','Repeat'),`aria-pressed="${st.loop}"`)}
    </div></div></div>`;
}
function multi(){
  return `<div class="multi">${[0,1].map(i=>{
    const name=sourceName(i),active=st.play[i],t=st.tracks[i];
    return `<div class="item ${st.solo===i?'solo':''}">
      <button data-act="track-${i}" class="info" title="${tr('プレーヤーを表示','Open player')}">${cover(t)}<span><strong>${tracks[t][0]}</strong><small>${name} · ${active?tr('再生中','Playing'):tr('一時停止','Paused')}</small></span></button>
      <label class="level">${st.vol[i]}%<input aria-label="${name} ${tr('音量','volume')}" data-vol="${i}" type="range" value="${st.vol[i]}"></label>
      ${button('solo-'+i,'solo',name+tr('をソロ',' solo'),`aria-pressed="${st.solo===i}" ${!active&&st.solo!==i?'disabled':''}`)}
      ${button('pin-'+i,'pin',name+tr('に再生キーを固定',' pin playback key'),`aria-pressed="${st.pin===i}"`)}
      ${button('prev-'+i,'prev',name+tr(' 前へ',' previous'), st.solo!==null&&st.solo!==i?'disabled':'')}
      ${button('play-'+i,active?'pause':'play',name+(active?tr(' 一時停止',' pause'):tr(' 再生',' play')),'class="primary"')}
      ${button('next-'+i,'next',name+tr(' 次へ',' next'), st.solo!==null&&st.solo!==i?'disabled':'')}
    </div>`}).join('')}
    <div class="multi-end">${st.solo!==null?`<button data-act="unsolo">${tr('ソロを解除','Exit solo')}</button>`:st.pin!==null?`<button data-act="pinned">${sourceName(st.pin)} · ${tr("固定キーを試す","Try pinned key")}</button>`:tr('ヘッドホンでソロ再生','Select headphones to solo')}
    <button data-act="stop">${icon('pause')}${tr('すべて一時停止','Pause all')}</button></div></div>`;
}
// Match the Swift Device and Model sizes in points on the 1710 × 1112 display.
const screenPoints = 1710;
let isOpen = false, closeTask, hoverTask, volumeTask, holding = false, manualZoom = false;
let observer;
function updateScale(width) {
  const viewport=$('viewport');
  viewport.style.setProperty('--scale',width/screenPoints);
  // Crop the camera view, preserving the actual display-to-notch ratio.
  const scale=Math.min(1.36,width/470);
  viewport.style.setProperty('--zoom',Math.max(1,screenPoints*scale/width));
  viewport.style.setProperty('--crop',Math.round(scale*241+Math.min(145,width*.17))+'px');
}
function zoom(inwards) {
  $('viewport').classList.toggle('zoomed',inwards);
  $('zoom').setAttribute('aria-pressed',String(inwards));
  $('zoom').innerHTML=icon(inwards?'frame':'search')+ (inwards?tr('画面全体','Full display'):tr('ノッチを拡大','Zoom in'));
}
function mini(){
  const dual=st.mode===1;
  const id=st.active;
  const a=tr('ノッチを開く','Open notch');
  const toggle=(i)=>`<button data-side="${i}" aria-label="${sourceName(i)} ${st.play[i]?tr('一時停止','Pause'):tr('再生','Play')}" class="side ${st.solo===i?'solo':''}">${cover(st.tracks[i])}<span>${icon(st.play[i]?'pause':'play')}</span></button>`;
  const timer=st.mode===2;
  const left=timer?icon('timer'):cover(st.tracks[id]);
  const right=timer?`<span id="mini-clock">${times(st.remaining)}</span>`:pulse(st.play[id]);
  const activeSide=$('mini').contains(document.activeElement)?document.activeElement.dataset.side:undefined;
  $('mini').innerHTML=dual?toggle(1)+`<button data-expand aria-label="${a}"></button>`+toggle(0):
    `<button data-expand aria-label="${a}" class="single ${timer?'countdown':''}">${left}${right}</button>`;
  if(dual && activeSide!==undefined)$('mini').querySelector('[data-side="'+activeSide+'"]').focus({preventScroll:true});
  const pod=$('pod');
  pod.style.setProperty('--small', (timer?352:dual?336:296)+'px');
  pod.style.setProperty('--wide', (st.mode<2?436:418)+'px');
  pod.style.setProperty('--tall',(st.mode<2?189.5:206.5)+'px');
  pod.classList.toggle('utility',st.mode>=2);
}
function cancelTimers(){
  clearTimeout(hoverTask);clearTimeout(closeTask);
}
function reveal(value,{touch=false,keyboard=false}={}){
  cancelTimers();
  isOpen=value;
  $('pod').classList.toggle('open',value);
  if(!value)$('instruction').textContent=tr('画面上部のノッチを押すと、操作パネルが開きます。','Select the notch at the top of the screen to open the controls.');
  else if($('instruction').dataset.hint)$('instruction').textContent=$('instruction').dataset.hint;
  $('mini').inert=value;
  $('expanded').inert=!value;
  if(!value){manualZoom=false;zoom(false)}
  else if(touch && !manualZoom) zoom(true);
  if(keyboard){
    const target=value?$('notch').querySelector('button'):$('mini').querySelector('[data-expand]');
    target.focus({preventScroll:true});
  }
}
function showFromMenu(touch){
  reveal(true,{touch});
  // The native menu keeps the panel open for four seconds, or until the pointer arrives.
  if(!touch && !manualZoom && !$('pod').matches(':hover')) scheduleClose(4320);
}
function scheduleClose(delay=320){
  cancelTimers();
  if(!isOpen || holding || manualZoom) return;
  closeTask=setTimeout(()=>{
    if(!holding && !$('pod').matches(':hover') && !$('pod').querySelector(':focus-visible'))reveal(false);
  },delay);
}
function attachScreen(){
  const screen=document.querySelector('.display'),pod=$('pod');
  observer?.disconnect();
  observer=new ResizeObserver(([entry])=>updateScale(entry.contentRect.width));
  observer.observe(screen);
  updateScale(screen.clientWidth);
  manualZoom=true;
  reveal(true);
  zoom(true);
  pod.addEventListener('pointerenter',e=>{
    if(e.pointerType!=='mouse') return;
    cancelTimers();
    if(isOpen)return;
    const bounds=pod.getBoundingClientRect();
    const offset=Math.abs(e.clientX-bounds.left-bounds.width/2)/bounds.width*pod.offsetWidth;
    hoverTask=setTimeout(()=>reveal(true),offset>104 && st.mode!==2?360:140);
  });
  pod.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')scheduleClose()});
  pod.addEventListener('pointerdown',()=>{holding=true;cancelTimers()});
  pod.addEventListener('focusout',e=>{
    // Schedule before the next click so a toolbar action can cancel this close.
    if(isOpen && e.relatedTarget && !pod.contains(e.relatedTarget) && !pod.matches(':hover'))scheduleClose();
  });
  pod.addEventListener('contextmenu',e=>{
    const side=e.target.closest('[data-side]');
    if(!side)return;
    e.preventDefault();cancelTimers();act('solo-'+side.dataset.side);
  });
}
function pointerUp(e){
  if(!holding)return;
  holding=false;
  if(e.pointerType==='mouse'&&!$('pod').matches(':hover'))scheduleClose();
}
document.addEventListener('pointerup',pointerUp);
document.addEventListener('pointercancel',pointerUp);
document.addEventListener('pointerdown',e=>{
  if(isOpen && !e.target.closest('#pod,#modes,#zoom,[data-try],[data-reset]') &&
     (!manualZoom || e.target.closest('#viewport')))reveal(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && isOpen && !$('guide').open){
    reveal(false,{keyboard:$('pod').contains(document.activeElement)});
  }
});

function demo(keep){
  const focused=document.activeElement?.dataset.act;
  mini();
  const m=modes(), can=st.mode===0;
  const body=can?player():st.mode===1?multi():st.mode===2?`<div class="timer"><strong id="clock">${times(st.remaining)}</strong>
  ${button('timing',st.timing?'pause':'play',st.timing?tr('一時停止','Pause'):tr('開始','Start'),'class="primary"')}${button('reset','reset',tr('リセット','Reset'))}</div>`:
  `<div class="stats">${['CPU',tr('メモリ','Memory'),tr('バッテリー','Battery')].map((n,i)=>`<div>${n}<strong>${['11%','12.4 GB','54%'][i]}</strong></div>`).join('')}<small>${tr('表示例 · 24種類から選択可能','Sample data · 24 metrics available')}</small></div>`;
  $('notch').innerHTML=`<div class="toolbar">
  ${button(can?'list':'album',can?'grid':'note',can?m[1]:m[0],`aria-pressed="${st.mode<2}"`)}
  ${button('shelf','archive',tr('ファイルの一時保管','File shelf'),`aria-pressed="${st.mode===4}"`)}<span></span>
  ${button('timer','timer',m[2],`aria-pressed="${st.mode===2}"`)}
  ${button('stats','bars',m[3],`aria-pressed="${st.mode===3}"`)}</div>
  ${st.mode===4?`<div class="shelf">${icon('archive')}<strong>${tr('ファイルを一時保管','File shelf')}</strong>${tr('Mac版では、ここにファイルをドラッグできます。','In the Mac app, drag files here to hold them.')}</div>`:body}`;
  $('modes').innerHTML=m.map((label,i)=>`<button data-act="mode-${i}" aria-pressed="${st.mode===i}">${icon(['note','grid','timer','bars'][i])}${label}</button>`).join('');
  $('instruction').dataset.hint=$('instruction').textContent=[
    tr('ジャケットを押すと、2つのプレーヤーが並びます。','Select the artwork to see both players.'),
    tr('片方だけ一時停止したり、ヘッドホンでソロ再生を試せます。','Pause one player or use the headphones to try solo mode.'),
    tr('5分間のタイマーを試せます。','Try a five-minute timer.'),
    tr('実際のアプリでは、表示する情報を変更できます。','Choose your own metrics in the Mac app.'),
    tr('ファイルの操作はMac版で利用できます。','File handling is available in the Mac app.')
  ][st.mode]+' '+tr('デモは無音です。','Silent demo.');
  $('notch').classList.toggle('listing',st.mode===1);
  paintProgress();
  const nextFocus=keep||focused;
  if(nextFocus && (isOpen||nextFocus.startsWith('mode-'))){
    const target=document.querySelector('[data-act="'+nextFocus+'"]') || $('notch').querySelector('button');
    if(!target.disabled)target.focus({preventScroll:true});
  }
}
function paintProgress(){
  if(!$('position'))return;
  $('position').textContent=times(st.progress);$('left').textContent='−'+times(243-st.progress);
  document.querySelector('[data-seek]').value=st.progress;
  document.querySelectorAll('.wave b').forEach((b,i)=>b.classList.toggle('lit',i<st.progress/243*58));
}



// Two independent waveforms echo the left and right players.
function spectrum(side){
  const bars=Array.from({length:62},(_,i)=>{
    const t=i/61;
    const envelope=Math.pow(Math.sin(Math.PI*t),.8);
    const height=4+envelope*(18+128*Math.abs(Math.sin(i*.113+side*1.9)*Math.cos(i*.36+side)*Math.cos(i*.83)));
    return `<rect x="${7*i}" y="${(90-height/2).toFixed(1)}" rx="2" width="3.7" height="${height.toFixed(1)}"/>`;
  });
  return `<svg class="spectrum side-${side}" viewBox="0 0 434 180" aria-hidden="true"><defs><linearGradient id="stream${side}"><stop stop-color="${side?'#639aff':'#ff9974'}"/><stop offset="1" stop-color="${side?'#ab71f0':'#ee6eb4'}"/></linearGradient></defs><g fill="url(#stream${side})">${bars.join('')}</g></svg>`;
}
const brand=()=>`<a class="brand" href="#home"><img src="./assets/icon.png" width="42" height="42" alt="">Notch Island</a>`;
const guideButton=()=>`<button class="try" data-guide>${tr('使い方を見る','How it works')}</button>`;
const legal=()=>tr('Developer ID署名・Apple公証は未取得です。macOSが初回起動をブロックする場合があります。','This app has no Developer ID signature or Apple notarization. macOS may block it from opening.');
const appleHelp=()=>`<a href="https://support.apple.com/${tr('ja-jp','en-us')}/102445" target="_blank" rel="noopener">${tr('Appleの安全ガイド','Apple’s safety guide')}</a>`;
const lifetime=()=>tr('一度の購入で、今後リリースするNotch Islandの全バージョンを追加料金なしで利用できます。メジャーアップデートも含みます。','Your purchase includes every future release of Notch Island at no extra cost, including major upgrades.');
function render(){
  document.documentElement.lang=lang;
  const openQuestions=Array.from(document.querySelectorAll('#faq details'),d=>d.open);
  $('skip').textContent=tr('デモへスキップ','Skip to the demo');
  document.title=tr('Notch Island — Macのノッチで音楽を操作','Notch Island — Music controls in your Mac notch');
  document.querySelector('meta[name="description"]').content=tr('ミュージックとSpotifyをノッチから個別に操作。Mac用アプリ、操作デモと使い方を日本語と英語で紹介。','Control Music and Spotify separately from your Mac notch. Try the interactive demo and explore the controls.');
  const available = Boolean(storeURL);
  const nav=tr(['機能','他との違い','よくある質問'],['Features','Compare','FAQ']);
  const examples=[
    ['grid',tr('止めたい方だけ、ワンクリック。','Pause the right player.'),tr('ミュージックで作業用の曲を流しながら、Spotifyで気になる曲を試聴。ノッチの左右にそれぞれ配置すれば、ポインタを合わせて押すだけで個別に再生・停止できます。','Listening to a playlist in Music and previewing a song in Spotify? Put one on each side of the notch and click either side to play or pause that source.')],
    ['solo',tr('ソロを解除したら、元の続きから。','Go solo, then pick up where you left off.'),tr('ヘッドホンを押すと、選んだ音源だけが残ります。解除すると、アプリが一時停止した曲や動画だけが、同じ内容なら再開します。','Click the headphones to hear one source. When you leave solo mode, only the tracks or videos the app paused resume, provided the content hasn’t changed.')],
    ['pin',tr('再生キーの操作先を固定。','Choose what your media key controls.'),tr('再生元をピン留めすれば、別のアプリを開いても再生キーの操作先はそのまま。対応する音源はジャケット上のスクロールで音量も変えられます。','Pin a source so your keyboard’s play key stays with it while you switch apps. Scroll on the artwork to adjust the volume of a supported player.')]];
  const questions=[
    [tr('自分のMacで使えますか？','Will it run on my Mac?'),tr('Appleシリコン搭載のMacとmacOS 14以降が対象です。Intel Macには対応していません。アプリはMacの言語設定に合わせて日本語または英語で表示されます。','Requires Apple silicon and macOS 14 or later. Intel Macs are not supported. The app uses English or Japanese based on your Mac’s language settings.')],
    [tr('起動時の警告について教えてください。','What if macOS blocks the app?'),legal()+' '+tr('入手元や安全性が確認できない場合、破損やマルウェアの警告が出た場合は起動を中止してください。管理されたMacでは利用できないことがあります。','Do not proceed if you cannot verify the source or see a damaged-app or malware warning. Managed Macs may restrict installation.')+' '+appleHelp()],
    [tr('YouTubeやChromeの別タブも操作できますか？','Can I control individual Chrome tabs?'),tr('macOSが選択中のChromeは通常の再生・停止に対応します。YouTubeなどのタブごとの操作には別途Chrome拡張が必要です。現在は手動導入のため、拡張機能を使えない環境もあります。','Standard controls work when macOS selects Chrome. Controlling individual tabs on supported sites such as YouTube requires the optional, manually installed Chrome extension. Some setups block it.')],
    [tr('どんな権限が必要ですか？','Which permissions does the app request?'),tr('音楽アプリの操作にはオートメーション、再生キーの固定にはアクセシビリティ、次の予定を表示する場合はカレンダーを使います。必要な機能だけ許可できます。','Automation is used to control music apps, Accessibility to pin your media key, and Calendar to show your next event. Grant only the permissions you need.')],
    [tr('永久無料アップデートとは？','What do lifetime updates include?'),lifetime()+' '+tr('決済後に保存した購入コードで、最新版を再ダウンロードできます。アプリが1日1回、新しい版を確認します。v1.10以降は「更新して再起動」を選ぶと、署名を確認してインストールします。更新頻度や将来のmacOSへの対応は保証していません。一部機能はmacOSの非公開APIに依存します。','Use your saved purchase code to download the latest version. The app checks daily. From v1.10, choose “Update and Restart” to verify and install the update. Release frequency and compatibility with every future macOS version aren’t guaranteed. Some features rely on private macOS APIs.')]];
  $('page').innerHTML=`
  <div class="intro" id="home">
  <header>${brand()}<nav>${nav.map((n,i)=>`<a href="#${['features','compare','faq'][i]}">${n}</a>`).join('')}</nav>
  <div class="right"><button data-lang lang="${tr('en','ja')}" class="language" aria-label="${tr('Switch to English','日本語に切り替え')}">${icon('globe')}${tr('EN','日本語')}</button>
  <a class="topBuy" href="#pricing"><span>${available?tr('購入','Buy'):tr('料金','Pricing')}</span></a></div></header>
  <section class="hero">
  ${spectrum(0)}${spectrum(1)}
  <h1>${tr('音楽の操作を、<wbr>ノッチに。','Your music, <wbr>in the notch.')}</h1>
  <p>${tr('SpotifyとApple Musicを同時に再生。<span>止めたいほうだけ、ワンクリック。</span>','Play Spotify and Apple Music together. <span>Pause just one with a click.</span>')}</p>
  <div class="actions"><button data-try class="purchase">${icon('circle')}${tr('同時再生を試す','Try both players')}</button>
    <a class="try" href="#pricing">${available?tr('299円で購入','Buy for ¥299'):tr('発売予定・299円','Coming soon · ¥299')}${icon('arrow')}</a>
  </div>
  <div class="terms">Apple silicon<i></i>macOS 14+<i></i>${tr('買い切り・永久無料更新','One-time purchase')}</div>
  </section>
  <section id="demo" tabindex="-1" aria-label="${tr('操作デモ','Interactive demo')}">
  <div id="viewport"><div class="machine">
    <svg class="hardware" viewBox="990 148 2274 1532" aria-hidden="true" focusable="false">
      <defs><clipPath id="lid"><path d="M990 193 Q990 128 1048 127 L3207 170 Q3264 171 3263 227 L3195 1666 Q3194 1690 3189 1695 L1004 1650 Q999 1641 999 1620 Z"/></clipPath></defs>
      <image href="./assets/macbook-pro.webp" width="4032" height="3024" clip-path="url(#lid)" transform="matrix(1 -.019 .0202 1 -3 40)"/>
      <path d="M1017 213H3240L3205 1607H1052Z" fill="#050509"/>
    </svg>
    <div class="display"><div class="scene">
      <img class="desktop" src="./assets/desktop.webp?v=3" alt="" width="3420" height="2224" fetchpriority="high">
      <div class="menubar" aria-hidden="true"><img src="./assets/finder.png?v=3" width="448" height="30" alt=""><img src="./assets/status.png?v=3" width="392" height="30" alt=""></div>
      <div class="pod" id="pod"><div class="shell">
        <div id="mini"></div>
        <div id="expanded" inert><div id="notch"></div></div>
      </div></div>
    </div></div>
  </div></div>
  <div class="pick">
    <div id="modes" role="group" aria-label="${tr('表示の切り替え','Demo views')}"></div>
    <div class="tools"><button type="button" id="zoom" aria-pressed="false"></button>
    <button data-reset aria-label="${tr('デモをリセット','Reset demo')}" title="${tr('デモをリセット','Reset demo')}">${icon('reset')}</button></div>
  </div>
  <p id="instruction" aria-live="polite"></p>
  </section>
  </div>
  <main><section id="features" class="block"><div class="feature-head">
  <h2>${tr('同時に流しても、<br>操作は別々。','Two players.<br>Separate controls.')}</h2>
  <p>${tr('アプリを行ったり来たりせずに、作業中の画面から音楽をコントロール。SwiftとAppKit、SwiftUIで作ったMac専用アプリです。','Keep your work in view while you control what’s playing. Built natively for Mac with Swift, AppKit and SwiftUI.')}</p></div>
  <div class="showcase"><figure><img width="1052" height="514" fetchpriority="low" decoding="async" src="./assets/players-${lang}.png" alt="${tr('実機で描画したミュージックとSpotifyの操作画面','Native Mac interface with individual controls for Music and Spotify')}"><figcaption>${tr('Mac版の表示例','Mac app preview · English interface')}</figcaption></figure>
  <div class="uses">${examples.map(([i,h,p])=>`<article>${icon(i)}<div><h3>${h}</h3><p>${p}</p></div></article>`).join('')}</div></div>
  <div class="feature-actions"><button class="try" data-try>${icon('grid')}${tr('2つの音源を操作する','Try the two players')}</button>${guideButton()}</div>
  </section>
  <section id="compare"  class="block"><h2>${tr('他のプレーヤーとの違い','How it compares')}</h2>
  <p>${tr('操作したい場面に合わせて選べます。','Pick the controls that fit the way you listen.')}</p>
  <div class="table">
  ${[
  ['Notch Island',tr('複数の音源を使い分けたい','For switching between sources'),tr('ノッチの左右に再生元を配置。個別操作、ソロと復帰、再生キーの固定をひとつの一覧で。','Two sources on the notch. Control each, solo and restore playback, or pin your play key in one list.')],
  [tr('macOS「再生中」','macOS Now Playing'),tr('標準機能で操作したい','For built-in controls'),tr('コントロールセンターから再生・一時停止、スキップ、再生位置の変更ができます。','Control Center provides play, pause, skip and seeking without switching windows.'),'https://support.apple.com/guide/mac-help/quickly-change-settings-with-control-center-mchlc9d0e1f2/mac'],
  ['NotchNook Pro',tr('音楽と予定をまとめたい','For an all-in-one workspace'),tr('歌詞や再生キュー、アプリ別音量に加えて、予定やファイルもノッチで扱えます。','Brings lyrics, queue, per-app volume, calendars and files into the notch.'),'https://getnotchnook.com/'],
  ['Boring Notch',tr('オープンソースで使いたい','For open-source customization'),tr('音楽操作とビジュアライザーを備え、ソースコードも公開しています。','Music controls and a visualizer, with the source code available on GitHub.'),'https://github.com/TheBoredTeam/boring.notch']
  ].map(([n,h,p,u])=>`<div>${u?`<a href="${u}" target="_blank" rel="noopener">${n}</a>`:`<b><img src="./assets/icon.png" alt="">${n}</b>`}<strong>${h}</strong><span>${p}</span></div>`).join('')}
  </div><small>${tr('各製品名のリンクは公式情報です。各製品の主な使い方を抜粋しています。','Follow the product links for official feature details.')}</small></section>
  <section id="pricing" class="block">
  <div><h2>${tr('一度の購入で、<br>これからの更新も。','Pay once.<br>Get every update.')}</h2>
  <p>${tr('Appleシリコン搭載のMac、macOS 14以降に対応。日本語と英語で使えます。','Requires an Apple silicon Mac with macOS 14 or later. Available in English and Japanese.')}</p>
  <div class="release">v${settings.version} · DMG · Apple silicon</div><button class="textbtn" data-updates>${tr('更新方法を見る','How to update')}</button></div>
  <div><b>${available?tr('買い切り','One-time purchase'):tr('発売前 · 予定価格','Coming soon · Planned price')}</b><strong class="amount">¥299</strong>
  <p>${tr('今後公開するメジャーアップデートも永久無料です。','All future updates are free, including major versions.')}</p>
  <p>${legal()} ${appleHelp()}</p>
  ${available?`<p><a class="purchase" href="${storeURL}/?lang=${lang}" target="_blank" rel="noopener">${tr('購入手続きへ','Continue to checkout')}${icon('arrow')}</a></p><p class="buyer-links"><a href="${storeURL}/library?lang=${lang}">${tr('購入済みの方','Your downloads')}</a> · <a href="${storeURL}/legal?lang=${lang}">${tr('販売者情報・返品条件','Seller & returns')}</a></p>`:''}</div></section>
  <section id="faq" class="block"><h2>${tr('よくある質問','Questions')}</h2>
  <div>${questions.map(([q,a],i)=>`<details ${openQuestions[i]?"open":""}><summary>${q}${icon("plus")}</summary><p>${a}</p></details>`).join('')}</div></section>
  </main><div class="photo-credit">${tr('MacBook Proの写真','MacBook Pro photo')} · <a href="https://commons.wikimedia.org/wiki/File:MacBook_Pro_16_(M1_Pro,_2021)_-_Wikipedia.jpg" target="_blank" rel="noopener">Premeditated</a> ${tr('撮影、DFlhb 色補正。ベゼルの切り抜き・画面合成を含む写真と共有画像','with color correction by DFlhb. Photo and share image with cropping and screen overlay')} · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></div>
  <div class="shop-contact"><a href="https://notch-island-live.kuto888885.workers.dev/legal?lang=${lang}">${tr('特定商取引法に基づく表記・返品条件','Seller, returns and privacy')}</a>
  <a href="mailto:kuuto9710@gmail.com">${tr('お問い合わせ','Contact support')}</a></div>
  <footer>${brand()}<button data-updates>${tr('アップデート','Updates')}</button><button data-lang>${icon('globe')}${tr('English','日本語')}</button></footer>`;
  demo();
  attachScreen();
}


function showGuide(updates=false){
  const steps=updates?[
    tr('メニューバーのNotch Islandから「アップデートを確認」を選びます。購入者版では1日1回の自動確認も選べます。','Choose “Check for Updates…” in the Notch Island menu. The buyer edition can check daily.'),
    tr('v1.10以降は「更新して再起動」を選択。初回更新時は購入コードを入力します。購入確認用の認証情報をキーチェーンに保存できます。','From v1.10, choose “Update and Restart”. Enter your purchase code the first time. You can save the verification token in Keychain.'),
    tr('旧版の方は、購入者ページから最新版を入手し、アプリを終了して入れ替えてください。安全性を確認できない場合は開かないでください。','For earlier versions, get the latest download, quit the app and replace it in Applications. Do not open it if you cannot verify the source.')
  ]:[
    tr('ミュージックとSpotifyを再生し、画面上部中央にポインタを合わせます。','Start playback in Music and Spotify and move your pointer to the top center of the screen.'),
    tr('止めたい音源の行で一時停止を押します。ヘッドホンを押すと、その音源だけを残せます。','Pause either row independently. Click its headphones to hear only that source.'),
    tr('ジャケットをスクロールすると音量調整、ピンを押すと再生キーの操作先を固定できます。','Scroll the artwork to adjust volume or click the pin to lock the media key to one player.')
  ];
  $('guide').innerHTML=`${button('close','close',tr('閉じる','Close'),'class="close"')}<img class="appIcon" alt="" src="./assets/icon.png">
  <h2 id="guidetitle">${updates?tr('アップデート方法','How to update'):tr('2つの音源を操作する','Control two players')}</h2>
  <ol>${steps.map(step=>`<li>${step}</li>`).join('')}</ol>
  ${updates?`<div class="warning">${storeURL?`<a href="${storeURL}/library?lang=${lang}" target="_blank" rel="noopener">${tr('購入者ページを開く','Open downloads')}</a><br>`:tr('発売前です。上記は購入者版の手順です。','Coming soon. These steps are for the buyer edition.')} ${legal()} ${appleHelp()}</div>`:`<button class="purchase" data-try>${tr('デモを試す','Try the demo')}</button>`}`;
  if(!$('guide').open)$('guide').showModal();
}
function restore(){
  if(st.solo===null)return;
  const other=1-st.solo;
  st.play[other]=st.saved;
  st.solo=null;
}
function changeTrack(i,d){
  st.tracks[i]=(st.tracks[i]+3+d)%3;
  st.positions[i]=0;
}
function act(key){
  let [a,i]=key.split('-');
  i=i===undefined?st.active:Number(i);
  switch(a){
    case 'mode':st.mode=i;break;
    case 'list':st.mode=1;break;
    case 'album':st.mode=0;break;
    case 'track':st.mode=0;st.active=i;break;
    case 'shelf':st.mode=4;break;
    case 'stats':st.mode=3;break;
    case 'timer':st.mode=2;break;
    case 'reset':st.remaining=300;st.timing=false;break;
    case 'timing':if(!st.remaining)st.remaining=300;st.timing=!st.timing;break;
    case 'play':case 'pinned':{
      if(a==='pinned')i=st.pin;
      const next=!st.play[i];
      if(st.solo!==null&&i!==st.solo)restore();
      st.play[i]=next;break;
    }
    case 'prev':case 'next':changeTrack(i,a==='next'?1:-1);break;
    case 'like':{const t=st.tracks[i];if(st.liked.has(t))st.liked.delete(t);else st.liked.add(t);break}
    case 'repeat':st.loop=!st.loop;break;
    case 'solo':
      if(st.solo!==null)restore();
      else{st.solo=i;st.saved=st.play[1-i];st.play[1-i]=false;}
      break;
    case 'pin':st.pin=st.pin===i?null:i;break;
    case 'unsolo':restore();break;
    case 'stop':st.solo=null;st.play=[false,false];break;
    case 'close':$('guide').close();return;
  }
  demo(key);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const touch=e.pointerType==='touch'||e.pointerType==='pen'||matchMedia('(max-width:760px)').matches;
  if(b.hasAttribute('data-expand')){
    reveal(true,{touch,keyboard:e.detail===0});
  }else if(b.hasAttribute('data-side')){
    cancelTimers();
    act('play-'+b.dataset.side);
  }else if(b.id==='zoom'){
    manualZoom=!$('viewport').classList.contains('zoomed');
    reveal(true);zoom(manualZoom);
    const top=$('viewport').getBoundingClientRect().top;
    if(top<0)$('viewport').scrollIntoView({block:'start'});
  }else if(b.hasAttribute('data-lang')){
    const footer=!!b.closest('footer');const url=new URL(location.href);
    lang=tr('en','ja');url.searchParams.set('lang',lang);
    history.replaceState(null,'',url);render();
    document.querySelector((footer?'footer':'header')+' [data-lang]').focus({preventScroll:true});
  }else if(b.hasAttribute('data-guide'))showGuide();
  else if(b.hasAttribute('data-updates'))showGuide(true);
  else if(b.hasAttribute('data-reset')){
    st=initial();manualZoom=true;zoom(true);reveal(true);demo();
  }else if(b.hasAttribute('data-try')){
    $('guide').close();st.mode=1;manualZoom=true;zoom(true);reveal(true);demo();
    $('viewport').scrollIntoView({block:'center'});
    if(!e.detail)document.querySelector('[data-act="play-1"]').focus({preventScroll:true});
  }else if(b.dataset.act){
    act(b.dataset.act);
    if(b.dataset.act.startsWith('mode-')){
      if(matchMedia('(max-width:760px)').matches){manualZoom=true;zoom(true)}
      showFromMenu(touch);
    }
  }
});
document.addEventListener('input',e=>{
  const s=e.target;
  if(s.hasAttribute('data-seek')){st.progress=+s.value;paintProgress()}
  if(s.hasAttribute('data-vol')){st.vol[+s.dataset.vol]=+s.value;s.parentNode.firstChild.textContent=s.value+'%'}
});
document.addEventListener('wheel',e=>{
 const tile=e.target.closest('.info,.sleeve,[data-side],.single .cover');
 if(!tile||!e.deltaY)return;
 e.preventDefault();
 const i=tile.hasAttribute('data-side')?Number(tile.dataset.side):tile.matches('.info')?Number(tile.dataset.act.slice(-1)):st.active;
 st.vol[i]=Math.max(0,Math.min(100,st.vol[i]-Math.sign(e.deltaY)*3));
 const s=document.querySelector('[data-vol="'+i+'"]');
 if(s){s.value=st.vol[i];s.parentNode.firstChild.textContent=s.value+'%'}
 if(!isOpen)cancelTimers();
 clearTimeout(volumeTask);
 $('vol-note')?.remove();
 const readout=document.createElement('span');
 readout.id='vol-note';
 readout.textContent=st.vol[i]+'%';
 (tile.closest('button')||tile).appendChild(readout);
 volumeTask=setTimeout(()=>readout.remove(),900);
},{passive:false});
setInterval(()=>{
  if(document.hidden)return;
  if(st.timing){
    if(--st.remaining<=0){st.timing=false;if(st.mode===2)demo()}
    if($('mini-clock'))$('mini-clock').textContent=times(st.remaining);
    if($('clock'))$('clock').textContent=times(st.remaining);
  }
  if(st.play.some(Boolean)&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    let redraw=false;
    for(const i of [0,1])if(st.play[i] && ++st.positions[i]>243){
      st.positions[i]=0;
      if(!st.loop){changeTrack(i,1);redraw=true}
    }
    if(redraw && st.mode<2)demo();
    else paintProgress();
  }
},1000);
render();
function linkedPanel(){
  if(location.hash==='#updates'||location.hash==='#guide') showGuide(location.hash==='#updates');
}
window.addEventListener('hashchange',linkedPanel);
$('guide').addEventListener('close',()=>{
  if(['#updates','#guide'].includes(location.hash))history.replaceState(null,'',location.pathname+location.search);
});
linkedPanel();

