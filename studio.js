const q=s=>document.querySelector(s),all=s=>document.querySelectorAll(s),root=document.documentElement;
const themes={auto:'자동',light:'화이트',dark:'다크'};
function theme(mode){
 root.dataset.theme=mode;
 q('#theme span').textContent=themes[mode];
 q('#theme').setAttribute('aria-label','화면 모드 변경 · 현재 '+themes[mode]);
 q('#theme svg').style.transform=mode==='light'?'rotate(180deg)':mode==='dark'?'rotate(90deg)':'';
 try{localStorage.npTheme=mode}catch{}
}
theme(root.dataset.theme||'auto');
q("#theme").onclick=()=>theme(({auto:matchMedia('(prefers-color-scheme: dark)').matches?'light':'dark',dark:matchMedia('(prefers-color-scheme: dark)').matches?'auto':'light',light:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'auto'})[root.dataset.theme]);
const dlg=q('dialog'),video=q('video'),frames=['32','37','35','38','16','11','17','18'];
function art(n){
 let [sheet,pos]=frames[n];
 return '<span class="pic" style="background-image:url('+sheet+'.webp);background-position:'+pos%3*50+'% '+Math.floor(pos/3)*50+'%"></span>'
}
const titles=['주차장의 이변','Ink Break'];
let current=0;
function move(d){
 current=(current+d+8)%8;
 q('#gallery .thumb').innerHTML=art(current);
 q('#count').textContent=current+1+' / 8'
}
function show(k,n=0){
 q('#title').textContent=titles[k];q('#gallery').hidden=!!k;video.hidden=!k;
 dlg.showModal();if(k)video.play().catch(()=>{});else{current=n;move(0)}
}
q('#close').onclick=()=>dlg.close();dlg.onclose=()=>video.pause();
q('#prev').onclick=()=>move(-1);q('#next').onclick=()=>move(1);
dlg.onkeydown=e=>{if(video.hidden&&['ArrowLeft','ArrowRight'].includes(e.key))move(e.key==='ArrowLeft'?-1:1)};
let slide=0;
let en=false,selected=0,paused=false;
function names(text){
 return text.replace(/\{(\w+)\}(은)?/g,(token,key,topic)=>{
  const name=characters[key]?.[en?'en':'ko'];
  if(!name)return token;
  return name+(topic?((name.charCodeAt(name.length-1)-44032)%28?'은':'는'):'')
 })
}
const tr=(ko,eng)=>names(en?eng:ko);
const labels=['노란 슈퍼카','마주 선 두 사람','주차장의 낯선 남자','떠오른 열쇠','눈빛이 바뀌는 순간','움직이는 슈퍼카','손끝의 힘','주차선 위로'];
const english=['The yellow coupe','Face to face','The stranger','A floating key','Ice-blue eyes','The car moves','At her fingertips','Between the lines'];
function hero(d){
 slide=(slide+d+3)%3;
 const film=slide===2;
 q('#heroOpen').innerHTML=(film?'<span class="pic ink"></span>':art(slide?5:4))+'<span class="center">'+(film?'▶':'↗')+'</span><span class="cap"><small>'+tr(film?'수묵 애니메이션':'{lead} 시리즈',film?'Ink animation':'{lead} series')+'</small><strong>'+(film?'Ink Break':titles[0])+'</strong>'+ (film?tr('25초 · 영상 재생','25s · Play film'):tr('EP. 01 · 스틸컷 보기','EP. 01 · View stills'))+'</span>';
 q('.controls span').innerHTML=[0,1,2].map(n=>'<i class="'+(n===slide?'active':'')+'"></i>').join('')
}
q('#heroOpen').onclick=()=>show(+(slide===2),slide?5:4);
all('.controls button').forEach((b,n)=>b.onclick=()=>hero(n?1:-1));
function swipe(el,fn){let x;el.ontouchstart=e=>x=e.touches[0].clientX;el.ontouchend=e=>{let dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>45)fn(dx<0?1:-1)}}
swipe(q('.hero'),hero);swipe(q('#gallery'),move);
function series(k){
 selected=k;
 all('.tabs button').forEach((b,n)=>b.setAttribute('aria-pressed',n===k));
 q('#synopsis').innerHTML=k?tr('<p>흰 검을 든 검객과 먹물로 빚어진 용이 한지 위에서 맞붙습니다.</p>','<p>A swordswoman faces a dragon made of ink on Korean paper.</p>'):tr('<p>{lead}은 손끝으로 물건을 움직입니다. 염력을 쓸 때마다 갈색 눈동자가 얼음빛으로 변합니다.</p><p><b>EP. 01　주차장의 이변</b> · 주차 두 칸을 차지한 슈퍼카가 공중에 떠오릅니다.</p><small>제작 중 · 스틸컷을 누르면 크게 볼 수 있습니다.</small>','<p>{lead}’s brown eyes turn ice blue when she moves objects with her mind.</p><p><b>EP. 01　Parking Shift</b> · A coupe parked across two spaces rises into the air.</p><small>In production · Select a still to enlarge it.</small>');
 q('#works').innerHTML=(k?[0]:frames).map((_,n)=>'<button class="work"><span class="thumb '+(k?'ink':'')+'">'+(k?'':art(n))+'<span class="center">'+(k?'▶':'↗')+'</span></span><span class="legend">'+(k?'Ink Break':(en?english:labels)[n])+'<span>'+(k?'▶ 00:25':'STILL 0'+(n+1))+'</span></span></button>').join('');
 all('#works button').forEach((b,n)=>b.onclick=()=>show(k,n))
}
all('[data-tab]').forEach(b=>b.onclick=()=>series(+b.dataset.tab));
document.addEventListener('click',e=>{if(!e.target.closest('summary'))q('details').open=false});
all('.copy').forEach(b=>b.onclick=async()=>{let id=b.parentNode.querySelector('strong').textContent;try{await navigator.clipboard.writeText(id);b.textContent=tr('복사됨','Copied');setTimeout(()=>b.textContent=tr('복사','Copy'),1500)}catch{prompt(tr('아이디 복사','Copy handle'),id)}});
const pause=document.createElement('button');q('.controls').append(pause);
paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
function pauseLabel(){pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?tr('자동 넘김 시작','Start slideshow'):tr('자동 넘김 정지','Pause slideshow'))}
pause.onclick=()=>{paused=!paused;pauseLabel()};
setInterval(()=>{if(!paused&&!document.hidden&&!dlg.open&&!q('.hero').matches(':hover')&&!q('#heroOpen').matches(':focus'))hero(1)},3500);
const translations={
'{lead} 시리즈':'{lead} Series','그 외 작품':'Other Works','인스타그램 · 노드팍':'Instagram · Node Park','{lead}':'{lead}','실사 시리즈':'Live-action series','제작 중':'In production',
'눈동자가 얼음빛으로 변하면 {lead}의 염력이 깨어납니다. 첫 에피소드와 촬영 뒷이야기를 릴스로 선보일 예정입니다.':'When her eyes turn ice blue, {lead} can move objects with her mind. Watch for her first episode and behind-the-scenes Reels.',
'X · 노드팍':'X · Node Park','1만':'10K','팔로워 달성':'Followers reached','달성 시점':'Milestone date',
'AI 영상 모델을 직접 써 보고 결과를 비교합니다. 캐릭터의 얼굴을 유지하는 방법부터 액션 장면을 다듬는 과정까지 공유합니다.':'I test AI video models and share how I keep faces consistent and refine action scenes.',
'페이스북 · 노드팍':'Facebook · Node Park','공식 페이지 ↗':'Official Page ↗','디지털 크리에이터':'Digital creator','{lead} 시리즈와 단편 애니메이션의 공개 소식을 페이스북에서 받아보세요.':'Follow us on Facebook for new episodes of the {lead} series and animated shorts.',
'시리즈':'Series','주차장의 이변':'Parking Shift','채널':'Channels','협업':'Brands','서비스':'Services','문의':'Contact','광고 문의':'Contact','AI 숏드라마 · 애니메이션 스튜디오':'AI short drama & animation studio',
'평범한 일상에,':'Everyday life,','초능력 한 장면.':'extraordinary powers.',
'지하 주차장에서 차 한 대가 떠오릅니다.':'A car floats above a parking garage floor. ','한지 위에서는 먹물이 용으로 깨어납니다.':'A dragon rises from ink on paper.',
'노드팍 스튜디오는 오리지널 캐릭터의 이야기를':'Node Park Studio creates original characters','AI 실사 숏드라마와 애니메이션으로 만듭니다.':'for live-action AI shorts and animation.',
'광고 문의하기 ↗':'Work with us ↗','대표작 보기 ↓':'View work ↓','오리지널 작품':'Originals','드라마 스틸컷':'Drama stills','25초':'25s','수묵 액션 단편':'Ink animation',
'브랜드 협업':'Brand collaborations','크리에이터 파트너로 참여해 AI 영상 제작 도구를 테스트합니다.':'We test AI video tools as a creator partner.',
'협업 제안':'Creative partnerships','제품을 이야기 속 소품으로 활용하거나, 같은 장면을 여러 AI 모델로 제작해 차이를 보여드립니다.':'We weave products into stories and compare video models using the same scene.',
'제작 서비스':'Services','브랜드 숏드라마':'Branded short dramas','제품이 주인공의 선택을 바꾸는 순간을 짧은 드라마로 만듭니다.':'A short drama about the moment your product changes a character’s decision.',
'캐릭터와 장면 설계':'Character and scene design','한국어 대사와 영어 자막':'Korean dialogue with English subtitles','제작 문의 ↗':'Get in touch ↗',
'액션 애니메이션':'Action animation','한지와 먹물의 질감을 살려 액션 장면과 캐릭터 티저를 제작합니다.':'Action sequences and character teasers with the texture of ink on Korean paper.',
'캐릭터 디자인과 동선 설계':'Character design and choreography','세로형 숏폼 편집':'Vertical video editing','AI 영상 도구 비교':'AI video comparisons',
'같은 장면을 여러 모델로 제작해 표정과 움직임의 차이를 비교합니다.':'We compare facial expressions and movement across models in the same scene.',
'동일한 레퍼런스와 프롬프트':'Identical references and prompts','결과 영상과 제작 과정 분석':'Video and workflow analysis',
'제품이나 서비스 소개, 희망 채널, 영상 길이와 일정을 DM으로 보내주세요.':'DM us your product, preferred channel, video length and timeline.',
'인스타그램':'Instagram','DM 보내기 ↗':'Send DM ↗','복사':'Copy','프로필 열기 ↗':'Open profile ↗','맨 위로 ↑':'Back to top ↑','← 이전':'← Prev','다음 →':'Next →'};
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),texts=[];
while(walker.nextNode()){const node=walker.currentNode,key=node.data.trim();if(translations[key])texts.push([node,node.data,node.data.replace(key,translations[key])])}
function language(value){
 en=value;root.lang=en?'en':'ko';q('#lang').textContent=en?'한국어':'EN';
 for(const [node,ko,eng] of texts)node.data=tr(ko,eng);
 titles[0]=tr('주차장의 이변','Parking Shift');
 hero(0);series(selected);pauseLabel();
 try{localStorage.npLang=root.lang}catch{}
}
q('#lang').onclick=()=>language(!en);
let lang;try{lang=localStorage.npLang}catch{}language(lang?lang==='en':navigator.language.startsWith('en'));
