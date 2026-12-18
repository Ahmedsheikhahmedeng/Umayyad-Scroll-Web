// Use the local photo filename as the key so rearranging the gallery
// cannot change a photographer's attribution.
export function credits(ui,spaces,copy,icon){
  const {t}=ui;
  const photos={
    damascus: ['Umayyad_Mosque,_Damascus.jpg',"Bernard Gagnon",'by-sa/3.0'],
    facade: ['Syria,_Damascus,_The_Umayyad_Mosque.jpg',"Vyacheslav Argenberg",'by/4.0'],
    arcade: ['Courtyard3(js).jpg',"Jerzy Strzelecki",'by-sa/3.0'],
    treasury: ['Umayyad_Mosque-Dome_of_the_Treasury211099.jpg',"Roberta F.",'by-sa/3.0'],
    mosaic: ['Damascus_Barada_Panel_of_Umayyad_Mosque_8131.jpg',"Dosseman",'by-sa/4.0'],
    interior: ['Damascus_Umayyad_Mosque_interior_1502.jpg',"Dosseman",'by-sa/4.0'],
    mihrab: ['Damascus-58.jpg',t('Unknown photographer','المصوّر غير معروف'),''],
    yahya: ['The_shrine_of_John_the_Baptist,_Damascus,_April_2008.jpg',"Lars Mongs, Arxfoto",'by/4.0'],
    bride: ['Minaret_of_the_Bride,_Umayyad_Mosque_01.jpg',"Bernard Gagnon",'by-sa/3.0'],
    isa: ['Minaret_of_Jesus,_Omayyad_Mosque.jpg',"Bernard Gagnon",'by-sa/3.0'],
    qaytbay: ['Minaret_of_Qayt_Bey,_Umayyad_Mosque.jpg',"Bernard Gagnon",'by-sa/3.0'],
  };
  const groups=[
    [t('History and architecture','التاريخ والعمارة'),[
      [t('Umayyad Mosque','الجامع الأموي'),t('TDV Encyclopaedia of Islam','الموسوعة الإسلامية لوقف الديانة التركي'),'https://islamansiklopedisi.org.tr/emeviyye-camii'],
      [t('The great mosques of Damascus and Aleppo','الجامعان الأمويان في دمشق وحلب'),t('Syrian Heritage Archive','أرشيف التراث السوري'),'https://syrian-heritage.org/tall-columns-and-massive-pillars-the-great-umayyad-mosques-of-damascus-and-aleppo/'],
      [t('Ancient City of Damascus','مدينة دمشق القديمة'),t('UNESCO','اليونسكو'),'https://whc.unesco.org/en/list/20/']
    ]],
    [t('Time and prayer','المواقيت والأذان'),[
      [t('Clockmakers of Damascus','صنّاع الساعات في دمشق'),t('University of Victoria','جامعة فيكتوريا'),'https://craftsofsyria.uvic.ca/damascus-clock-makers-and-repairers/'],
      [t('Calculating prayer times in Syria','حساب مواقيت الصلاة في سوريا'),t('SANA','سانا'),'https://sana.sy/en/uncategorized/348461/'],
      [t('The collective call to prayer in Damascus','الأذان الجماعي في دمشق'),t('Al-Thawra','صحيفة الثورة'),'https://thawra.sy/report/تقويم-المدينة-وذاكرتها-السمعية/']
    ]]
  ];
  const pictures=[[t('Old Damascus','دمشق القديمة'),'damascus'],...spaces];
  const photoTitle=t('Photography credits','حقوق الصور');
  return `<section class="credits section" id="kaynaklar">
    <header>
      <h2>${t('Sources','المصادر')}</h2>
      <a href="#photography" class="text-link">${photoTitle} ${icon('down')}</a>
    </header>
    <div class="reference-groups">
      ${groups.map(([heading,links])=>`<div>
        <h3>${heading}</h3>
        <ul>${links.map(([title,source,url])=>`<li>
          <a href="${url}"><span>${title}<small>${source}</small></span>${icon('external')}</a>
        </li>`).join('')}</ul>
      </div>`).join('')}
    </div>
    <div id="photography">
      <h3>${photoTitle}</h3>
      <p>${copy.photos}</p>
      <ul class="photo-credits">${pictures.map(([title,file])=>{
        const [url,author,lic]=photos[file];
        return `<li>
          <a href="https://commons.wikimedia.org/wiki/File:${url}">
            <img src="media/photos/${file}.webp" loading="lazy" alt="" width="80" height="60">
            <span>${title}<small><bdi>${author}</bdi></small></span>
          </a>
          ${lic?`<a class="licence" dir="ltr" href="https://creativecommons.org/licenses/${lic}/">CC ${lic.replace('/',' ').toUpperCase()}${icon('external')}</a>`:`<span class="licence">${t('Public domain','الملكية العامة')}</span>`}
        </li>`;
      }).join('')}</ul>
    </div>
    <aside class="production-note"><h3>${t('About this guide','عن هذا الدليل')}</h3><p>${copy.credits}</p></aside>
  </section>`;
}
