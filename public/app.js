const S=[
 {id:'first',name:'Opt in to a reminder',watch:'Do they understand what they are saying yes to? Do they mind being asked about work years?'},
 {id:'notif',name:'Salary-day reminder',watch:'Is payday the right moment? Would they open it, or tap Later?'},
 {id:'home',name:'Home card',watch:'Do they notice the card on their own? Does "Not now" feel safe to press?'},
 {id:'q1',name:'My goal',watch:'Is the question quick and clear? Note any word they pause on.'},
 {id:'q2',name:'When I need it',watch:'Do they expect the app to pick something from these answers? Do they read the note that it will not?'},
 {id:'learn',name:'Fund types guide',watch:'Which types do they open? Can they explain one back in their own words?'},
 {id:'list',name:'Full fund list',watch:'How do they narrow the list down? Where do they get stuck without a suggestion?'},
 {id:'fund',name:'Fund page',watch:'Which of the 4 facts do they look at first? Do they go back and open another fund?'},
 {id:'amount',name:'Amount',watch:'Monthly or one-time: which do they pick, and why?'},
 {id:'review',name:'Check',watch:'Do they feel it was their own choice? Is anything missing before they would confirm?'},
 {id:'done',name:'Done',watch:'Ask: how sure do you feel now, from 1 to 5? Compare with before.'},
 {id:'sips',name:'SIPs tab',watch:'Do they see the difference between an auto-debit and a new choice?'},
 {id:'you',name:'You tab',watch:'Can they find and change the salary-day reminder?'},
 {id:'ask',name:'Ask Next Step',watch:'What do they ask in their own words? Do they open the source? How do they react when it declines?'}
];
const FLOWN=11;
const Q={
 q1:{t:'What is this money for?',s:'Your own note. There is no wrong answer.',k:'goal',o:[['safety','A safety cushion','For surprises like a hospital bill'],['buy','Something I want to buy','A bike, a trip, a laptop'],['grow','Long-term savings','No fixed plan yet'],['unsure','Not sure yet','That is fine too']]},
 q2:{t:'When might you need this money?',s:'Also just for your note.',k:'when',o:[['lt1','Within a year',''],['1to3','In 1 to 3 years',''],['3to5','In 3 to 5 years',''],['5p','After 5 years or more',''],['unsure','Not sure yet','']]}
};
const label=(q,v)=>(Q[q].o.find(o=>o[0]===v)||['','Not added'])[1];
/* Both lists are A to Z and never change with the user's answers. */
const TYPES=[
 ['Flexi cap funds','Shares of companies of any size, chosen by a fund manager.','Can rise or fall a lot, and may stay down for years.','Usually 1 to 3 working days. Some charge an exit fee.'],
 ['Hybrid funds','A mix of shares and loans (debt).','Can rise or fall. The more shares it holds, the more it can move.','Usually 1 to 3 working days. Some charge an exit fee.'],
 ['Index funds','The same shares as a market index, such as the Nifty 50.','Moves up and down with that index, and may stay down for years.','Usually 1 to 3 working days. Some charge an exit fee.'],
 ['Liquid funds','Very short loans to banks, companies and the government.','Usually moves little, but it can lose money. It is not a bank deposit.','Usually 1 to 3 working days. Some charge a small fee in the first few days.'],
 ['Short duration funds','Loans to companies and the government, for about 1 to 3 years.','Can dip when interest rates rise or a borrower does not pay.','Usually 1 to 3 working days. Some charge an exit fee.']
];
const RL=['Low','Low to moderate','Moderate','Moderately high','High','Very high'];
const COL={Equity:'#5367ff',Hybrid:'#a8590f',Debt:'#7a5af8'};
/* name, group, type, risk, expense ratio, minimum, exit fee */
const F=[
 ['Sample Balanced Fund','Hybrid','Hybrid funds',4,'0.62%',500,'1% if sold within 1 year'],
 ['Sample Banking Debt Fund','Debt','Short duration funds',2,'0.34%',500,'None'],
 ['Sample Conservative Hybrid Fund','Hybrid','Hybrid funds',3,'0.55%',500,'1% if sold within 1 year'],
 ['Sample Everyday Liquid Fund','Debt','Liquid funds',1,'0.18%',100,'Small fee in the first 7 days'],
 ['Sample Flexi Cap Fund','Equity','Flexi cap funds',5,'0.71%',500,'1% if sold within 1 year'],
 ['Sample Large Index Fund','Equity','Index funds',5,'0.20%',100,'None'],
 ['Sample Multi Company Flexi Fund','Equity','Flexi cap funds',5,'0.84%',100,'1% if sold within 1 year'],
 ['Sample Next 50 Index Fund','Equity','Index funds',5,'0.31%',500,'None'],
 ['Sample Overnight Plus Liquid Fund','Debt','Liquid funds',1,'0.15%',500,'Small fee in the first 7 days'],
 ['Sample Short Duration Fund','Debt','Short duration funds',2,'0.40%',100,'None']
];
const nth=n=>n+(n>3&&n<21?'th':['th','st','nd','rd'][n%10]||'th');
const payName=p=>p==='last'?'the last day':'the '+nth(+p);
/* A SIP starts the day after payday. The 28th and the last day roll over to the 1st, because February has no 29th. */
const dayAfter=p=>p==='last'||+p>=28?1:+p+1;
const sipDay=()=>st.sipDay??dayAfter(st.payday);
/* The demo is set on payday in January, so an earlier day of the month means February. */
const firstDebit=()=>sipDay()+(st.payday!=='last'&&sipDay()>+st.payday?' January':' February');
const WORK=[['lt1','Under 1 year'],['1to3','1 to 3 years'],['3p','More than 3 years'],['no','Not working yet']];
const ASK=['What is an exit load?','What does the risk-o-meter show?','What happens if I miss a SIP instalment?','Which fund should I buy?'];
const fresh=()=>({i:0,goal:null,when:null,fund:null,mode:'sip',amt:null,remind:false,payday:null,sipDay:null,work:null,conf:null,done:null,snooze:false,skips:0,q:'',cat:'All',open:null,back:'learn',asks:[],askText:'',asking:false,askBack:2});
let st={...fresh(),app:true};
const $=i=>document.getElementById(i),scr=$('scr');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const inr=n=>'₹'+Number(n).toLocaleString('en-IN');
const ini=n=>n.replace('Sample ','').split(' ').slice(0,2).map(w=>w[0]).join('');
const fund=()=>F[st.fund??0];
const amtOk=()=>(st.amt||0)>=fund()[5]&&(st.mode==='once'||!!st.payday);
const sb=`<div class="sb"><span>10:02</span><span>5G ▮▮▮</span></div><div class="cn">Concept prototype · dummy data · not investment advice</div>`;
const I={home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',list:'<path d="M4 19V10M10 19V5M16 19v-6M2 19h20"/>',sips:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',you:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>',back:'<path d="M15 5l-7 7 7 7"/>',spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',check:'<path d="M5 12l5 5 9-10"/>',book:'<path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z"/>'};
const ic=(k,w)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w||1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
const tabs=a=>`<nav class="tabs">${[['home','Home'],['list','Mutual funds'],['sips','SIPs'],['you','You']].map(([k,l])=>`<button data-tab="${k}" ${a===k?'aria-current="page"':''}>${ic(k,a===k?2.2:1.8)}${l}</button>`).join('')}</nav>`;
const hdr=t=>`<div class="hdr">${t?`<span class="ttl">${t}</span>`:'<span class="mark"></span><span class="ttl">Next Step</span>'}<span class="sp"></span><button class="ib" data-tab="list" aria-label="Search funds">${ic('search')}</button><button class="av" data-tab="you" aria-label="Profile">A</button></div>`;
const bar=n=>`<div class="top"><button class="ib" data-go="back" aria-label="Back">${ic('back',2)}</button><span class="sp"></span><button class="lk" data-go="notnow">Not now</button></div>${n?`<div class="steps">${[1,2,3].map(j=>`<i class="${j<=n?'on':''}"></i>`).join('')}</div>`:''}`;
const foot=(lbl,dis,go='next')=>`<div class="foot"><button class="btn" data-go="${go}" ${dis?'disabled':''}>${lbl}</button></div>`;
const dot=(f)=>`<span class="fl" style="background:${COL[f[1]]}">${ini(f[0])}</span>`;
const pick=(k,label,opts,v,ph)=>`<label class="sel"><span class="vh">${label}</span><select data-sel="${k}">${ph?`<option value="" ${v==null?'selected':''} disabled>${ph}</option>`:''}${opts.map(([o,t])=>`<option value="${o}" ${String(v)===String(o)?'selected':''}>${t}</option>`).join('')}</select>${ic('back',2)}</label>`;
const range=n=>Array.from({length:n},(_,j)=>[j+1,nth(j+1)]);
const days=()=>pick('payday','Payday',[...range(28),['last','Last day of the month']],st.payday,'Pick a date');
/* The round chat button sits outside the screen's HTML, so its ring keeps turning while screens redraw.
   It shows on every screen except the chat itself. Where there are buttons at the bottom, it gets its own space beside them. */
const placeFab=chat=>{$('fab').hidden=chat;if(chat)return;const f=scr.querySelector('.foot');scr.classList.toggle('hasfab',!f);
 scr.parentNode.style.setProperty('--fab',(f?(f.offsetHeight-56)/2:92)+'px')};
const askHint='<p class="rl" style="margin-top:14px">Not sure what a word means? Tap the robot.</p>';
const bot='<span class="bot"><svg viewBox="0 0 48 48" aria-hidden="true"><use href="#robo"/></svg></span>';
const askBtn=q=>`<button data-ask="${esc(q)}" ${st.asking?'disabled':''}>${esc(q)}</button>`;
/* Says where an answer came from. "Live AI" appears only when a model wrote it just now. */
const by=(a,q)=>a.by==='live'?'<p class="by live">Live AI</p>':a.by==='stored'?`<p class="by">Saved answer${q.toLowerCase()===a.question.toLowerCase()?'':`, to: “${esc(a.question)}”`}</p>`:a.by==='closest'?`<p class="by">Closest saved answer, to: “${esc(a.question)}”</p>`:'';
const topics=()=>{const t=window.helper?.topics;return t?`<p class="rl" style="margin:18px 0 8px;color:var(--head)">All ${t.reduce((n,x)=>n+x[1].length,0)} saved questions</p>${t.map(([n,q])=>`<details class="top-q"><summary>${esc(n)}<small>${q.length}</small></summary><div class="sugg">${q.map(askBtn).join('')}</div></details>`).join('')}`:''};
const planNote=()=>st.goal?`<div class="note"><b style="font-weight:500">My note:</b> ${label('q1',st.goal)}${st.when?' · '+label('q2',st.when):''}</div>`:'';
const rows=()=>F.map((f,j)=>[f,j]).filter(([f])=>(st.cat==='All'||f[1]===st.cat)&&f.slice(0,3).join(' ').toLowerCase().includes(st.q.toLowerCase())).map(([f,j])=>`<button class="li" data-fund="${j}">${dot(f)}<span class="mid"><span class="nm">${f[0]}</span><small>${f[2]}</small></span><span class="r"><small>Risk</small><b>${RL[f[3]]}</b></span></button>`).join('')||'<p class="empty">No sample funds match.</p>';
const doneSip=()=>st.done&&st.done.mode==='sip'?st.done:null;
const card=()=>st.done?`<div class="box"><b style="color:var(--head);font-weight:500">Your second investment is set</b><br><span class="rl">${F[st.done.fund][0]} · ${inr(st.done.amt)}${st.done.mode==='sip'?' monthly':' one time'}. You chose this.</span></div>`
 :st.skips>1?''
 :st.snooze?`<div class="box"><span class="rl">Next Step is hidden for 7 days.</span> <button class="lk" data-go="q1">Open it anyway</button></div>`
 :`<div class="nb"><span class="ic">${ic('spark')}</span><span style="flex:1"><b>Plan your next investment</b><p>Note your goal, read a short guide to fund types, then choose from the full list. We never pick for you.</p><span class="row2"><button class="btn" data-go="q1">Start</button><button class="btn out" data-go="notnow">Not now</button></span></span></div>`;
const homeBody=()=>`${hdr()}
  <div class="ut"><button aria-current="true">Explore</button><button data-tab="sips">SIPs</button><button data-tab="you">Profile</button></div>
  ${card()}
  <div class="sec"><b>Your investments</b><button data-tab="sips">See SIPs</button></div>
  <div class="box inv"><div><div class="k">You have put in</div><div class="v">₹1,000</div></div><div style="text-align:right"><div class="k">First SIP</div><div style="font-size:14px;color:var(--head)">Large Index Fund</div></div></div>
  <div class="sec"><b>Browse mutual funds</b><button data-tab="list">All, A to Z</button></div>
  <div class="coll" style="grid-template-columns:repeat(3,1fr)">${['Debt','Equity','Hybrid'].map(c=>`<button data-cat-open="${c}"><i style="color:${COL[c]}">${ic('list')}</i>${c}</button>`).join('')}</div>
  <button class="li" data-go="guide" style="margin-top:8px"><span class="fl" style="background:var(--mint);color:var(--gt)"><span style="width:18px;height:18px;display:block">${ic('book')}</span></span><span class="mid"><span class="nm">Guide to fund types</span><small>Plain words, the same for everyone</small></span></button>
  <p class="rl" style="margin-top:18px">Sample data. Aditi is a made-up user.</p>`;
const V={
 first:()=>`${sb}<div class="body"><div class="ok sm">${ic('check',2.4)}</div><h2 style="text-align:center">Your first SIP is set</h2><p class="sub" style="text-align:center">₹1,000 a month in Sample Large Index Fund</p>
  <div class="box" style="margin-bottom:10px"><b style="font-weight:500;color:var(--head);font-size:16px">How long have you been working?</b><p class="rl" style="margin:4px 0 0">Optional. It never changes the funds or the guide you see.</p><div class="chips two">${WORK.map(([v,l])=>`<button data-k="work" data-v="${v}" aria-pressed="${st.work===v}">${l}</button>`).join('')}</div></div>
  <div class="box"><b style="font-weight:500;color:var(--head);font-size:16px">Want a reminder on salary day?</b><p class="rl" style="margin:4px 0 12px">One message a month, on the day you get paid, to plan your next investment. Off unless you say yes.</p><span class="rl" style="color:var(--head)">When does your salary arrive?</span>${days()}</div></div>
  <div class="foot"><button class="btn" data-go="optin" ${st.payday?'':'disabled'}>Yes, remind me</button><button class="btn txt" data-go="optout">No thanks</button></div>`,
 notif:()=>`${sb}<div class="body">${homeBody()}</div>${tabs('home')}
  <div class="dim"><div class="hn" style="flex-direction:column"><div style="display:flex;gap:11px"><span class="ap"></span><span><b>Next Step</b> <small>· salary day, now</small><p>The reminder you asked for: want to plan your next investment? You decide what, how much, or not at all.</p></span></div>
  <div class="hna"><button data-go="open">Open</button><button data-go="later">Later</button></div></div></div>`,
 home:()=>`${sb}<div class="body">${homeBody()}</div>${tabs('home')}`,
 q:k=>{const q=Q[k],n=+k[1];return`${sb}<div class="body">${bar(n)}<h2>${q.t}</h2><p class="sub">${q.s}</p>
  ${q.o.map(o=>`<button class="opt" data-k="${q.k}" data-v="${o[0]}" aria-pressed="${st[q.k]===o[0]}"><b>${o[1]}</b>${o[2]?`<small>${o[2]}</small>`:''}</button>`).join('')}
  <p class="rl">Your answer is saved as your own note. It does not change which funds you see.</p></div><div class="foot"><button class="btn" data-go="next" ${st[q.k]?'':'disabled'}>Next</button><button class="btn txt" data-go="skip">Skip</button></div>`},
 learn:()=>`${sb}<div class="body">${bar(3)}<h2>5 fund types in plain words</h2><p class="sub">Tap any to open. In A to Z order.</p><span class="same">Everyone sees this same page</span>
  ${TYPES.map((t,j)=>`<div class="acc"><button data-acc="${j}" aria-expanded="${st.open===j}"><b>${t[0]}</b>${ic('back',2)}</button>${st.open===j?`<dl><dt>What it holds</dt><dd>${t[1]}</dd><dt>What can go wrong</dt><dd>${t[2]}</dd><dt>Getting money out</dt><dd>${t[3]}</dd></dl>`:''}</div>`).join('')}
  ${askHint}<p class="rl" style="margin-top:12px">General information, not a recommendation. All mutual funds carry risk.</p></div>${foot('See all funds')}`,
 list:()=>`${sb}<div class="body">${hdr('Mutual funds')}
  <label class="srch">${ic('search')}<input id="q" type="search" placeholder="Search sample funds" aria-label="Search sample funds" value="${esc(st.q)}"></label>
  <div class="chips" style="justify-content:flex-start;margin:12px 0 8px">${['All','Debt','Equity','Hybrid'].map(c=>`<button data-k="cat" data-v="${c}" aria-pressed="${st.cat===c}">${c}</button>`).join('')}</div>
  <p class="rl" style="margin:0">Every fund in this demo, A to Z. Not ranked and not matched to you. <button class="lk" data-go="guide" style="padding:0;font-size:12.5px;min-height:24px">Read the guide</button></p>
  <div id="mfl">${rows()}</div><p class="rl" style="margin-top:12px">Made-up funds and numbers.</p></div>${tabs('list')}`,
 fund:()=>{const f=fund();return`${sb}<div class="body"><div class="top"><button class="ib" data-go="back" aria-label="Back to all funds">${ic('back',2)}</button><span class="sp"></span></div>
  <div style="display:flex;gap:12px;align-items:center;margin-bottom:16px">${dot(f)}<span><h2 style="margin:0">${f[0]}</h2><span class="rl">${f[1]} · ${f[2]}</span></span></div>
  <b style="font-weight:500;color:var(--head);margin-bottom:8px">4 things to check on any fund</b>
  <dl class="chk"><dt>1. Risk level</dt><dd><b>${RL[f[3]]}</b><small>How much its value can move, from Low to Very high.</small></dd><dt>2. Yearly cost (expense ratio)</dt><dd><b>${f[4]}</b><small>About ₹${(parseFloat(f[4])*10).toFixed(2)} a year on every ₹1,000.</small></dd><dt>3. Fee for taking money out (exit load)</dt><dd><b>${f[6]}</b></dd><dt>4. What it holds</dt><dd>${TYPES.find(t=>t[0]===f[2])[1]}</dd></dl>
  <p class="rl" style="margin-top:12px">Every fund page has these same 4 facts. Minimum ${inr(f[5])}. Past returns are left out on purpose: they do not tell you what happens next. Sample data as on 24 Dec 2026.</p>${askHint}</div>${foot('Choose this fund')}`},
 amount:()=>{const f=fund();return`${sb}<div class="body">${bar()}<div style="display:flex;gap:10px;align-items:center;margin-bottom:14px">${dot(f)}<b style="font-weight:500;color:var(--head)">${f[0]}</b></div>
  <div class="uts"><button data-k="mode" data-v="sip" aria-pressed="${st.mode==='sip'}">MONTHLY SIP</button><button data-k="mode" data-v="once" aria-pressed="${st.mode==='once'}">ONE-TIME</button></div>
  <div class="rl" style="text-align:center;margin-bottom:6px">${st.mode==='sip'?'Monthly amount':'Amount'}</div>
  <label class="amt">₹<input id="amt" type="number" inputmode="numeric" min="${f[5]}" step="100" placeholder="0" value="${st.amt??''}" aria-label="Amount in rupees"></label>
  <p class="rl" style="text-align:center;margin:12px 0 22px">You decide the amount. Minimum ${inr(f[5])}.</p>
  ${st.mode==='sip'?`<div class="box"><span class="rl" style="color:var(--head)">When does your salary arrive?</span>${days()}${st.payday?`<span class="rl" style="color:var(--head);display:block;margin-top:14px">SIP date, every month</span>${pick('sipDay','SIP date',range(28),sipDay())}<div class="rl">Set to the day after your payday, so the money is there. You can change it.</div>`:''}</div>`:'<div class="box"><span class="rl">You can start a monthly SIP any time later.</span></div>'}
  </div>${foot('Continue',!amtOk())}`},
 review:()=>{const f=fund();return`${sb}<div class="body">${bar()}<h2>Check before you confirm</h2><p class="sub">You chose this fund from the full list.</p>${planNote()}
  <div class="box"><div class="kv"><span>Fund</span><b>${f[0]}</b></div><div class="kv"><span>Type</span><b>${f[2]}</b></div><div class="kv"><span>Risk level</span><b>${RL[f[3]]}</b></div><div class="kv"><span>Yearly cost</span><b>${f[4]}</b></div><div class="kv"><span>Exit fee</span><b>${f[6]}</b></div><div class="kv"><span>${st.mode==='sip'?'Monthly SIP':'One-time'}</span><b>${inr(st.amt)}</b></div>${st.mode==='sip'?`<div class="kv"><span>First debit</span><b>${firstDebit()}</b></div>`:''}<div class="kv"><span>Pay with</span><b>UPI (dummy)</b></div></div>
  <p class="rl" style="margin-top:12px">Next Step has not checked whether this fund suits you. For personal advice, speak to a SEBI-registered investment adviser. No real money moves here.</p></div>${foot('Confirm')}`},
 done:()=>{const d=st.done;return`${sb}<div class="body"><div class="ok">${ic('check',2.4)}</div><h2 style="text-align:center">${d.mode==='sip'?'SIP created':'Order placed'}</h2>
  <p class="sub" style="text-align:center">${inr(d.amt)}${d.mode==='sip'?' every month':' one time'} in ${F[d.fund][0]}</p>
  <div class="box"><div class="sw"><span><b style="font-weight:500;color:var(--head)">Remind me next salary day</b><br><span class="rl">At most once a month. Turn off any time.</span></span><button role="switch" data-k="remind" aria-checked="${st.remind}" aria-label="Remind me next salary day"></button></div>${st.remind?days():''}</div>
  <div class="box" style="margin-top:10px"><b style="font-weight:500;color:var(--head)">How sure do you feel about this choice?</b><div class="conf">${[1,2,3,4,5].map(n=>`<button data-k="conf" data-v="${n}" aria-pressed="${st.conf===n}">${n}</button>`).join('')}</div>
  <div class="rl" style="display:flex;justify-content:space-between;margin-top:6px"><span>Not sure</span><span>Very sure</span></div></div></div>${foot('Go to Home',false,'home')}`},
 ask:()=>`${sb}<div class="body"><div class="top"><button class="ib" data-go="askback" aria-label="Back">${ic('back',2)}</button>${bot}<span class="ttl">Ask Next Step</span></div>
  <p class="sub" style="margin-bottom:12px">Type any question on mutual funds or SIPs. You get a short answer with its source. It does not suggest funds or amounts.</p>
  ${st.asks.map(x=>`<section class="qa"><h3>${esc(x.q)}</h3><div class="ans">${bot}<div>${x.err?`<p class="er" role="alert">${esc(x.err)}</p>`:x.a?`${by(x.a,x.q)}<p>${esc(x.a.answer)}</p>${(x.a.related||[]).length?`<p class="rl" style="margin-bottom:8px">Saved questions that may help</p><div class="sugg">${x.a.related.map(askBtn).join('')}</div>`:''}${x.a.sources.map(s=>`<a class="src" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(s.publisher)}</b> ${esc(s.title)}<small>${esc(s.where)} · checked ${esc(s.checked)}</small></a>`).join('')}`:'<p class="wait" role="status">Looking for an answer</p>'}</div></div></section>`).join('')}
  <p class="rl" style="margin:${st.asks.length?'18px':'4px'} 0 8px;color:var(--head)">${st.asks.length?'Ask something else':'Try one of these'}</p>
  <div class="sugg">${ASK.filter(a=>!st.asks.some(x=>x.q===a)).map(askBtn).join('')}</div>${topics()}</div>
  <form class="askf"><label class="vh" for="askq">Your question</label><input id="askq" maxlength="300" autocomplete="off" placeholder="Type your question" value="${esc(st.askText)}"><button class="btn" ${st.askText.trim()&&!st.asking?'':'disabled'}>Ask</button><small>General information, not advice. Answers marked Live AI can have mistakes, so check the source. Leave out personal details.</small></form>`,
 sips:()=>{const d=doneSip();return`${sb}<div class="body">${hdr('SIPs')}
  <div class="box"><div class="kv"><span>Active SIPs</span><b>${d?2:1}</b></div><div class="kv"><span>Monthly amount</span><b>${inr(1000+(d?d.amt:0))}</b></div></div>
  <div class="sec"><b>Your SIPs</b></div>
  ${d?`<div class="li">${dot(F[d.fund])}<span class="mid"><span class="nm">${F[d.fund][0]}</span><small>Chosen by you · ${nth(d.day)} of every month${d.goal?'<br>My note: '+label('q1',d.goal):''}</small></span><span class="r" style="color:var(--head)">${inr(d.amt)}</span></div>`:''}
  <div class="li">${dot(F[5])}<span class="mid"><span class="nm">${F[5][0]}</span><small>Auto-debit · 5th of every month</small></span><span class="r" style="color:var(--head)">₹1,000</span></div>
  <p class="rl" style="margin-top:12px">An auto-debit is not a new choice. Next Step counts only investments you pick.</p></div>${tabs('sips')}`},
 you:()=>`${sb}<div class="body">${hdr('Profile')}
  <div style="display:flex;gap:12px;align-items:center;margin-bottom:16px"><span class="av" style="width:48px;height:48px;font-size:17px">A</span><span><b style="color:var(--head);font-weight:500;font-size:16px">Aditi</b><br><span class="rl">Sample user</span></span></div>
  <div class="box sw"><span><b style="font-weight:500;color:var(--head)">Salary-day reminder</b><br><span class="rl">One reminder a month, on your payday.</span></span><button role="switch" data-k="remind" aria-checked="${st.remind}" aria-label="Salary-day reminder"></button></div>
  <div class="box" style="margin-top:10px"><b style="font-weight:500;color:var(--head)">My payday</b>${days()}<span class="rl" style="display:block;margin-top:6px">Used to time your reminder and new SIP dates.</span></div>
  <div style="margin-top:18px;display:grid;gap:8px"><button class="btn out" data-go="restart">Restart the demo</button><button class="btn txt" data-go="tester">${st.app?'Open':'Hide'} tester panel</button></div></div>${tabs('you')}`
};
let tt,evs=[],last=-1;
const ev=(n,p)=>{evs.push(n+(p?' '+JSON.stringify(p):''));$('log').innerHTML=evs.slice(-40).map(x=>`<div>${esc(x)}</div>`).join('');$('log').scrollTop=1e6};
const shown={first:'optin_shown',notif:'nudge_shown',home:'home_card_shown',learn:'guide_viewed',list:'full_list_viewed',review:'review_viewed'};
const toast=m=>{const e=scr.querySelector('.toast');if(!e)return;e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2600)};
const draw=()=>{const s=S[st.i];document.body.classList.toggle('app',st.app);$('vt').textContent=st.app?'Tester panel':'Hide tester panel';$('vt').setAttribute('aria-expanded',!st.app);$('jump').value=st.i;
 scr.innerHTML=(Q[s.id]?V.q(s.id):V[s.id]())+'<div class="toast" role="status"></div>';
 placeFab(s.id==='ask');
 $('watch').textContent=s.watch;if(st.i!==last){last=st.i;if(shown[s.id])ev(shown[s.id])}};
const redraw=()=>{const y=scr.querySelector('.body').scrollTop;draw();scr.querySelector('.body').scrollTop=y};
const go=i=>{st.i=i;draw();scr.querySelector('.body').scrollTo(0,0)};
const at=id=>S.findIndex(x=>x.id===id);
const place=()=>{st.done={fund:st.fund??0,amt:st.amt,mode:st.mode,day:st.payday&&sipDay(),goal:st.goal};st.snooze=false};
const begin=from=>{ev('flow_started',{from});st.goal=st.when=st.fund=st.conf=st.amt=st.sipDay=null;st.mode='sip';st.cat='All';st.q='';go(at('q1'))};
const restart=()=>{evs=[];last=-1;$('log').innerHTML='';st={...fresh(),app:st.app};go(0)};
scr.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,id=S[st.i].id;
 if(d.tab){ev('tab_opened',{tab:d.tab});if(d.tab==='list'){st.cat='All';st.q=''}go(at(d.tab));return}
 if(d.catOpen){st.cat=d.catOpen;st.q='';go(at('list'));return}
 if(d.fund){st.fund=+d.fund;ev('fund_opened',{fund:fund()[0]});go(at('fund'));return}
 if(d.acc){st.open=st.open===+d.acc?null:+d.acc;if(st.open!==null)ev('type_opened',{type:TYPES[st.open][0]});redraw();return}
 if(d.ask){ask(d.ask);return}
 if(d.k){const k=d.k,v=d.v;
  if(k==='remind'){st.remind=!st.remind;ev('reminder_set',{on:st.remind});redraw();toast(st.remind?st.payday?'Reminder on for '+payName(st.payday)+'.':'Now pick your payday.':'Salary-day reminders off.');return}
  st[k]=k==='conf'?+v:v;
  if(k==='work')ev('work_years_set',{band:v});
  if(k==='conf')ev('confidence_after',{score:+v});
  redraw();if(k==='conf')toast('Thanks. Your answer: '+v+' of 5.');return}
 const g=d.go;
 if(g==='optin'){st.remind=true;ev('reminder_set',{on:true});go(at('notif'))}
 else if(g==='optout'){st.remind=false;ev('reminder_set',{on:false});go(at('home'))}
 else if(g==='open'){ev('nudge_tapped');begin('nudge')}
 else if(g==='later'){ev('nudge_later');go(at('home'))}
 else if(g==='q1')begin(id);
 else if(g==='skip'){ev(id+'_noted',{added:false});st[Q[id].k]=null;if(id==='q1')st.when=null;st.back=id;go(at('learn'))}
 else if(g==='askback'){go(st.askBack);$('fab').focus({preventScroll:true})}
 else if(g==='guide'){st.back=id;go(at('learn'))}
 else if(g==='home')go(at('home'));
 else if(g==='next'){if(Q[id])ev(id+'_noted',{added:true});if(id==='q2')st.back='q2';if(id==='fund')ev('fund_chosen',{fund:fund()[0]});if(id==='review'){place();ev('second_investment_set',{chosen:true,mode:st.mode,amount:st.amt})}go(st.i+1)}
 else if(g==='back')go(id==='q1'?at('home'):id==='learn'?at(st.back):st.i-1);
 else if(g==='restart')restart()
 else if(g==='tester'){st.app=!st.app;draw()}
 else if(g==='notnow'){ev('not_now',{screen:id});st.snooze=true;st.skips++;go(at('home'));toast(st.skips>1?'No problem. We have removed this card.':'No problem. This card stays hidden for 7 days.')}
});
scr.addEventListener('input',e=>{const t=e.target;
 if(t.id==='askq'){st.askText=t.value;scr.querySelector('.askf button').disabled=!t.value.trim()||st.asking}
 if(t.id==='q'){st.q=t.value;$('mfl').innerHTML=rows()}
 if(t.id==='amt'){st.amt=Math.max(0,parseInt(t.value)||0)||null;scr.querySelector('[data-go=next]').disabled=!amtOk()}});
scr.addEventListener('change',e=>{const k=e.target.dataset.sel;if(!k)return;
 st[k]=k==='payday'&&e.target.value==='last'?'last':+e.target.value;if(k==='payday')st.sipDay=null;
 ev(k==='payday'?'payday_set':'sip_date_set');redraw();const s=scr.querySelector(`[data-sel=${k}]`);if(s)s.focus()});
/* Looks in the saved answers on this device first. Only a question without a strong match is sent, and
   nothing else goes with it: no goal, fund, amount, payday or work years. */
async function ask(q){q=q.trim();if(!q||st.asking)return;
 const item={q},near=window.helper?.local(q);st.asks.push(item);st.askText='';
 if(near?.reply)item.a=near.reply;
 else{st.asking=true;draw();
  try{const r=await fetch('/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q})});
   const d=await r.json();if(r.ok)item.a=d;else if(near)item.a=near.fallback;else item.err=d.error||'Something went wrong. Please try again.'}
  catch{if(near)item.a=near.fallback;else item.err='Could not reach the helper. Check your connection and try again.'}
  st.asking=false}
 ev('ask_result',{result:item.a?item.a.kind:'error',by:item.a?.by||'none'});
 if(S[st.i].id==='ask'){draw();const l=[...scr.querySelectorAll('.qa')].pop();if(l)l.scrollIntoView({block:'start'})}}
window.addEventListener('helper-ready',()=>{if(S[st.i].id==='ask')redraw()});
scr.addEventListener('submit',e=>{e.preventDefault();ask(st.askText)});
/* Opens the chat in a circle that grows out of the button. */
$('fab').addEventListener('click',()=>{st.askBack=st.i;ev('ask_opened',{from:S[st.i].id});go(at('ask'));
 scr.classList.add('grow');scr.querySelector('[data-go=askback]').focus({preventScroll:true})});
scr.addEventListener('animationend',e=>{if(e.target===scr)scr.classList.remove('grow')});
$('vt').addEventListener('click',()=>{st.app=!st.app;draw()});
/* Jumping ahead fills in what the skipped screens would have asked. */
const jump=j=>{if(S[j].id==='ask'){if(S[st.i].id!=='ask')st.askBack=st.i;go(j);return}
 if(j<FLOWN){if(j>3)st.goal??='unsure';if(j>4)st.when??='unsure';if(j>=at('fund'))st.fund??=0;if(j>=at('amount'))st.payday??=1;if(j>=at('review'))st.amt??=fund()[5];if(j===at('done')&&!st.done)place();}
 go(j)};
$('jump').innerHTML=S.map((x,j)=>`<option value="${j}">${j<FLOWN?j+1+'. ':''}${x.name}</option>`).join('');
$('jump').addEventListener('change',e=>jump(+e.target.value));
$('reset').addEventListener('click',restart);
let sh;
$('share').addEventListener('click',async()=>{const say=t=>{$('share').textContent=t;clearTimeout(sh);sh=setTimeout(()=>$('share').textContent='Share',2600)};
 try{await navigator.clipboard.writeText(location.origin+'/');say('Link copied')}catch{say('Copy the address above')}});
draw();
