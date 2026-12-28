'use strict';
// Гра як застосунок: піктограмка на екрані телефона, запуск без браузера, робота без інтернету
const APP=(()=>{
 const ua=navigator.userAgent,top=(()=>{try{return window.top===window}catch{return false}})();
 const ios=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1,droid=/Android/.test(ua);
 const alone=navigator.standalone===true||matchMedia('(display-mode:standalone)').matches||matchMedia('(display-mode:fullscreen)').matches;
 // Посилання, відкрите всередині Facebook, Viber тощо: звідти піктограмку не додати
 const inApp=/FBAN|FBAV|Instagram|Viber|Line\/|MicroMessenger/.test(ua)||droid&&/; wv\)/.test(ua)||ios&&!/Safari\//.test(ua);
 let ask=null,done=false,upd=()=>{};
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;upd();const b=document.getElementById('insNow');if(b)b.hidden=false});
 addEventListener('appinstalled',()=>{ask=null;done=true;upd()});
 if(top&&'serviceWorker'in navigator&&/^https?:$/.test(location.protocol))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
 const I=(d,l)=>`<svg class="ic" viewBox="0 0 48 48" role="img" aria-label="${l}">${d}</svg>`;
 const IC={dots:I('<g fill="currentColor" stroke="none"><circle cx="12" cy="24" r="4"/><circle cx="24" cy="24" r="4"/><circle cx="36" cy="24" r="4"/></g>','⋯'),
  vdots:I('<g fill="currentColor" stroke="none"><circle cx="24" cy="12" r="4"/><circle cx="24" cy="24" r="4"/><circle cx="24" cy="36" r="4"/></g>','⋮'),
  share:I('<path d="M17 19h-5v22h24V19h-5M24 30V6M16 13l8-8 8 8"/>','↑'),plus:I('<rect x="8" y="8" width="32" height="32" rx="8"/><path d="M24 16v16M16 24h16"/>','+'),
  ok:I('<path d="M9 25l10 10 20-23"/>','✓')};
 const T={btn:['Додати на екран телефона','Add to phone screen'],now:['Додати зараз','Add it now'],
  why:['Гра матиме свою піктограмку на екрані телефона. Це треба зробити лише раз.','The game will have its own icon on your phone screen. You only do this once.'],
  end:['Готово! Тепер шукайте на екрані телефона піктограмку «Подарунки» з червоним подарунком і запускайте гру з неї.','Done! Look for the “Подарунки” icon with a red present on your phone screen and start the game from it.'],
  okT:['Гра вже на екрані','The game is on your screen'],
  inApp:[ios?'Ця сторінка відкрита всередині іншої програми. Спершу відкрийте її в Safari.':'Ця сторінка відкрита всередині іншої програми. Спершу відкрийте її в Chrome.',ios?'This page is open inside another app. First open it in Safari.':'This page is open inside another app. First open it in Chrome.'],
  copy:['Скопіювати посилання','Copy the link'],copied:['Скопійовано','Copied'],copyNo:['Не вдалося скопіювати','Could not copy']};
 // [малюнок, українською, англійською]. Назви кнопок двома мовами: телефон може бути налаштований інакше, ніж гра
 const STEPS={
  ios:[['share','Торкніться кнопки «Поширити» (Share). Якщо її не видно, спершу торкніться трьох крапок.','Tap the Share button. If you don’t see it, tap the three dots first.','dots'],
   ['plus','Прокрутіть список униз і торкніться «На Початковий екран» (Add to Home Screen).','Scroll down the list and tap “Add to Home Screen”.'],
   ['ok','Торкніться «Додати» (Add). Якщо є «Відкрити як вебпрограму» (Open as Web App), нехай буде ввімкнено.','Tap “Add”. If you see “Open as Web App”, leave it switched on.']],
  droid:[['vdots','Торкніться трьох крапок у кутку браузера. У Samsung Internet це три риски внизу.','Tap the three dots in the corner of the browser. In Samsung Internet it is the three lines at the bottom.'],
   ['plus','Торкніться «Додати на головний екран» (Add to Home screen) або «Установити додаток» (Install app).','Tap “Add to Home screen” or “Install app”.'],
   ['ok','Торкніться «Установити» (Install) або «Додати» (Add).','Tap “Install” or “Add”.']],
  app:[['dots','Торкніться трьох крапок або «Поширити» (Share) і виберіть «Відкрити в браузері» (Open in browser).','Tap the three dots or Share and choose “Open in browser”.'],
   ['share','Не вийшло? Скопіюйте посилання кнопкою нижче, відкрийте браузер і вставте його вгорі.','No luck? Copy the link with the button below, open the browser and paste it at the top.'],
   ['ok','Там знову торкніться «Додати на екран телефона».','There, tap “Add to phone screen” again.']]};
 return{T,get show(){return top&&!alone&&!done&&(ios||droid||!!ask)},get inApp(){return inApp},get canAsk(){return!!ask},onChange(f){upd=f},
  // системне віконце «Установити»: на Android досить одного дотику
  async ask(){const a=ask;if(!a)return false;ask=null;try{await a.prompt();return(await a.userChoice).outcome==='accepted'}catch{return false}},
  async copy(){try{await navigator.clipboard.writeText(location.href.split('#')[0]);return true}catch{return false}},
  html(l){return`<p>${inApp?T.inApp[l]:T.why[l]}</p><ol class="ins">${STEPS[inApp?'app':ios?'ios':'droid'].map(s=>`<li><span>${s[3]?IC[s[3]]:''}${IC[s[0]]}</span><p>${s[1+l]}</p></li>`).join('')}</ol>${inApp?'':`<button id="insNow" class="main" data-r="now" ${ask?'':'hidden'}>${T.now[l]}</button>`}`}}
})();
