import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import { Swords, Trophy, Users, Zap, Gamepad2, Copy, ArrowLeft, Clock3, Sparkles, LogIn, Plus, Check, X, RotateCcw, Crown, Menu, Film, Landmark, Brain } from 'lucide-react';
import './style.css';
import questionBank from './data/quiz-data.json';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;
const quizCategories = [
 {id:'games',title:'ألعاب الفيديو',desc:'GTA VI، إلدن رينغ، وأشهر الألعاب.',icon:Gamepad2,color:'yellow'},
 {id:'movies',title:'الأفلام',desc:'سينما، شخصيات، وأفلام لا تُنسى.',icon:Film,color:'blue'},
 {id:'general',title:'معلومات عامة',desc:'علوم، تاريخ، ثقافة، وحقائق ممتعة.',icon:Brain,color:'purple'},
 {id:'wars',title:'الحروب العالمية',desc:'أسئلة تاريخية عن الحربين العالميتين.',icon:Swords,color:'orange'},
 {id:'capitals',title:'عواصم الدول',desc:'اختبر معرفتك بعواصم العالم.',icon:Landmark,color:'green'}
];
const pickQuestions=(questionSet,count=10)=>{const shuffled=[...questionSet];for(let i=shuffled.length-1;i>0;i-=1){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}return shuffled.slice(0,count);};
/* Legacy inline question bank. The app now loads its content from quiz-data.json.
 games:[
  {q:'أي شركة تطوّر لعبة Grand Theft Auto VI؟',a:['روكستار غيمز','يوبيسوفت','نوتي دوغ','كابكوم'],c:0},
  {q:'في أي ولاية خيالية تدور أحداث GTA VI؟',a:['سان أندرياس','ليبرتي سيتي','فايس سيتي / ليونيدا','نورث يانكتون'],c:2},
  {q:'من هو الاستوديو الذي طوّر Elden Ring؟',a:['FromSoftware','CD Projekt Red','Bethesda','Larian Studios'],c:0},
  {q:'من كتب عالم Elden Ring بالتعاون مع FromSoftware؟',a:['ستيفن كينغ','جورج ر. ر. مارتن','نيل غيمان','براندون ساندرسون'],c:1},
  {q:'ما اسم بطل سلسلة The Legend of Zelda غالباً؟',a:['زيلدا','لينك','غانون','ماريو'],c:1},
  {q:'أي لعبة تضم شخصية كريتوس؟',a:['God of War','Assassin’s Creed','The Witcher','Halo'],c:0},
  {q:'ما اسم المدينة الرئيسية في Cyberpunk 2077؟',a:['نايت سيتي','لوس سانتوس','ريفتن','نيو هيفن'],c:0},
  {q:'أي شركة صنعت جهاز PlayStation؟',a:['Nintendo','Microsoft','Sony','Sega'],c:2},
  {q:'في Minecraft، ما المادة المطلوبة لصنع طاولة التصنيع؟',a:['الخشب','الحديد','الماس','الرمل'],c:0},
  {q:'ما اسم لعبة Battle Royale الشهيرة من Epic Games؟',a:['Fortnite','Overwatch','Rocket League','Valorant'],c:0}
 ],
 movies:[
  {q:'من أخرج فيلم Titanic؟',a:['جيمس كاميرون','كريستوفر نولان','ستيفن سبيلبرغ','مارتن سكورسيزي'],c:0},
  {q:'ما اسم المدرسة السحرية في Harry Potter؟',a:['هوغوورتس','نارنيا','ميدل إيرث','ويستروس'],c:0},
  {q:'أي فيلم تدور أحداثه على كوكب باندورا؟',a:['Avatar','Interstellar','Dune','Gravity'],c:0},
  {q:'من جسّد شخصية Iron Man في عالم مارفل؟',a:['كريس إيفانز','روبرت داوني جونيور','توم هولاند','كريس هيمسوورث'],c:1},
  {q:'ما اسم الأسد في The Lion King؟',a:['سيمبا','بالو','شريك','بامبي'],c:0},
  {q:'أي فيلم يتناول رحلة قرب ثقب أسود؟',a:['Interstellar','Inception','Jaws','Gladiator'],c:0},
  {q:'من أخرج ثلاثية The Lord of the Rings؟',a:['بيتر جاكسون','ريدلي سكوت','تيم برتون','كوينتن تارانتينو'],c:0},
  {q:'ما اسم القرصان الشهير الذي أداه جوني ديب؟',a:['جاك سبارو','إنديانا جونز','جاك ريشر','هان سولو'],c:0},
  {q:'أي استوديو أنتج فيلم Toy Story؟',a:['Pixar','DreamWorks','Ghibli','Illumination'],c:0},
  {q:'في أي مدينة تدور أحداث The Dark Knight؟',a:['غوثام','متروبوليس','نيويورك','شيكاغو'],c:0}
 ],
 general:[
  {q:'كم عدد أضلاع الشكل السداسي؟',a:['خمسة','ستة','سبعة','ثمانية'],c:1},
  {q:'أي كوكب يُعرف بالكوكب الأحمر؟',a:['الزهرة','المشتري','المريخ','زحل'],c:2},
  {q:'ما هو أكبر محيط في العالم؟',a:['الأطلسي','الهندي','المتجمد','الهادئ'],c:3},
  {q:'كم دقيقة في ساعتين ونصف؟',a:['120','130','150','180'],c:2},
  {q:'ما العنصر الكيميائي الذي رمزه O؟',a:['الذهب','الأوكسجين','الفضة','الهيدروجين'],c:1},
  {q:'من كتب رواية البؤساء؟',a:['فيكتور هوغو','تولستوي','شكسبير','دوستويفسكي'],c:0},
  {q:'ما أسرع حيوان بري؟',a:['الفهد','الأسد','الحصان','الغزال'],c:0},
  {q:'كم عدد ألوان قوس قزح التقليدية؟',a:['خمسة','ستة','سبعة','ثمانية'],c:2},
  {q:'ما اللغة الرسمية في البرازيل؟',a:['الإسبانية','البرتغالية','الفرنسية','الإنجليزية'],c:1},
  {q:'في أي قارة تقع الأرجنتين؟',a:['أوروبا','آسيا','أمريكا الجنوبية','أفريقيا'],c:2}
 ],
 wars:[
  {q:'في أي سنة بدأت الحرب العالمية الأولى؟',a:['1914','1918','1939','1945'],c:0},
  {q:'في أي سنة انتهت الحرب العالمية الأولى؟',a:['1914','1918','1939','1945'],c:1},
  {q:'في أي سنة بدأت الحرب العالمية الثانية؟',a:['1914','1918','1939','1945'],c:2},
  {q:'في أي سنة انتهت الحرب العالمية الثانية في أوروبا؟',a:['1941','1943','1945','1947'],c:2},
  {q:'ما الحدث الذي ارتبط ببداية الحرب العالمية الأولى؟',a:['سقوط جدار برلين','اغتيال فرانز فرديناند','الهجوم على بيرل هاربر','معاهدة فرساي'],c:1},
  {q:'أي دولة هاجمت بيرل هاربر عام 1941؟',a:['اليابان','إيطاليا','ألمانيا','الاتحاد السوفيتي'],c:0},
  {q:'ما اسم إنزال الحلفاء في فرنسا عام 1944؟',a:['يوم-دي','عملية بارباروسا','معركة بريطانيا','معركة السوم'],c:0},
  {q:'أي مدينة كانت أول هدف لسلاح نووي في الحرب الثانية؟',a:['كيوتو','طوكيو','هيروشيما','أوساكا'],c:2},
  {q:'ما المعاهدة التي أنهت الحرب العالمية الأولى رسمياً؟',a:['فرساي','ميونخ','باريس','بوتسدام'],c:0},
  {q:'ما اسم تحالف ألمانيا وإيطاليا واليابان؟',a:['الحلفاء','المحور','الوفاق','الناتو'],c:1}
 ],
 capitals:[
  {q:'ما عاصمة اليابان؟',a:['سيول','طوكيو','بكين','بانكوك'],c:1},
  {q:'ما عاصمة العراق؟',a:['بغداد','البصرة','أربيل','النجف'],c:0},
  {q:'ما عاصمة فرنسا؟',a:['ليون','باريس','مرسيليا','بوردو'],c:1},
  {q:'ما عاصمة كندا؟',a:['تورونتو','فانكوفر','أوتاوا','مونتريال'],c:2},
  {q:'ما عاصمة أستراليا؟',a:['سيدني','ملبورن','كانبرا','بيرث'],c:2},
  {q:'ما عاصمة تركيا؟',a:['إسطنبول','أنقرة','إزمير','بورصة'],c:1},
  {q:'ما عاصمة البرازيل؟',a:['ريو دي جانيرو','ساو باولو','برازيليا','سلفادور'],c:2},
  {q:'ما عاصمة السعودية؟',a:['جدة','مكة','الرياض','الدمام'],c:2},
  {q:'ما عاصمة مصر؟',a:['الإسكندرية','القاهرة','الأقصر','أسوان'],c:1},
  {q:'ما عاصمة الأرجنتين؟',a:['بوينس آيرس','قرطبة','مونتيفيديو','سانتياغو'],c:0}
 ]
*/
const wordRounds = [
 {hint:'شيء نستخدمه لمعرفة الوقت',letters:'س ا ع ة',answer:'ساعة'},
 {hint:'مكان نقرأ ونستعير منه الكتب',letters:'م ك ت ب ة',answer:'مكتبة'},
 {hint:'عكس كلمة الظلام',letters:'ن و ر',answer:'نور'},
 {hint:'شيء يطير وله جناحان',letters:'ط ا ئ ر',answer:'طائر'}
];
const makeCode=()=>Math.random().toString(36).slice(2,7).toUpperCase().padEnd(5,'X');
const shuffleLetters=(letters)=>{const shuffled=letters.split(' ');for(let i=shuffled.length-1;i>0;i-=1){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}if(shuffled.join('')===letters.replaceAll(' ','')&&shuffled.length>1)[shuffled[0],shuffled[1]]=[shuffled[1],shuffled[0]];return shuffled;};
function App(){
 const [tab,setTab]=useState('home'); const [modal,setModal]=useState(''); const [name,setName]=useState(localStorage.getItem('db-name')||'لاعب ديربالك');
 const [game,setGame]=useState(''); const [questions,setQuestions]=useState([]); const [selectedCategory,setSelectedCategory]=useState(null); const [qIndex,setQIndex]=useState(0); const [score,setScore]=useState(0); const [picked,setPicked]=useState(null); const [seconds,setSeconds]=useState(15); const [finished,setFinished]=useState(false);
 const [wordIndex,setWordIndex]=useState(0); const [wordInput,setWordInput]=useState(''); const [wordDone,setWordDone]=useState(false); const [shuffledLetters,setShuffledLetters]=useState([]);
 const [roomCode,setRoomCode]=useState(''); const [joinCode,setJoinCode]=useState(''); const [room,setRoom]=useState(null); const [players,setPlayers]=useState([]); const [toast,setToast]=useState(''); const [leaderboard,setLeaderboard]=useState([]); const [menu,setMenu]=useState(false);
 const [user,setUser]=useState(null);
 useEffect(()=>{ if(!supabase)return; supabase.auth.getSession().then(({data})=>setUser(data.session?.user||null)); const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setUser(s?.user||null)); return()=>subscription.unsubscribe(); },[]);
 useEffect(()=>{ if(!supabase)return; loadBoard(); },[]);
 useEffect(()=>{ if(!supabase||!room?.id)return; const refresh=async()=>{const {data}=await supabase.from('room_players').select('id,display_name,user_id').eq('room_id',room.id).order('joined_at');if(data)setPlayers(data)}; refresh(); const channel=supabase.channel(`room-${room.id}`).on('postgres_changes',{event:'*',schema:'public',table:'room_players',filter:`room_id=eq.${room.id}`},refresh).subscribe(); return()=>{supabase.removeChannel(channel)}; },[room?.id]);
 async function loadBoard(){ if(!supabase)return; const {data,error}=await supabase.from('leaderboard').select('user_id,display_name,total_score').order('total_score',{ascending:false}).limit(10); if(!error&&data)setLeaderboard(data); }
 const notify=(s)=>{setToast(s);setTimeout(()=>setToast(''),2300)};
 function showQuizCategories(){setFinished(false);setGame('');setTab('categories');}
 function startQuiz(categoryId){const category=quizCategories.find(item=>item.id===categoryId);const questionSet=questionBank[categoryId];if(!category||!questionSet)return;setGame('quiz');setQuestions(pickQuestions(questionSet));setSelectedCategory(category);setQIndex(0);setScore(0);setPicked(null);setSeconds(15);setFinished(false);setTab('play');}
 useEffect(()=>{if(game!=='quiz'||finished||picked!==null)return; const t=setInterval(()=>setSeconds(s=>{if(s<=1){setPicked(-1);return 0;}return s-1}),1000);return()=>clearInterval(t)},[game,qIndex,picked,finished]);
 function answer(i){if(picked!==null)return;setPicked(i);if(i===questions[qIndex].c)setScore(s=>s+10);}
 function nextQuestion(){if(qIndex===questions.length-1){setFinished(true);saveScore(score);}else{setQIndex(i=>i+1);setPicked(null);setSeconds(15)}}
 async function saveScore(value){const total=Math.max(0,Number(value)||0);const old=Number(localStorage.getItem('db-score')||0);localStorage.setItem('db-score',String(old+total));if(supabase&&user){const {data:current}=await supabase.from('leaderboard').select('total_score').eq('user_id',user.id).maybeSingle();const next=Number(current?.total_score||0)+total;const {error}=await supabase.from('leaderboard').upsert({user_id:user.id,display_name:name,total_score:next,updated_at:new Date().toISOString()},{onConflict:'user_id'});if(error)notify('تم حفظ النتيجة محلياً، تعذر تحديث لوحة الصدارة');else loadBoard();}}
 function startWords(){setGame('words');setWordIndex(0);setWordInput('');setWordDone(false);setShuffledLetters(shuffleLetters(wordRounds[0].letters));setFinished(false);setTab('play')}
 function checkWord(){if(wordInput.trim().replaceAll(' ','')===wordRounds[wordIndex].answer){setWordDone(true);notify('إجابة صحيحة!');}else notify('مو هي، حاول مرة ثانية');}
 function nextWord(){if(wordIndex===wordRounds.length-1){setFinished(true);setGame('words');saveScore(wordRounds.length*20)}else{const nextIndex=wordIndex+1;setWordIndex(nextIndex);setShuffledLetters(shuffleLetters(wordRounds[nextIndex].letters));setWordInput('');setWordDone(false)}}
 async function createRoom(){if(!supabase){notify('قاعدة البيانات غير مربوطة');return;}if(!user){notify('سجّل دخولك بالبريد أولاً حتى تنشئ غرفة أونلاين');setModal('profile');return;}const code=makeCode();const {data,error}=await supabase.from('rooms').insert({code,host_id:user.id,status:'waiting'}).select('id,code,host_id').single();if(error){notify('تعذر إنشاء الغرفة: '+error.message);return;}const {error:joinError}=await supabase.from('room_players').upsert({room_id:data.id,user_id:user.id,display_name:name},{onConflict:'room_id,user_id'});if(joinError){notify('تم إنشاء الغرفة لكن تعذرت إضافة المضيف');return;}setRoomCode(code);setRoom({id:data.id,code,host:name,host_id:user.id});setPlayers([{display_name:name,user_id:user.id}]);setModal('room');}
 async function joinRoom(){const code=joinCode.trim().toUpperCase();if(!code)return;if(!supabase){notify('قاعدة البيانات غير مربوطة');return;}if(!user){notify('سجّل دخولك بالبريد أولاً حتى تنضم');setModal('profile');return;}const {data,error}=await supabase.from('rooms').select('id,code,host_id').eq('code',code).eq('status','waiting').maybeSingle();if(error||!data){notify('ما لقينا غرفة بهذا الرمز');return;}const {error:joinError}=await supabase.from('room_players').upsert({room_id:data.id,user_id:user.id,display_name:name},{onConflict:'room_id,user_id'});if(joinError){notify('تعذر الانضمام: '+joinError.message);return;}setRoom({id:data.id,code,host_id:data.host_id,host:'غرفة صديق'});setModal('room');}
 async function signIn(){if(!supabase){notify('الربط بقاعدة البيانات لم يكتمل بعد');return;}const email=prompt('اكتب بريدك الإلكتروني لتصلك وصلة تسجيل الدخول');if(!email)return;const {error}=await supabase.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin}});notify(error?'تعذر إرسال الرابط': 'تم إرسال رابط تسجيل الدخول إلى بريدك');}
 return <div className="app-shell">
  <header className="topbar"><a className="brand" onClick={()=>setTab('home')}><span className="brand-mark"><Swords size={22}/></span><span>ديربالك<small>اللعب صار تحدّي</small></span></a><nav className={menu?'nav open':'nav'}><button className={tab==='home'?'active':''} onClick={()=>{setTab('home');setMenu(false)}}>الرئيسية</button><button className={tab==='games'||tab==='categories'?'active':''} onClick={()=>{setTab('games');setMenu(false)}}>الألعاب</button><button className={tab==='leaderboard'?'active':''} onClick={()=>{setTab('leaderboard');setMenu(false)}}>المتصدرون</button></nav><div className="header-actions"><button className="profile-pill" onClick={()=>setModal('profile')}><span className="avatar">{name.slice(0,1)}</span>{name}</button><button className="mobile-menu" onClick={()=>setMenu(!menu)}><Menu/></button></div></header>
  <main>
  {tab==='home'&&<>
   <section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="pulse"/> تحديات تجمعكم</div><h1>مو بس تلعبون…<br/><em>تتحدّون بعض!</em></h1><p>اختبر معلوماتك، حل الألغاز، واجمع أصدقاءك بغرفة وحدة. منو مستعد يفوز؟</p><div className="hero-actions"><button className="btn-primary" onClick={()=>setTab('games')}>ابدأ التحدي <ArrowLeft size={18}/></button><button className="btn-ghost" onClick={createRoom}><Users size={18}/> سوّي غرفة</button></div><div className="hero-proof"><div className="proof-avatars"><b>م</b><b>ع</b><b>س</b><b>+</b></div><span>العبها ويه أصدقائك</span></div></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="game-card floating"><div className="game-card-top"><span>تحدي اليوم</span><Zap size={17}/></div><div className="big-number">03:45</div><div className="progress"><i/></div><div className="mini-stats"><span>السؤال 4 من 10</span><strong>+120 XP</strong></div></div><div className="tile tile-yellow"><Trophy size={28}/><b>الأول!</b></div><div className="tile tile-blue"><Swords size={28}/></div><div className="hero-spark">✦</div></div></section>
    <section className="stats-row"><div><strong>05</strong><span>فئات أسئلة</span></div><div><strong>∞</strong><span>تحديات بلا حدود</span></div><div><strong>100%</strong><span>حماس ومنافسة</span></div><div><strong>مجاني</strong><span>ابدأ بدون اشتراك</span></div></section>
    <section className="section"><div className="section-heading"><div><span className="eyebrow">اختار لعبتك</span><h2>التحدي يناديك</h2></div><button className="text-link" onClick={()=>setTab('games')}>كل الألعاب <ArrowLeft size={16}/></button></div><div className="game-grid"><GameCard icon={<Zap/>} tag="5 فئات جديدة" title="تحدي المعلومات" desc="ألعاب الفيديو، الأفلام، المعلومات العامة، الحروب العالمية والعواصم." color="yellow" onClick={showQuizCategories}/><GameCard icon={<Sparkles/>} tag="فكّر بسرعة" title="شبكة الكلمات" desc="رتّب الحروف واكتشف الكلمة قبل ما يسبقك الوقت." color="blue" onClick={startWords}/><div className="game-card room-card"><div className="game-icon purple"><Users/></div><span className="game-tag">ويّه الربع</span><h3>غرف الأصدقاء</h3><p>أنشئ غرفة خاصة وشارك الرمز حتى يتحداكم أصدقاؤك.</p><button className="card-action" onClick={createRoom}>إنشاء غرفة <ArrowLeft size={16}/></button></div></div></section>
  </>}
  {tab==='games'&&<section className="section page-section"><span className="eyebrow">مكتبة التحديات</span><h2>اختار ساحة المعركة</h2><p className="muted">كل لعبة إلها طريقتها… بس الفوز إلك إذا ركّزت.</p><div className="game-grid"><GameCard icon={<Zap/>} tag="5 فئات • 10 أسئلة لكل فئة" title="تحدي المعلومات" desc="من GTA VI وإلدن رينغ إلى الأفلام والعواصم والحروب العالمية." color="yellow" onClick={showQuizCategories}/><GameCard icon={<Sparkles/>} tag="4 جولات" title="شبكة الكلمات" desc="رتّب الحروف حتى تطلع الكلمة الصحيحة من التلميح." color="blue" onClick={startWords}/><div className="game-card room-card"><div className="game-icon purple"><Users/></div><span className="game-tag">لعب جماعي</span><h3>غرف الأصدقاء</h3><p>أنشئ غرفة أو انضم لغرفة برمز الدعوة.</p><div className="room-actions"><button className="card-action" onClick={createRoom}>إنشاء غرفة <Plus size={16}/></button><button className="card-action secondary" onClick={()=>setModal('join')}>انضمام <LogIn size={16}/></button></div></div></div></section>}
  {tab==='categories'&&<section className="section page-section"><button className="back-btn category-back" onClick={()=>setTab('games')}>← رجوع للألعاب</button><span className="eyebrow">تحدي المعلومات</span><h2>اختار الفئة</h2><p className="muted">كل فئة تحتوي على 10 أسئلة، وعندك 15 ثانية لكل سؤال.</p><div className="category-grid">{quizCategories.map(category=><CategoryCard key={category.id} category={category} onClick={()=>startQuiz(category.id)}/>)}</div></section>}
  {tab==='play'&&<section className="play-wrap">{game==='quiz'&&!finished&&questions.length>0&&<div className="play-card"><div className="play-top"><button className="back-btn" onClick={showQuizCategories}>← الفئات</button><span className="category">{selectedCategory?.title}</span><span className="timer"><Clock3 size={16}/> 00:{String(seconds).padStart(2,'0')}</span></div><div className="question-progress"><span style={{width:`${((qIndex+1)/questions.length)*100}%`}}/></div><div className="question-count">السؤال {qIndex+1} / {questions.length}</div><h2>{questions[qIndex].q}</h2><div className="answers">{questions[qIndex].a.map((a,i)=><button key={a} className={`answer ${picked!==null?(i===questions[qIndex].c?'correct':i===picked?'wrong':'dimmed'):''}`} onClick={()=>answer(i)}><span>{['أ','ب','ج','د'][i]}</span>{a}{picked!==null&&i===questions[qIndex].c&&<Check/>}{picked===i&&i!==questions[qIndex].c&&<X/>}</button>)}</div>{picked!==null&&<div className="answer-footer"><span>{picked===questions[qIndex].c?'إجابة صحيحة! +10 نقاط':'مو مشكلة، السؤال الجاي فرصتك'}</span><button className="btn-primary" onClick={nextQuestion}>{qIndex===questions.length-1?'النتيجة':'التالي'} <ArrowLeft size={16}/></button></div>}</div>}
   {game==='quiz'&&finished&&<Result score={score} onAgain={()=>startQuiz(selectedCategory?.id)} onHome={()=>setTab('home')}/>}
   {game==='words'&&!finished&&<div className="play-card word-play"><div className="play-top"><button className="back-btn" onClick={()=>setTab('games')}>← رجوع</button><span className="category">شبكة الكلمات</span><span className="timer">{wordIndex+1} / 4</span></div><div className="question-progress"><span style={{width:`${(wordIndex+1)*25}%`}}/></div><div className="word-symbol"><Sparkles size={28}/></div><div className="question-count">فكّر بالكلمة</div><h2>{wordRounds[wordIndex].hint}</h2><div className="letter-tray">{shuffledLetters.map((l,i)=><b key={`${l}-${i}`}>{l}</b>)}</div><input className="word-input" value={wordInput} onChange={e=>setWordInput(e.target.value)} placeholder="اكتب الكلمة هنا" onKeyDown={e=>e.key==='Enter'&&checkWord()}/>{wordDone?<div className="word-success"><Check/> أحسنت! الكلمة صحيحة <button className="btn-primary" onClick={nextWord}>{wordIndex===3?'إنهاء':'التالي'}</button></div>:<button className="btn-primary full" onClick={checkWord}>تحقق من الإجابة <ArrowLeft size={17}/></button>}</div>}
   {game==='words'&&finished&&<Result score={wordRounds.length*20} onAgain={startWords} onHome={()=>setTab('home')}/>}
  </section>}
  {tab==='leaderboard'&&<section className="section page-section"><span className="eyebrow">أبطال ديربالك</span><h2>لوحة المتصدرين</h2><p className="muted">كل نقطة تقربك من القمة.</p><div className="leader-card"><div className="leader-head"><Trophy/> <span>أفضل اللاعبين</span><small>هذا الموسم</small></div>{leaderboard.length?leaderboard.map((p,i)=><div className="leader-row" key={p.user_id||i}><b className="rank">{i+1}</b><span className="avatar">{p.display_name?.slice(0,1)||'؟'}</span><strong>{p.display_name}</strong><em>{p.total_score} نقطة</em></div>):<div className="empty-state"><Trophy size={34}/><h3>السباق بعده بالبداية</h3><p>العب التحديات واجمع النقاط حتى يظهر اسمك هنا.</p><button className="btn-primary" onClick={()=>setTab('games')}>ابدأ اللعب</button></div>}</div></section>}
  </main>
  <footer><a className="brand"><span className="brand-mark"><Swords size={18}/></span><span>ديربالك</span></a><span>صُنع حتى يصير اللعب أحلى.</span><span>© 2026 ديربالك</span></footer>
  {toast&&<div className="toast">{toast}</div>}
  {modal==='profile'&&<Modal title="ملفك الشخصي" close={()=>setModal('')}><label>اسم اللاعب</label><input className="modal-input" value={name} onChange={e=>setName(e.target.value)} maxLength={24}/><button className="btn-primary full" onClick={()=>{localStorage.setItem('db-name',name||'لاعب ديربالك');setModal('');notify('تم حفظ الاسم')}}>حفظ التغييرات</button><button className="btn-ghost full" onClick={signIn}>{user?'مسجل دخول':'تسجيل الدخول بالبريد'}</button></Modal>}
  {modal==='join'&&<Modal title="انضم لغرفة" close={()=>setModal('')}><p className="muted">اكتب رمز الغرفة اللي وصلك من صديقك.</p><input className="modal-input code-input" value={joinCode} onChange={e=>setJoinCode(e.target.value.toUpperCase())} placeholder="مثلاً A7K2Q" maxLength={5}/><button className="btn-primary full" onClick={joinRoom}>انضمام للغرفة</button></Modal>}
  {modal==='room'&&<Modal title="غرفتك جاهزة" close={()=>setModal('')}><div className="room-code">{room?.code||roomCode}</div><p className="muted center">شارك الرمز ويا أصدقائك حتى ينضمون للتحدي.</p><button className="btn-primary full" onClick={()=>{navigator.clipboard?.writeText(room?.code||roomCode);notify('تم نسخ رمز الغرفة')}}><Copy size={17}/> نسخ الرمز</button><div className="room-members">{players.map((p,i)=><div className="room-player" key={p.user_id||i}><span className="avatar">{(p.display_name||'ل').slice(0,1)}</span><strong>{p.display_name}</strong>{p.user_id===room?.host_id&&<span className="host-label"><Crown size={13}/> المضيف</span>}</div>)}</div><p className="small-note">قائمة اللاعبين تتحدث مباشرة عند انضمام الأصدقاء. الألعاب الفردية تعمل على جهاز كل لاعب حالياً.</p></Modal>}
 </div>
}
function GameCard({icon,tag,title,desc,color,onClick}){return <div className="game-card"><div className={`game-icon ${color}`}>{icon}</div><span className="game-tag">{tag}</span><h3>{title}</h3><p>{desc}</p><button className="card-action" onClick={onClick}>العب الآن <ArrowLeft size={16}/></button></div>}
function CategoryCard({category,onClick}){const Icon=category.icon;return <button className="category-card" onClick={onClick}><span className={`game-icon ${category.color}`}><Icon/></span><span className="game-tag">10 أسئلة</span><h3>{category.title}</h3><p>{category.desc}</p><span className="card-action">ابدأ الفئة <ArrowLeft size={16}/></span></button>}
function Modal({title,close,children}){return <div className="modal-backdrop" onClick={close}><div className="modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={close}><X/></button><h3>{title}</h3>{children}</div></div>}
function Result({score,onAgain,onHome}){return <div className="result-card"><div className="result-icon"><Trophy size={38}/></div><span className="eyebrow">انتهى التحدي</span><h2>أبدعت!</h2><p>كل لعبة تخليك أقوى بالتحدي الجاي.</p><div className="result-score"><strong>{score}</strong><span>نقطة</span></div><button className="btn-primary full" onClick={onAgain}><RotateCcw size={17}/> العب مرة ثانية</button><button className="btn-ghost full" onClick={onHome}>العودة للرئيسية</button></div>}

createRoot(document.getElementById('root')).render(<App/>);
