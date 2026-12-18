// Shared labels used for both static HTML and live controls.
export function labels(lang) {
  const ar=lang==='ar';
  const t=(en,arabic)=>ar?arabic:en;
  const court=t('Courtyard','الصحن');
  const hall=t('Prayer hall','الحرم');
  const entrance=t('Hall entrance','مدخل الحرم');
  const digits=value=>ar?String(value).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]):String(value);
  const unit=unit=>new Intl.NumberFormat('ar-SY',{style:'unit',unit,unitDisplay:'long'});
  const hours=unit('hour'),minutes=unit('minute');
  const stamp=seconds=>digits('00:'+String(Math.floor(Math.round(seconds*30)/30)).padStart(2,'0'));
  return {
    digits,stamp,
    ar,t,locale:ar?'ar-SY':'en-GB',
    sound:t('Sound on','تشغيل الصوت'), mute:t('Sound off','كتم الصوت'),
    show:t('Show annotations','إظهار الشروح'), hide:t('Hide annotations','إخفاء الشروح'),
    play:t('Play','تشغيل'), pause:t('Pause','إيقاف مؤقت'),
    fullscreen:t('Full screen','ملء الشاشة'), exit:t('Exit full screen','الخروج من ملء الشاشة'),
    prayers:t(['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'],['الفجر','الشروق','الظهر','العصر','المغرب','العشاء']),
    remaining:(name,h,m)=>ar
      ? 'أذان '+name+' بعد '+[h && hours.format(h),m%60 && minutes.format(m%60)].filter(Boolean).join(' و')
      : name+' in '+(h?h+' h ':'')+m+' min',
    // One entry for each track in tour-data.mjs, in playback order.
    guide:[
      [
        [t('First lines','مخطّط الجامع'), t('The circle marks the fountain at the centre of the courtyard.','تشير الدائرة إلى موضع بحرة الوضوء في قلب الصحن.'), court],
        [t('Marble paving','رخام الصحن'), t('Watch the marble close around the fountain.','تقترب صفوف الرخام من البحرة وتلتفّ حولها.'), court],
        [t('The arcades','الأروقة'), t('Arches shade three sides of the courtyard.','تحيط بالصحن أروقة تظلّل المارّة من ثلاث جهات.'), t('Arcades','الأروقة')],
        [t('Three arches','مدخل الحرم'), t('The middle of these three doors leads to the central aisle.','يُفضي الباب الأوسط من هذه الأبواب الثلاثة إلى المجاز الرئيسي في الحرم.'), entrance],
        [t('Dome of the Eagle','قبة النسر'), t('Four piers support the dome in front of the mihrab.','تستند قبّة النسر إلى أربع دعامات أمام المحراب.'), hall],
        [t('Three minarets','المآذن الثلاث'), t('The Minaret of Jesus rises at the southeast corner.','ترتفع مئذنة عيسى في الزاوية الجنوبية الشرقية.'), t('Minaret of Jesus','مئذنة عيسى')],
      ],[
        [t('Courtyard gate','باب الصحن'), t('Beyond the fountain, the middle door is straight ahead.','أمامنا بحرة الوضوء، وعلى امتداد النظر باب الحرم الأوسط.'), t('North gate','الباب الشمالي')],
        [t('The fountain','بحرة الوضوء'), t('Worshippers wash before prayer under this octagonal roof.','يتوضأ المصلّون قبل الصلاة تحت هذا السقف المثمّن.'), court],
        [t('Gold mosaics','الفسيفساء الذهبية'), t('Look up. Tiny pieces of glass form trees and buildings above the arches.','ارفع نظرك فوق العقود. ترسم قطع الزجاج الصغيرة أشجاراً ومباني.'), t('Hall façade','واجهة الحرم')],
        [t('Entering the hall','دخول الحرم'), t('Beyond the wooden doors, the central aisle leads to the mihrab.','نعبر الباب الخشبي ونسلك المجاز الأوسط نحو المحراب.'), entrance],
        [t('The qibla wall','جدار القبلة'), t('The mihrab and minbar come into view ahead.','يظهر المحراب والمنبر في الجدار المقابل.'), hall],
        [t('Mihrab and minbar','المحراب والمنبر'), t('The niche faces Mecca. The imam preaches from the pulpit to its right.','يحدّد المحراب اتجاه القبلة، ويقف الخطيب على المنبر إلى يمينه.'), t('Mihrab','المحراب')],
        [t('Piers of the dome','دعامات القبة'), t('We’re beneath the dome now. This is one of its four piers.','نحن الآن تحت قبّة النسر. هذه إحدى دعاماتها الأربع.'), hall],
        [t('Shrine of Yahya','مقام النبي يحيى'), t('Look between the columns of the prayer hall for the green dome above the shrine.','بين أعمدة الحرم نرى القبّة الخضراء التي تعلو مقام النبي يحيى عليه السلام.'), t('Shrine of Yahya','مقام النبي يحيى')],
      ]
    ]
  };
}
