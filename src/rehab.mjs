import {store} from './account-store.mjs';
import {portrait} from './character.mjs';
import {exercises} from './exercises.mjs';
const kneeExercises=['Knee bend'];
import {validatePlan, rangeStatus} from './rehab-safety.mjs';
const $=id=>document.getElementById(id);
let lang=store.getItem('kinarc.language')||'en';
const t=(en,hi)=>lang==='hi'?hi:en;
const key=()=> 'kinarc.rehab.'+window.kinarc.profile().id+($('exercise').value==='Knee bend'?'':'.standing-hamstring-curl');
function plan(){try{const p=JSON.parse(store.getItem(key()));return validatePlan(p)?p:null}catch{return null}}
const landing=$('landing');
function render(){
 document.documentElement.lang=lang;
 landing.innerHTML=`<div class="public-nav"><a class="brand" href="#landing"><span class="mark">∿</span>KinArc <small>KNEE CARE</small></a><nav><a href="#how">${t('How it works','कैसे काम करता है')}</a><a href="#workbench">${t('My session','मेरा सत्र')}</a></nav><button id="rehabLanguage">${t('हिन्दी','English')}</button></div>
 <div class="rehab-hero"><div><p class="eyebrow">${t('AT-HOME KNEE REHABILITATION','घर पर घुटने की फिजियोथेरेपी')}</p><h1>${t('Knee exercises.<br><em>At home.</em>','घुटने का व्यायाम।<br><em>घर पर।</em>')}</h1><p>${t('Your clinician’s plan. Your own space. Camera-assisted knee exercises to help you follow your postoperative physiotherapy at home.','आपके चिकित्सक की योजना, आपके घर पर। कैमरे की सहायता से ऑपरेशन के बाद घुटने के व्यायाम का अभ्यास करें।')}</p><div class="hero-actions"><a class="primary" href="#workbench">${t('Set up my session','सत्र तैयार करें')}</a><button id="demoPlay">${t('Play demonstration','डेमो चलाएँ')}</button></div><p class="subtle">${t('No wearable needed · Video processed on your device','किसी पहनने वाले उपकरण की ज़रूरत नहीं · वीडियो आपके डिवाइस पर प्रोसेस होता है')}</p></div>
 <article class="rehab-demo"><div class="heading"><label for="demoExercise">${t('Demonstration','डेमो')}</label><select id="demoExercise"><option value="Knee bend">${t('Seated knee bend','बैठकर घुटना मोड़ना')}</option></select><span class="rehab-pill">${t('SIMULATED DEMO','उदाहरण डेमो')}</span></div><canvas id="rehabFigure" width="640" height="350" aria-label="${t('Illustrated seated knee movement','बैठकर घुटने की गतिविधि का चित्र')}"></canvas><div class="rehab-stats"><div><small>${t('Joint angle','जोड़ का कोण')}</small><strong id="demoAngle">140°</strong></div><div><small>${t('Demo range','डेमो सीमा')}</small><strong>115–160°</strong></div><div><small>${t('Demo reps','डेमो गिनती')}</small><strong id="demoReps">0 / 5</strong></div></div><label for="demoSlider">${t('Move the slider to explore the warning','चेतावनी देखने के लिए स्लाइडर चलाएँ')}</label><input id="demoSlider" type="range" min="80" max="180" value="140"><p id="demoWarning" role="status"></p><small>${t('Illustrative values only, not a prescription. 180° = straight knee; flexion = 180° − joint angle.','ये केवल उदाहरण हैं, उपचार की सलाह नहीं। 180° = सीधा घुटना; मोड़ = 180° − जोड़ का कोण।')}</small></article></div>
 <section id="howSection" class="rehab-how"><h2>${t('Seated knee bend','बैठकर घुटना मोड़ना')}</h2><p>${t('Use only exercises and limits approved by your clinician.','केवल चिकित्सक द्वारा बताए गए व्यायाम और सीमा का उपयोग करें।')}</p><div class="rehab-cards">${kneeExercises.map((name,i)=>`<article><h3>${i===0?t('Seated knee bend','बैठकर घुटना मोड़ना'):t('Standing hamstring curl','खड़े होकर घुटना मोड़ना')}</h3><p>${i===0?t('Sit on a stable chair. Slowly bend and return.','स्थिर कुर्सी पर बैठें। घुटने को धीरे मोड़ें और वापस लाएँ।'):t('Hold a stable support. Bring your heel behind you and lower slowly.','स्थिर सहारा पकड़ें। एड़ी को पीछे उठाएँ और धीरे नीचे लाएँ।')}</p><button class="primary" data-knee-exercise="${name}">${t('Choose exercise','व्यायाम चुनें')}</button></article>`).join('')}</div><p>${t('Place the camera side-on. After the countdown, move your lower leg and return. The knee and ankle or heel need to be visible; the whole leg does not. No position capture or exact angle target is needed for demo counting. Stop if you feel pain. Camera measurements are estimates, not a medical assessment.','कैमरा बगल में रखें। काउंटडाउन के बाद निचला पैर हिलाएँ और वापस लाएँ। घुटना और टखना या एड़ी दिखनी चाहिए; पूरा पैर दिखना ज़रूरी नहीं। दर्द हो तो रुकें। कैमरे के माप अनुमान हैं, चिकित्सा जाँच नहीं।')}</p></section>`;
 $('rehabLanguage').onclick=toggle;
 for(const button of landing.querySelectorAll('[data-knee-exercise]'))button.onclick=()=>{store.setItem('kinarc.onboarding.done','yes');window.kinarc.select(button.dataset.kneeExercise);renderPanel();translateControls()};
 for(const a of landing.querySelectorAll('a[href="#workbench"]'))a.addEventListener('click',()=>store.setItem('kinarc.onboarding.done','yes'));
 $('demoExercise').onchange=()=>{playing=false;demoElapsed=0;demoCount=0;$('demoReps').textContent='0 / 5';$('demoPlay').textContent=t('Play demonstration','डेमो चलाएँ');drawDemo(140)};
 $('demoSlider').oninput=()=>{playing=false;drawDemo(Number($('demoSlider').value))};
 $('demoPlay').onclick=()=>{playing=!playing;last=0;demoElapsed=0;demoCount=0;$('demoReps').textContent='0 / 5';$('demoPlay').textContent=playing?t('Pause demonstration','डेमो रोकें'):t('Play demonstration','डेमो चलाएँ')};
 drawDemo(140);renderPanel();translateControls();
}
function translateControls(){
 for(const [id,en,hi] of [['camera','Start camera','कैमरा शुरू करें'],['trial','Show me one rep','एक दोहराव दिखाएँ'],['demo','Try rehearsal','अभ्यास डेमो'],['upload','Analyze a video file','वीडियो की जाँच करें'],['finish','Finish & save','पूरा करें और सहेजें'],['cancel','Discard session','सत्र हटाएँ'],['endSession','End session','सत्र समाप्त करें']])$(id).textContent=t(en,hi);
 for(const [selector,en,hi] of [['label[for=exercise]','Exercise','व्यायाम'],['label[for=goal]','Rep target per set','प्रति सेट दोहराव'],['#movementInstructions summary','Exercise instructions','व्यायाम के निर्देश'],['#reflection','', '']]){if(!en)continue;document.querySelector(selector).textContent=t(en,hi)}
 const labels=document.querySelectorAll('.readouts small');[t('Joint angle','जोड़ का कोण'),t('Repetitions','दोहराव'),t('Session time','सत्र का समय')].forEach((s,i)=>labels[i].textContent=s);
 const name=$('exercise').value;
 $('guide').textContent=lang==='hi'?(name==='Knee bend'?'स्थिर कुर्सी पर बगल करके बैठें। जाँघ को सहारा दें। चिकित्सक की सीमा में घुटने को धीरे मोड़ें और वापस लाएँ।':'स्थिर सहारा पकड़कर बगल करके खड़े हों। जाँघ को सीधा रखें। एड़ी को पीछे उठाएँ और धीरे नीचे लाएँ।')+' डेमो गिनती के लिए घुटना और टखना या एड़ी दिखाएँ। दर्द हो तो रुकें।':exercises[name].instructions.join(' ');
 for(const option of $('exercise').options)option.textContent=option.value==='Knee bend'?t('Seated knee bend','बैठकर घुटना मोड़ना'):t('Standing hamstring curl','खड़े होकर घुटना मोड़ना');
 for(const [hash,en,hi] of [['landing','Home','होम'],['workbench','Session','सत्र'],['journal','History','इतिहास']]){const a=document.querySelector('header nav a[href="#'+hash+'"]');if(a)a.textContent=t(en,hi)}

}
function toggle(){lang=lang==='en'?'hi':'en';store.setItem('kinarc.language',lang);playing=false;render()}
let playing=false,last=0,demoElapsed=0,demoCount=0;
function drawDemo(angle){const c=$('rehabFigure');portrait(c.getContext('2d'),$('demoExercise').value,'left',angle);$('demoAngle').textContent=Math.round(angle)+'°';$('demoSlider').value=angle;const outside=rangeStatus(angle,{min:115,max:160,reps:5})==='outside';$('demoWarning').textContent=outside?t('Pause — outside the demo range','रुकें — डेमो सीमा के बाहर'):t('Within the demo range','डेमो सीमा के भीतर');$('demoWarning').className=outside?'rehab-alert':'rehab-ok'}
function animate(now){if(playing&&!landing.hidden){if(last)demoElapsed+=Math.min(now-last,100);const phase=demoElapsed/3500;drawDemo(137.5+22.5*Math.cos(phase*2*Math.PI));demoCount=Math.min(5,Math.floor(phase));$('demoReps').textContent=demoCount+' / 5';if(demoCount===5){playing=false;$('demoPlay').textContent=t('Replay demonstration','डेमो दोबारा चलाएँ')}}last=now;requestAnimationFrame(animate)}
const panel=document.createElement('section');panel.className='rehab-plan';$('workbench').querySelector('.heading').after(panel);
const warning=document.createElement('div');warning.id='rehabWarning';warning.setAttribute('role','alert');document.querySelector('.monitor').after(warning);
function renderPanel(){const p=plan();panel.innerHTML=`<div class="heading"><div><p class="eyebrow">${t('YOUR CLINICIAN’S INSTRUCTIONS','आपके चिकित्सक के निर्देश')}</p><h2>${t('Knee rehabilitation session','घुटने की फिजियोथेरेपी का सत्र')}</h2></div><button id="sessionLanguage" type="button">${t('हिन्दी','English')}</button></div><p>${t('Enter your clinician’s limits for this exercise. 180° means a straight knee. Limits trigger warnings only when the knee landmarks are visible. Demo reps use relative movement, not exact endpoints.','इस व्यायाम के लिए चिकित्सक की सीमा दर्ज करें। 180° का अर्थ सीधा घुटना है। घुटने के जोड़ दिखने पर ही सीमा की चेतावनी मिलती है। डेमो गिनती गति पर आधारित है, सटीक कोण पर नहीं।')}</p><p>${t('Camera demo: warning bounds 60°–180°, 5 repetitions. No calibration needed: move your lower leg and return. Estimated demo counting tolerates partial visibility. A smaller angle means a more bent knee; 180° means straight. These are demonstration values, not postoperative targets.','कैमरा डेमो: चेतावनी सीमा 60°–180°, 5 दोहराव। स्थिति दर्ज करना ज़रूरी नहीं: निचला पैर हिलाएँ और वापस लाएँ। छोटा कोण मतलब अधिक मुड़ा घुटना; 180° मतलब सीधा। ये डेमो मान हैं, ऑपरेशन के बाद के लक्ष्य नहीं।')}</p><button id="useDemoSettings" type="button">${t('Use demo settings','डेमो सेटिंग इस्तेमाल करें')}</button><form id="rehabForm"><div class="rehab-fields"><label>${t('Minimum joint angle (°)','न्यूनतम जोड़ का कोण (°)')}<input id="rehabMin" type="number" min="0" max="170" required value="${p?.min??''}"></label><label>${t('Maximum joint angle (°)','अधिकतम जोड़ का कोण (°)')}<input id="rehabMax" type="number" min="10" max="180" required value="${p?.max??''}"></label><label>${t('Prescribed repetitions','निर्धारित दोहराव')}<input id="rehabReps" type="number" min="1" max="100" required value="${p?.reps??''}"></label></div><label><input id="rehabConfirm" type="checkbox" required> ${t('These values were provided by my treating clinician.','ये मान मेरे चिकित्सक ने दिए हैं।')}</label><button class="primary">${t('Apply to knee session','घुटने के सत्र पर लागू करें')}</button></form><p id="rehabPlanStatus" role="status"></p><p id="rehabReward"></p><button id="rehabExport">${t('Download clinician summary','चिकित्सक के लिए सारांश डाउनलोड करें')}</button>`;
 $('sessionLanguage').onclick=toggle;
 $('useDemoSettings').disabled=window.kinarc.active();
 $('useDemoSettings').onclick=()=>{if(window.kinarc.active())return;const p={min:60,max:180,reps:5,source:'demo'};store.setItem(key(),JSON.stringify(p));window.kinarc.select($('exercise').value);$('rangeStart').value=p.max;$('rangeEnd').value=p.min;$('goal').value=p.reps;$('sets').value=1;$('rangeStart').dispatchEvent(new Event('change'));translateControls();renderPanel();$('rehabPlanStatus').textContent=t('Demo settings applied: 60°–180°, 5 reps. Start the camera, move the lower leg and return. No calibration needed.','डेमो सेटिंग लागू: 60°–180°, 5 दोहराव। कैमरा शुरू करें, निचला पैर हिलाएँ और वापस लाएँ।')};
 $('rehabForm').onsubmit=e=>{e.preventDefault();if(window.kinarc.active())return;const p={min:Number($('rehabMin').value),max:Number($('rehabMax').value),reps:Number($('rehabReps').value)};if(!validatePlan(p)){$('rehabPlanStatus').textContent=t('Use whole repetitions and angles at least 10° apart.','पूर्ण दोहराव और कम से कम 10° के अंतर वाले कोण दर्ज करें।');return}store.setItem(key(),JSON.stringify(p));window.kinarc.select($('exercise').value);$('rangeStart').value=p.max;$('rangeEnd').value=p.min;$('goal').value=p.reps;$('sets').value=1;$('rangeStart').dispatchEvent(new Event('change'));translateControls();$('rehabPlanStatus').textContent=t('Plan applied. Position the camera side-on and start when ready.','योजना लागू हुई। कैमरा बगल में रखें और तैयार होने पर शुरू करें।')};
 $('rehabExport').onclick=()=>{const rows=window.kinarc.records().filter(r=>kneeExercises.includes(r.exercise)&&r.mode!=='Clay rehearsal');const summary={title:'KinArc knee rehabilitation — clinician review',patient:window.kinarc.profile().name,exportedAt:new Date().toISOString(),angleConvention:'Included 2D joint angle; 180 degrees = straight. Not axial rotation.',limitations:'Camera estimates; not a clinical assessment. No video included.',sessions:rows.map(({exercise,date,reps,seconds,min,max,note,rehab,range,side,mode,measurementKind})=>({exercise,date,reps,seconds,min,max,note,rehab,configuredRange:range,side,mode,measurementKind}))};const url=URL.createObjectURL(new Blob([JSON.stringify(summary,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='kinarc-clinician-summary.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 if(p?.source==='demo')$('rehabPlanStatus').textContent=t('Demo settings — not a clinician prescription.','डेमो सेटिंग — चिकित्सक का निर्देश नहीं।');
 reward();
 for(const input of $('rehabForm').elements)input.disabled=window.kinarc.active();
}
function reward(){const n=window.kinarc.records().filter(r=>kneeExercises.includes(r.exercise)&&r.mode!=='Clay rehearsal'&&r.rehab?.plan&&r.rehab.countingMode!=='liberal-demo'&&r.rehab.plan.source!=='demo'&&r.reps>=r.rehab.plan.reps).length;$('rehabReward').textContent=t(`🌿 ${n} recovery leaves · one per completed prescribed session. Rest days welcome.`,`🌿 ${n} रिकवरी पत्तियाँ · हर पूरे निर्धारित सत्र पर एक। आराम के दिन भी ज़रूरी हैं।`)}
document.addEventListener('kinarc-saved',reward);
document.addEventListener('kinarc-rehab-ended',()=>{warning.textContent='';renderPanel()});
document.addEventListener('kinarc-rehab-frame',()=>{$('useDemoSettings').disabled=true;for(const input of $('rehabForm').elements)input.disabled=true});
document.addEventListener('kinarc-route',()=>{if(!window.kinarc.active())renderPanel();translateControls()});
document.addEventListener('kinarc-rehab-frame',e=>{const {session:s,angle,estimated}=e.detail;if(!kneeExercises.includes(s.exercise)){warning.textContent='';return}if(!s.rehab)s.rehab={plan:plan(),warnings:0};if(s.tracker.liberal)s.rehab.countingMode='liberal-demo';const state=estimated?'estimated':rangeStatus(angle,s.rehab.plan);if(state==='outside'&&s.rehab.previous!=='outside')s.rehab.warnings++;s.rehab.previous=state;warning.className=state==='outside'?'rehab-alert':state==='estimated'?'rehab-estimate':'rehab-ok';const messages={estimated:t('Partial-view demo: estimating reps from lower-leg movement. Knee angle limits cannot be checked.','अधूरा दृश्य डेमो: निचले पैर की गति से गिनती का अनुमान। घुटने के कोण की सीमा की जाँच नहीं हो सकती।'),outside:t('PAUSE — knee angle outside your configured limits. Return gently; stop if painful.','रुकें — घुटने का कोण निर्धारित सीमा से बाहर है। धीरे वापस आएँ; दर्द हो तो रुकें।'),within:t('Estimated angle within configured limits. Stop if you feel pain.','अनुमानित कोण निर्धारित सीमा में है। दर्द हो तो रुकें।'),unseen:t('Knee not visible — range cannot be checked.','घुटना नहीं दिख रहा — सीमा की जाँच नहीं हो सकती।'),unconfigured:t('No clinician limits configured — this is a demonstration session.','चिकित्सक की सीमा दर्ज नहीं है — यह केवल डेमो सत्र है।')};const message=(s.rehab.plan?.source==='demo'?t('DEMO · ','डेमो · '):'')+messages[state];if(warning.textContent!==message)warning.textContent=message;});
// A small presentation layer over the unchanged exercise detectors.
$('exercise').replaceChildren(...kneeExercises.map(name=>new Option(name,name)));
$('exercise').value='Knee bend';$('exercise').dispatchEvent(new Event('change'));
$('exercise').addEventListener('change',()=>{renderPanel();translateControls()});
$('sets').value=1;$('restSeconds').value=0;
$('movementInstructions').open=true;
$('cameraOptions').open=true;
// The demo remains available without a plan; camera practice uses the applied limits.
$('camera').addEventListener('click',event=>{
 const p=plan();
 if(!p||Number($('rangeStart').value)!==p.max||Number($('rangeEnd').value)!==p.min||Number($('goal').value)!==p.reps){
  event.preventDefault();event.stopImmediatePropagation();
  $('rehabPlanStatus').textContent=t('Apply your clinician’s limits above before starting the camera.','कैमरा शुरू करने से पहले ऊपर चिकित्सक की सीमा लागू करें।');
  $('rehabMin').focus();
 }
},true);
const choice=document.createElement('div');choice.className='rehab-choice';
choice.append(document.querySelector('label[for="exercise"]'),$('exercise'));
panel.before(choice);choice.hidden=true;
const nav=document.querySelector('header nav');nav.replaceChildren();
for(const [hash,label] of [['landing','Home'],['workbench','Session'],['journal','History']]){const a=document.createElement('a');a.href='#'+hash;a.textContent=label;nav.append(a)}
for(const a of nav.querySelectorAll('a'))a.addEventListener('click',()=>store.setItem('kinarc.onboarding.done','yes'));

document.querySelector('#workbench h1').textContent='Knee physiotherapy / घुटने की फिजियोथेरेपी';
render();requestAnimationFrame(animate);

const calibrationBox=document.createElement('div');calibrationBox.className='rehab-calibration';calibrationBox.hidden=true;
const calibrationText=document.createElement('p');calibrationText.setAttribute('role','status');
const calibrationButton=document.createElement('button');calibrationButton.className='primary';
calibrationBox.append(calibrationText,calibrationButton);document.querySelector('.readouts').after(calibrationBox);
let liveSession=null;
function calibrationUI(s){
 liveSession=s;
 if(s.mode!=='Camera'||s.exercise!=='Knee bend'){calibrationBox.hidden=true;return}
 calibrationBox.hidden=false;
 const tracker=s.tracker;
 if(tracker.liberal){
  calibrationButton.hidden=true;calibrationError.textContent='';
  calibrationText.textContent=t('Forgiving demo counter · no position capture needed. Keep the knee and ankle or heel visible. Move the lower leg, then return. Counts are estimates, not verified physiotherapy reps.','सरल डेमो गिनती · स्थिति दर्ज करना ज़रूरी नहीं। घुटना और टखना या एड़ी दिखाएँ। निचला पैर हिलाएँ, फिर वापस लाएँ। गिनती अनुमान है, सत्यापित फिजियोथेरेपी दोहराव नहीं।');
  if(s.workout.state==='active'&&!s.paused)$('phaseHint').textContent=tracker.angle===null?t('Show your knee and ankle or heel.','घुटना और टखना या एड़ी दिखाएँ।'):tracker.phase==='bent'?t('Movement detected — return to your starting position.','गतिविधि मिली — शुरुआती स्थिति पर वापस आएँ।'):t('Bend and return. No need to reach an exact angle or hold.','मोड़ें और वापस लाएँ। सटीक कोण या रुकना ज़रूरी नहीं।');
  document.querySelector('.readouts small').textContent=s.partialEstimate?t('Knee angle unavailable','घुटने का कोण उपलब्ध नहीं'):t('Estimated knee angle','अनुमानित घुटने का कोण');
  return;
 }
 calibrationButton.hidden=!tracker.calibration;
 calibrationButton.disabled=s.workout.state!=='active'||s.paused||tracker.angle===null;
 if(tracker.calibration){
  const start=tracker.calibration==='start';
  calibrationText.textContent=start?t('Setup 1/2: extend your knee comfortably, hold steady, then capture. Counting starts after setup.','सेटअप 1/2: घुटना आराम से सीधा करें, स्थिर रखें और दर्ज करें। सेटअप के बाद गिनती शुरू होगी।'):t('Setup 2/2: bend comfortably within your limits, hold steady, then capture.','सेटअप 2/2: अपनी सीमा में आराम से घुटना मोड़ें, स्थिर रखें और दर्ज करें।');
  calibrationButton.textContent=start?t('Capture starting position','शुरुआती स्थिति दर्ज करें'):t('Capture bent position','मुड़ी स्थिति दर्ज करें');
  $('phaseHint').textContent=calibrationText.textContent;
 }else{
  calibrationText.textContent=t('One rep: return to ≥ '+Math.ceil(tracker.range.start)+'°, bend to ≤ '+Math.floor(tracker.range.end)+'°, then return. Hold briefly at each end.','एक दोहराव: ≥ '+Math.ceil(tracker.range.start)+'° पर लौटें, ≤ '+Math.floor(tracker.range.end)+'° तक मोड़ें, फिर वापस लौटें। दोनों सिरों पर थोड़ी देर रुकें।');
  if(tracker.angle===null)$('phaseHint').textContent=t('Knee not visible. Keep hip, knee and ankle in frame.','घुटना नहीं दिख रहा। कूल्हा, घुटना और टखना कैमरे में रखें।');
 }
}
const calibrationError=document.createElement('p');calibrationError.setAttribute('role','alert');calibrationBox.append(calibrationError);
calibrationButton.onclick=()=>{if(!liveSession||calibrationButton.disabled)return;try{liveSession.tracker.capture();calibrationError.textContent='';calibrationUI(liveSession)}catch(e){calibrationError.textContent=lang==='hi'?'स्थिति दर्ज नहीं हुई। स्थिर रहें, कैमरा बगल में रखें और सीमा में कम से कम 20° का अंतर रखें। दर्द हो तो रुकें।':e.message}};
document.addEventListener('kinarc-rehab-readout',e=>calibrationUI(e.detail));
document.addEventListener('kinarc-rehab-ended',()=>{liveSession=null;calibrationBox.hidden=true;calibrationError.textContent=''});
