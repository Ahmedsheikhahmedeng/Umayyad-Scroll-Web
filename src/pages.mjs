import {duration,scenes} from './tour-data.mjs';
import {labels} from './lang.mjs';
import {collection} from './content.mjs';
import {credits} from './references.mjs';
import {reading} from './reading.mjs';

const paths = {
  next:'M3 12h18m-7-7 7 7-7 7', prev:'M21 12H3m7-7-7 7 7 7', up:'M12 21V3m-7 7 7-7 7 7',
  down:'M12 3v18m-7-7 7 7 7-7', external:'M5 19 19 5M5 5h14v14', close:'m5 5 14 14M19 5 5 19',
  menu:'M2 8h20M2 16h20', chevron:'M5 9l7 7 7-7', expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  play:'M7 4.5v15L20 12z', sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6M18.4 18.4 20 20M4 20l1.6-1.6M18.4 5.6 20 4',
  moon:'M21 14A9.5 9.5 0 0 1 10 3 9.4 9.4 0 1 0 21 14Z',
  eye:'M1.5 12Q12 -4 22.5 12 12 28 1.5 12ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  pause:'M8 5v14M16 5v14',
  book:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',
  pin:'M19.5 10c0 5.5-7.5 12-7.5 12S4.5 15.5 4.5 10a7.5 7.5 0 1 1 15 0Zm-5 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z'
};
const icon = id => `<svg class="icon ${id}" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[id]}"/></svg>`;
const mark = '<img class="mark" alt="" width="48" height="48" src="amblem.svg">';
const mapURL='https://www.google.com/maps/search/?api=1&amp;query=33.5114,36.3067';
const plan=`<svg class="tour-plan" viewBox="-5 -5 110 74" aria-hidden="true">
  <g fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round">
    <path d="M44 4H4V60H96V4H56M4 39H96M10 39V10H90V39"/>
    <path d="M5 47h90M5 54h90M44 39v21M56 39v21M5 34h90" stroke-dasharray="2 3" opacity=".7"/>
    <path d="M4 21h6m80 0h6M46 4h8V1h-8ZM1 57h6v6H1zm92 0h6v6h-6z" fill="#10272b"/>
    <circle cx="50" cy="22" r="4.2"/><circle cx="22" cy="22" r="3"/><circle cx="78" cy="22" r="3"/>
    <circle cx="50" cy="49" r="5"/>
  </g>
  <g class="plan-dot" transform="translate(50 22)"><circle r="8" fill="#ffd482" opacity=".27"/><circle r="4.1" fill="#f5cd7c" stroke="#fff7d9" stroke-width="1.5"/></g>
</svg>`;

export const filenames={
  en:{index:'index.html',architecture:'architecture.html',tour:'tour.html',arsiv:'arsiv.html',404:'404.html'},
  ar:{index:'ar.html',architecture:'architecture-ar.html',tour:'tour-ar.html',arsiv:'arsiv-ar.html',404:'404-ar.html'}
};
export function page(type,baseUrl,lang='en') {
  const ui=labels(lang);
  const {ar,t}=ui;
  const {spaces,years}=collection(t);
  const copy=reading(t);
  const main=type==='index',error=type==='404';
  const here=filenames[lang],other=ar?'en':'ar';
  const home=main?'':here.index;
  const name=t('Umayyad Mosque','الجامع الأموي');
  const sectionLabels=t(['Architecture','History','Mosque tour','Gallery','Prayer times','Visit'],
    ['عمارة الجامع','التاريخ','جولة في الجامع','الصور','مواقيت الصلاة','الزيارة']);
  const nav=['architecture','tarihce','walk','mimari','vakitler','ziyaret'];
  const navigation=nav.map((id,i)=>
    `<a href="${home}#${id}">${sectionLabels[i]}</a>`).join('');
  const close=`<button type="button" class="round dismiss" aria-label="${t('Close','إغلاق')}">${icon('close')}</button>`;
  const soundButton=`<button class="sound bottom-action" type="button" aria-pressed="false" title="${t('Courtyard sounds','أصوات الصحن')}"><span class="round waves" aria-hidden="true">${'<i></i>'.repeat(7)}</span><span class="sound-name">${ui.sound}</span></button>`;
  const coords=t('<bdi dir="ltr">33.5114° N &nbsp; 36.3067° E</bdi>','<bdi>٣٣٫٥١١٤° شمالاً<span class="coord-east">٣٦٫٣٠٦٧° شرقاً</span></bdi>');
  const details=(pairs,open=false)=>pairs.map(([title,body],i)=>`<details${open && i===0?' open':''}><summary>${title}</summary><p>${body}</p></details>`).join('');
  const language=`<a class="language" lang="${other}" dir="${ar?'ltr':'rtl'}" href="${filenames[other][type]}" hreflang="${other}">${t('العربية','English')}</a>`;
  const films=[here.architecture,here.tour];
  const chapters=t(['Architecture','Mosque tour'],['عمارة الجامع','جولة في الجامع']);
  const isFilm=films.includes(here[type]);
  const index=type==='tour'?1:0;
  const compass=`<svg class="compass" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor">
    <circle cx="32" cy="32" r="25"/><circle cx="32" cy="32" r="21" stroke-dasharray="1 4.5"/>
    <path d="M32 1v8m0 46v8M1 32h8m46 0h8M16 16l32 32m0-32L16 48" opacity=".72"/>
    <g class="needle"><path d="M32 9l5 23-5 23-5-23Z" fill="#0b2025"/><path d="M32 9l5 23H27Z" fill="currentColor"/></g></svg>`;
  const openLabel=t('Chapters','المشاهد');
  const listTitle=t('Film chapters','مشاهد الفيلم');
  const historyLink=t('Explore the history','اقرأ تاريخ الجامع');
  function filmPage(index,embedded=false){
    const seconds=duration[index];
    const intro=ui.guide[index][0];
    const id='chapter-'+index;
    const title=index?t('Through the north gate','من الباب الشمالي'):t('A courtyard takes shape','ملامح الصحن');
    const line=index?t('There, framed by the arch, is the fountain you saw on the plan. Walk towards it.','ها هي البحرة التي رأيناها في المخطّط تظهر من بين دِفّتَي الباب. لنتقدّم نحوها.'):t('Find the circle at the heart of the plan. It marks the fountain we’ll pass on our way inside.','تأمّل الدائرة في قلب المخطّط. هنا سنمرّ ببحرة الوضوء في طريقنا إلى الحرم.');
    const eye=`<button class="annotations" type="button" aria-pressed="true" aria-label="${t('Architectural notes','الشروح المعمارية')}" title="${ui.hide}">${icon('eye')}</button>`;
    const instruction=`<div class="film-instruction">${icon('down')}${index?t('Scroll to walk through','مرّر للتجوّل في الجامع'):t('Scroll to build the mosque','مرّر لمتابعة مراحل البناء')}</div>`;
    const onwards=index?here.arsiv:embedded?'#tarihce':here.tour;
    return `${embedded?`<section class="story-film" data-film="${index}" aria-labelledby="${id}">`:`
  <main id="main" class="journey" tabindex="-1" data-film="${index}" style="--seconds:${seconds}">
    <h1 class="sr">${name} · ${chapters[index]}</h1>`}
    <div class="stage">
      <div class="reel ${index?'walk':'build'}">
        <picture>
          ${index?'':'<source media="(max-aspect-ratio: 9/10)" srcset="media/plan-mobile.webp">'}
          <img ${embedded?'loading="lazy" fetchpriority="low"':'fetchpriority="high"'} decoding="sync" alt="" src="media/${index?'gate':'plan-desktop'}.webp" width="1600" height="900">
        </picture>
        <video playsinline muted preload="metadata" aria-label="${index?t('A walk from the courtyard into the prayer hall','جولة من صحن الجامع إلى حرمه'):t('An architectural reconstruction of the mosque','تصوّر لبناء الجامع من المخطط إلى القباب')}" disablepictureinpicture></video>
      </div>
      <div class="stage-ui">
        ${embedded?`<div class="tour-top">
          <a class="solo" href="${films[index]}" title="${t('Open standalone film','افتح الفيلم في صفحة مستقلة')}"><bdi>${ui.digits('0'+(index+1))}</bdi><i></i>${chapters[index]} ${icon('external')}</a>
          <div class="tour-actions">${eye}<a class="skip-ahead" href="${index?'#mimari':'#tarihce'}">${index?sectionLabels[3]:sectionLabels[1]}${icon('down')}</a></div>
        </div>
        <div class="chapter-intro"><h2 id="${id}">${title}</h2><p>${line}</p>${instruction}</div>`:`
        <header class="tour-top">
          <a class="film-home" href="${here.index}" aria-label="${t('Home · Umayyad Mosque','العودة إلى الصفحة الرئيسية')}">${mark}<span>${t('Home','الرئيسية')}</span></a>
          <nav class="chapters" aria-label="${t('Films','الأفلام')}">
            ${chapters.map((chapter,i)=>`<a href="${films[i]}"${i===index?' aria-current="page"':''}><bdi>${ui.digits('0'+(i+1))}</bdi> <span>${chapter}</span></a>`).join('')}
          </nav>
          <div class="tour-actions">${language}${soundButton}${eye}</div>
        </header>`}
        <div class="guide-layer">
          <svg class="leader" aria-hidden="true">
            <path class="thread" pathLength="1"/>
            <g class="spot">
              <circle r="15" class="glow"/><circle r="9" class="ring"/><circle r="3.3" class="point"/>
              <path class="arrow-tip" d="M-21 -4.5 -13 0 -21 4.5"/>
            </g>
          </svg>
          <div class="scene-caption"><h2>${intro[0]}</h2><p>${intro[1]}</p></div>
        </div>
        <div class="tour-bottom">
          <a class="position-link" href="${mapURL}" rel="noopener" target="_blank" title="${t('Approximate tour position · Open in Maps','موضع الجولة التقريبي · افتح موقع الجامع على الخريطة')}">
            ${plan}<span><span class="sr">${t('Approximate location','الموقع التقريبي')} </span><span class="place">${intro[2]}</span><span class="coordinates">${coords}${icon('external')}</span></span>
          </a>
          <div class="console">
            ${embedded?'':instruction}
            <div class="timeline-control" dir="ltr">
              <button class="time-play round" type="button" aria-label="${ui.play}" title="${ui.play}">${icon('play')}${icon('pause')}</button>
              <span class="elapsed">${ui.stamp(0)}</span>
              <div class="track">
                ${scenes[index].slice(1).map(cue=>`<i style="left:${cue.at/seconds*100}%"></i>`).join('')}
                <input type="range" min="0" max="${seconds*30}" step="1" value="0" aria-label="${t('Seek in film','التنقّل في الفيلم')}">
              </div>
              <span class="total">${ui.stamp(seconds)}</span>
            </div>
          </div>
          <div class="film-tools"><button class="open-script" type="button" title="${listTitle}" aria-haspopup="dialog">${icon('book')}<span>${openLabel}</span></button><button class="enlarge" type="button" aria-label="${ui.fullscreen}" title="${ui.fullscreen}">${icon('expand')}</button></div>
        </div>
        ${embedded&&index?`<p class="walk-end">${t('Behind the lattice is the shrine of the Prophet Yahya, known to Christians as John the Baptist.','خلف هذا الشبّاك مقام النبي يحيى عليه السلام، المعروف في التراث المسيحي بيوحنا المعمدان.')}</p>`:''}
        <a class="film-next" href="${onwards}" hidden>${index?historyLink:embedded?t('Discover the history','اكتشف تاريخ الجامع'):t('Enter the mosque','ابدأ الجولة داخل الجامع')} ${icon('next')}</a>
        <p class="media-warning" role="status" hidden>${t('Film unavailable. Scroll through the stills.','تعذّر تشغيل الفيلم. مرّر لتصفّح اللقطات.')}</p>
        <noscript><p class="media-warning"><a href="${index?'media/umayyad-tour-desktop.mp4':'media/umayyad-desktop.mp4'}">${t('Open film','شاهد الفيلم')}</a></p></noscript>
      </div>
    </div>
    <dialog class="transcript" data-lenis-prevent aria-labelledby="script-${id}">
      <header><h2 id="script-${id}">${listTitle}</h2>${close}</header>
      <p>${index?t('Follow the route from the northern gate to the shrine of Yahya. Choose a stop to see it in the film.','تبدأ الجولة عند الباب الشمالي وتنتهي عند مقام النبي يحيى عليه السلام. اختر أيّ محطة لمشاهدتها في الفيلم.'):t('An artist’s reconstruction of the mosque as it stands today. Choose a detail to see it take shape.','يعرض الفيلم تصوّراً فنياً لبناء الجامع بهيئته الحالية. اختر أحد معالمه لترى كيف يتشكّل في المجسّم.')}</p>
      <ol>${ui.guide[index].map(([heading],i)=>`<li><button data-cue="${scenes[index][i].at}"><bdi dir="ltr">${ui.stamp(scenes[index][i].at)}</bdi><span><strong>${heading}</strong>${copy.notes[index][i]}</span>${icon('next')}</button></li>`).join('')}</ol>
    </dialog>
  ${embedded?'</section>':'</main>'}`;
  }
  const first=`
  <section class="hero" id="baslangic" aria-labelledby="title">
    <picture class="cover">
      <source media="(max-aspect-ratio: 4/5)" srcset="media/cover-mobile.webp">
      <img src="media/cover.webp" fetchpriority="high" alt="${t('An artistic view of the courtyard of the Umayyad Mosque at sunset','تصوّر فني لصحن الجامع الأموي عند الغروب')}" width="1672" height="941">
    </picture>
    <div class="heading">
      <div class="location"><i></i>${t('Damascus, Syria','دمشق، سوريا')}<i></i></div>
      <h1 id="title">${name}</h1>
    </div>
    <div class="hero-actions">
      <a class="arrival" target="_blank" rel="noopener" href="${mapURL}">${compass}<span><strong>${t('Old Damascus','دمشق القديمة')}</strong><span class="coordinates">${coords}${icon('external')}</span></span></a>
      <a href="#architecture" class="scroll-cue"><span class="arch-arrow">${icon('down')}</span><span>${t('Begin the story','ابدأ الحكاية')}</span></a>
      <button class="sound listen" aria-pressed="false"><span class="sound-name">${t('Listen to the courtyard','أصغِ إلى أصوات الصحن')}</span><span class="round waves" aria-hidden="true">${'<i></i>'.repeat(7)}</span></button>
    </div>
  </section>
  <div class="story" id="architecture" style="--first:${duration[0]};--second:${duration[1]}">
    <div class="construction">
      <div class="story-screen">${filmPage(0,true)}</div>
    </div>
    <div id="tarihce">
      <section class="history paper section">
        <div class="history-title">
          <span class="overline">${t('History','تاريخ الجامع')}</span>
          <h2>${t('At the mosque entrance','على عتبة الجامع')}</h2>
          <a class="text-link" href="${here.arsiv}">${historyLink} ${icon('next')}</a>
        </div>
        <figure>
          <a class="arch" href="#walk" aria-label="${t('Open the north gate and begin the mosque tour','افتح الباب الشمالي وابدأ الجولة في الجامع')}">
            <span class="door-frame" aria-hidden="true"><span class="door-wings"><i></i><i></i></span></span>
          </a>
          <figcaption><span>${t('The north gate','الباب الشمالي')}</span><span dir="ltr">${ui.stamp(duration[1])}</span></figcaption>
        </figure>
        <div class="reading">
          ${copy.history.map(p=>`<p>${p}</p>`).join('')}
          <a class="text-link" href="#walk">${t('Enter the mosque','ابدأ الجولة داخل الجامع')} ${icon('down')}</a>
        </div>
      </section>
      <div class="entrance">
        <div id="walk" tabindex="-1"></div>
        <div class="story-screen gate-screen">
          ${filmPage(1,true)}
        </div>
      </div>
    </div>
  </div>
  <section class="architecture section" id="mimari">
    <div class="afterword">
      <span class="overline">${t('From the film to the photographs','من الفيلم إلى الصور')}</span>
      <p>${t('Look again at the courtyard. In the photographs, you can see where the marble catches the light and the mosaics begin.','نعود إلى الصحن في الصور. تأمّل انعكاس الضوء على الرخام، ثم ارفع نظرك إلى الفسيفساء فوق العقود.')}</p>
    </div>
    <div class="gallery-heading">
      <h2>${t('Architectural guide','دليل العمارة')}</h2>
      <label class="picker"><span class="sr">${t('Choose a feature','اختر معلماً')}</span><select id="space">${spaces.map(([title],i)=>`<option value="${i}">${ui.digits(String(i+1).padStart(2,'0'))} &nbsp; ${title}</option>`).join('')}</select>${icon('chevron')}</label>
    </div>
    <div class="gallery">
      <div class="slides" aria-live="polite">
      ${spaces.map(([title,file,alt,info],i)=>`<article class="slide">
        <button class="scene-photo" aria-label="${t('Enlarge photo of','تكبير صورة')} ${title}"><img src="media/photos/${file}.webp" alt="${alt}" loading="lazy" width="1200" height="900"><span class="round">${icon('expand')}</span></button>
        <div class="description"><span class="number">${ui.digits(String(i+1).padStart(2,'0'))} <i></i> ${ui.digits(spaces.length)}</span><h3>${title}</h3><p>${info}</p></div>
      </article>`).join('')}
      </div>
      <div class="gallery-buttons">
        <button aria-label="${t('Previous feature','المعلم السابق')}" class="round" data-step="-1">${icon('prev')}</button>
        <button aria-label="${t('Next feature','المعلم التالي')}" class="round" data-step="1">${icon('next')}</button>
      </div>
    </div>
  </section>
  <section class="times section paper" id="vakitler">
    <div class="time-intro">
      <div><span class="overline">${t('Damascus local time','التوقيت المحلي لدمشق')}</span><h2>${sectionLabels[4]}</h2></div>
      <div class="time-now"><time class="now" dir="ltr">--:--</time><div class="countdown"></div></div>
    </div>
    <div class="day">
      <button class="round" aria-label="${t('Previous day','اليوم السابق')}" data-day="-1">${icon('prev')}</button>
      <span id="date-label" aria-live="polite"></span>
      <button class="round" aria-label="${t('Next day','اليوم التالي')}" data-day="1">${icon('next')}</button>
      <button class="today" type="button" hidden>${t('Today','اليوم')}</button>
    </div>
    <dl class="schedule">${ui.prayers.map(label=>`<div><dt>${label}</dt><dd dir="ltr"></dd></div>`).join('')}</dl>
    <p class="note">${copy.note}</p>
    ${details(copy.customs)}
    <noscript><p>${t('Enable JavaScript to see the current timetable.','فعّل جافاسكربت لعرض مواقيت اليوم.')}</p></noscript>
  </section>
  <section class="visit section" id="ziyaret">
    <img src="media/photos/damascus.webp" alt="${t('The Umayyad Mosque among the rooftops of Old Damascus','الجامع الأموي بين بيوت دمشق القديمة')}" width="1280" height="860" loading="lazy">
    <div class="reading">
      <span class="overline">${t('Old Damascus','دمشق القديمة')}</span><h2>${t('Plan your visit','خطّط لزيارتك')}</h2>
      <p>${copy.directions}</p>${details(copy.visit,true)}
      <a class="text-link" href="${mapURL}" rel="noopener" target="_blank">${icon('pin')} ${t('Open in Maps','افتح الخريطة')} ${icon('external')}</a><p class="visit-coords">${coords}</p>
    </div>
  </section>`;

  const archive=`
  <section class="archive-title" id="baslangic">
    <img class="archive-mosaic" src="media/photos/mosaic.webp" width="1200" height="730" fetchpriority="high" alt="${spaces[3][2]}">
    <div class="archive-heading">
      <span class="overline">${name}</span>
      <h1>${t('Damascus in time','ذاكرة دمشق')}</h1>
      <p>${t('How a place of worship took shape over the centuries','كيف تغيّرت عمارة هذا المكان عبر القرون')}</p>
    </div>
  </section>
  <section class="timeline paper section" id="history">
    <h2>${t('A history of the mosque','تاريخ الجامع')}</h2>
    ${years.map(([year,title,paragraph])=>`<article><span>${year}</span><div><h3>${title}</h3><p>${paragraph}</p></div></article>`).join('')}
  </section>
  ${credits(ui,spaces,copy,icon)}`;

  const missing=`<section class="missing" id="baslangic">${mark}<h1>404</h1><p>${t('Page not found.','الصفحة غير موجودة.')}</p><a href="${here.index}" class="text-link">${t('Return to the courtyard','عُد إلى الصحن')} ${icon('next')}</a></section>`;
  const dialogs=`<dialog class="zoom" data-lenis-prevent aria-label="${t('Enlarged photo','صورة مكبّرة')}">
    ${close}<div class="zoom-image"></div><div class="zoom-caption"><button aria-label="${t('Previous photo','الصورة السابقة')}" data-step="-1" class="round">${icon('prev')}</button><span></span><button aria-label="${t('Next photo','الصورة التالية')}" data-step="1" class="round">${icon('next')}</button></div>
  </dialog>`;

  const title=isFilm?chapters[index]+' | '+t('Umayyad Mosque, Damascus','الجامع الأموي بدمشق'):main?t('Umayyad Mosque | A virtual tour of Damascus','الجامع الأموي بدمشق | جولة افتراضية'):
    error?t('Page not found | Umayyad Mosque','الصفحة غير موجودة | الجامع الأموي'):
    t('Umayyad Mosque | History and sources','الجامع الأموي | التاريخ والمصادر');
  const desc=isFilm?(index?t('Walk through the courtyard of the Umayyad Mosque in Damascus to the mihrab and the shrine of Yahya.','جولة من صحن الجامع الأموي بدمشق إلى محرابه ومقام النبي يحيى عليه السلام.'):t('Follow the Umayyad Mosque in Damascus from its ground plan to the Dome of the Eagle in a scroll-controlled film.','تابع بناء الجامع الأموي بدمشق في تصوّر معماري تفاعلي يبدأ بالمخطط وينتهي بارتفاع المآذن.')):main?t('Explore the Umayyad Mosque in Damascus from its courtyard to its prayer hall. Discover its architecture, photographs, prayer times and visitor information.',
    'تجوّل في الجامع الأموي بدمشق من الصحن إلى الحرم. تعرّف إلى عمارته وتاريخه بالصور واطّلع على مواقيت الصلاة وإرشادات الزيارة.'):
    error?t('Return to the Umayyad Mosque virtual tour.','عد إلى الجولة الافتراضية في الجامع الأموي.'):
    t('Trace the history of the Umayyad Mosque in Damascus through its architecture, archival photographs and historical sources.',
    'تتبّع تاريخ الجامع الأموي بدمشق من خلال عمارته والصور الأرشيفية والمصادر التاريخية.');
  const address=locale=>baseUrl+'/'+(main&&locale==='en'?'':filenames[locale][type]);
  const url=baseUrl && !error ? address(lang) : undefined;
  const share=baseUrl+'/media/'+t('share.jpg','share-ar.jpg');
  return `<!doctype html>
<html lang="${lang}" dir="${ar?'rtl':'ltr'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  ${error?`<base href="${baseUrl?new URL(baseUrl+'/').pathname:'/'}"><meta name="robots" content="noindex">`:''}
  <title>${title}</title>
  <meta name="description" content="${desc}">
  <meta name="theme-color" content="#0b2025">
  ${url?`<link rel="canonical" href="${url}">`:''}
  ${!url?'':['en','ar','x-default'].map(code=>`<link rel="alternate" hreflang="${code}" href="${address(code==='ar'?'ar':'en')}">`).join('\n  ')}
  <link rel="icon" type="image/svg+xml" href="amblem.svg">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${desc}">
  <meta property="og:locale" content="${ui.locale.replace('-','_')}">
  <meta property="og:type" content="website">
  ${url?`<meta property="og:url" content="${url}">
  <meta property="og:image" content="${share}">`:''}
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${desc}">
  ${url?`<meta name="twitter:image" content="${share}">`:''}
  <script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'WebPage',name:title,url,description:desc,inLanguage:lang,about:{'@type':'Mosque',name,alternateName:t('الجامع الأموي','Umayyad Mosque'),geo:{'@type':'GeoCoordinates',latitude:33.5114,longitude:36.3067}}})}</script>
  <link rel="preload" as="font" type="font/woff2" href="fonts/${t('cormorant-garamond-latin-wght-normal.woff2','amiri-arabic-400-normal.woff2?v=2')}" crossorigin>
  <link rel="stylesheet" href="scene.css">
  ${main && !ar ? `<script>try{if(location.pathname.endsWith('/')&&localStorage.getItem('umayyad-language')==='ar')location.replace('ar.html'+location.search+location.hash)}catch{}</script>`:''}
  <script defer src="scene.js"></script>
</head>
<body class="${type}">
  <a class="skip" href="#main">${t('Skip to content','تخطّ إلى المحتوى')}</a>
  ${isFilm?filmPage(index):`<header class="bar">
    <a class="brand" href="${home}#baslangic" aria-label="${t('Umayyad Mosque home','الصفحة الرئيسية للجامع الأموي')}">${mark}<span lang="ar" dir="rtl">الجامع الأموي</span></a>
    <nav class="nav" aria-label="${t('Main menu','القائمة الرئيسية')}">${navigation}</nav>
    <div class="tools">
      ${main?soundButton:''}
      <a href="${home}#vakitler" class="clock" title="${t('Prayer times in Damascus','مواقيت الصلاة في دمشق')}">
        ${icon('sun')}${icon('moon')}
        <span class="prayer-info">
          <span class="prayer-label">${t('Next prayer','الصلاة القادمة')}</span>
          <span class="prayer-name">${t('Prayers','الصلاة')}</span>
          <time dir="ltr">--:--</time>
          <span class="sr">${t('View prayer times in Damascus','عرض مواقيت الصلاة في دمشق')}</span>
        </span>
        ${icon('chevron')}
      </a>
      ${language}
      <button type="button" class="menu-toggle" aria-label="${t('Open menu','افتح القائمة')}" aria-expanded="false" aria-controls="mobile">${icon('menu')}</button>
    </div>
  </header>
  <dialog id="mobile" aria-label="${t('Sections','الأقسام')}" data-lenis-prevent>${close}${mark}<nav aria-label="${t('Mobile menu','قائمة الهاتف')}">${navigation}</nav></dialog>
  <main id="main" tabindex="-1">${main?first:error?missing:archive}</main>
  ${error?'':`<footer>${mark}<span>${t('Umayyad Mosque, Damascus','الجامع الأموي، دمشق')}</span><a href="${main?here.arsiv+'#kaynaklar':home}">${main?t('Sources and credits','المصادر وحقوق الصور'):t('Home','الرئيسية')}</a><a href="#baslangic">${t('Back to top','إلى الأعلى')} ${icon('up')}</a></footer>`}
  ${main?dialogs:''}`}
</body>
</html>`;
}
