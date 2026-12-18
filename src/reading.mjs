export function reading(t) {
  const notes=t([
    [
      'The circle at the centre of the drawing locates the ablution fountain. The galleries follow the edges of the open courtyard.',
      'Watch the rows of marble stop at the circular outline. The space left in the paving will hold the fountain.',
      'Three shaded passages border the courtyard. Look between the columns to see how the arcade stays open to the square.',
      'Follow the line from the fountain to the middle arch. This entrance leads into the central aisle of the prayer hall.',
      'The dome stands on four massive piers. From the courtyard, you can follow the roof of the central aisle up to its drum.',
      'The arrow follows the Minaret of Jesus in the southeast. The Minaret of the Bride is on the north side and Qaytbay’s minaret is in the southwest.'
    ],[
      'The north gate frames the fountain and the main entrance to the prayer hall in a single view.',
      'The path takes you past the fountain. Its eight-sided roof shelters worshippers as they wash before prayer.',
      'Look above the arches for trees and buildings. The angled pieces of glass catch the light as you approach.',
      'The wooden doors open onto the central aisle. It crosses the three long aisles parallel to the qibla wall.',
      'The row of columns guides the eye to the wall facing Mecca. The main mihrab is set into this wall.',
      'The imam leads prayer in front of the niche. For the Friday sermon, he climbs the steps of the minbar beside it.',
      'Compare this broad pier with the slender columns around it. Four such piers carry the dome above the central aisle.',
      'Between the columns, a green dome and a lattice enclosure mark the shrine of the Prophet Yahya, known to Christians as John the Baptist.'
    ]
  ],[
    [
      'تحدّد الدائرة في قلب المخطّط موضع بحرة الوضوء، وعلى أطراف الصحن تتّضح خطوط الأروقة التي تحيط به.',
      'تتوقّف صفوف الرخام عند محيط الدائرة في وسط الصحن، فتترك مكاناً للبحرة التي يتوضّأ عندها المصلّون.',
      'تحيط بالصحن أروقة من ثلاث جهات. توفّر هذه الممرّات الظلّ، وتبقى مفتوحة على الصحن من بين الأعمدة.',
      'إذا تتبّعت الخطّ الممتدّ من البحرة إلى العقد الأوسط، وجدت نفسك عند مدخل المجاز الذي يخترق الحرم نحو المحراب.',
      'ترتكز قبّة النسر على أربع دعامات ضخمة. ومن الصحن يمكن تتبّع سقف المجاز الأوسط حتى قاعدة القبّة.',
      'يشير السهم إلى مئذنة عيسى في الزاوية الجنوبية الشرقية. أمّا مئذنة العروس ففي الشمال، ومئذنة قايتباي في الجنوب الغربي.'
    ],[
      'من الباب الشمالي تجتمع في مشهد واحد بحرة الوضوء وواجهة الحرم ومدخله الرئيسي.',
      'نمرّ بجانب البحرة التي يقصدها المصلّون للوضوء قبل الصلاة. ويظلّلهم سقف مثمّن الأضلاع.',
      'تأمّل صور الأشجار والمباني فوق العقود. مع اقترابك من الواجهة ينعكس الضوء على قطع الزجاج بزوايا مختلفة.',
      'تفتح الأبواب الخشبية على المجاز الأوسط الذي يقطع الأروقة الثلاثة الموازية لجدار القبلة.',
      'تقودنا صفوف الأعمدة إلى الجدار المواجه لمكة المكرّمة، وفي وسطه المحراب الرئيسي للجامع.',
      'يقف الإمام أمام المحراب ليؤمّ المصلّين، ويصعد درجات المنبر المجاور له لإلقاء خطبة الجمعة.',
      'قارن بين عرض هذه الدعامة ونحافة الأعمدة من حولها. تحمل أربع دعامات كهذه قبّة النسر فوق المجاز الأوسط.',
      'بين الأعمدة نرى قبّة خضراء وشبّاكاً يحيط بمقام النبي يحيى عليه السلام، المعروف في التراث المسيحي بيوحنا المعمدان.'
    ]
  ]);
  return {
    notes,
    tour: t('The first film traces the mosque from its ground plan to its domes. The second takes you across the courtyard to the mihrab and the shrine of Yahya.',
      'يبين الفيلم الأول كيف يرتفع بناء الجامع من المخطط حتى القباب. ويأخذك الثاني عبر الصحن إلى المحراب ومقام النبي يحيى.'),
    history:[
      t('Here in the heart of Damascus, Caliph al-Walid I commissioned the Umayyad Mosque in the early eighth century.',
        'هنا في قلب دمشق، أمر الخليفة الوليد بن عبد الملك ببناء الجامع الأموي في مطلع القرن الثامن الميلادي.'),
      t('We enter through the north gate and cross the marble courtyard. Beyond the fountain, the doors of the prayer hall open onto the central aisle.',
        'ندخل من الباب الشمالي ونعبر الصحن الرخامي. بعد بحرة الوضوء، تنفتح أمامنا أبواب الحرم على المجاز الأوسط.')
    ],
    note:t('These times are calculated for Damascus using the Muslim World League method. The mosque’s calls to prayer and congregational prayers may follow a different schedule. Sunrise marks the end of the time for Fajr.',
      'تُحسب المواقيت لمدينة دمشق وفق طريقة رابطة العالم الإسلامي. وقد تختلف عنها مواعيد الأذان والإقامة في الجامع. ويشير الشروق إلى نهاية وقت صلاة الفجر.'),
    customs:[
      [t('The collective call to prayer','الأذان الجماعي في دمشق'),
       t('The lead muezzin begins with the first takbir. The other muezzins then join in the same melody. Once a way to carry the call across the city, this shared recitation is one of the best-known traditions of the Umayyad Mosque.',
         'يبدأ رئيس المؤذّنين بالتكبيرة الأولى، ثم يشاركه سائر المؤذّنين على النغمة نفسها. كان هذا الأداء الجماعي وسيلة لإيصال الصوت إلى أحياء المدينة البعيدة، وأصبح من أشهر تقاليد الجامع الأموي.')],
      [t('The water clock at Bab Jayrun','الساعة المائية عند باب جيرون'),
       t('In the twelfth century, a large water clock stood near the eastern gate. The flow of water drove a mechanism that announced the hours to the people of Damascus. The gate is also known as Bab al-Sa’at, the Gate of the Hours.',
         'في القرن الثاني عشر الميلادي قامت قرب الباب الشرقي ساعة مائية كبيرة. حرّك جريان الماء آليتها لتُعلن لأهل دمشق مرور الساعات. ومن أسماء هذا الباب أيضاً باب الساعات.')]
    ],
    directions:t('The mosque lies near the eastern end of Souq al-Hamidiyah. From the market, take Bab al-Barid, the western gate, into the courtyard.',
      'يقع الجامع قرب الطرف الشرقي لسوق الحميدية. ومن جهة السوق يفضي باب البريد، وهو الباب الغربي، إلى صحن الجامع.'),
    visit:[
      [t('When to visit','متى أزور الجامع؟'),
       t('Visit the courtyard and prayer hall between prayers. The mosque is especially busy around midday on Fridays. Opening hours and access through individual gates can change, so check with staff on arrival.',
         'يُفضّل أن تزور الصحن والحرم بين الصلوات. ويزدحم الجامع ظهر الجمعة. قد تتغيّر أوقات الزيارة والأبواب المفتوحة، لذا استفسر من المشرفين عند وصولك.')],
      [t('Dress and prayer etiquette','اللباس وآداب الزيارة'),
       t('Choose clothing that covers your shoulders and legs. Women may wish to bring a headscarf. Remove your shoes where staff indicate and avoid walking in front of anyone praying.',
         'اختر ملابس تستر الكتفين والساقين، ويُستحسن أن تُحضر الزائرات غطاءً للرأس. اخلع حذاءك في المكان الذي يحدّده المشرفون، وتجنّب المرور أمام المصلّين.')],
      [t('Taking photographs','التصوير'),
       t('Ask where photography is allowed. Avoid flash and ask permission before photographing people, especially anyone at prayer.',
         'اسأل عن المواضع التي يُسمح فيها بالتصوير. تجنّب استخدام الفلاش واستأذن قبل تصوير الأشخاص، ولا سيما المصلّين.')]
    ],
    credits:t('This independent guide uses AI-generated covers. Both films are artistic reconstructions. The model illustrates the architecture without following the historical sequence of construction. The courtyard soundscape was created for the tour.',
      'استُخدم الذكاء الاصطناعي لإنتاج صور الغلاف في هذا الدليل المستقل. والفيلمان تصوّران فنيّان للجامع. يوضّح المجسّم عناصر البناء من دون التقيّد بالتسلسل التاريخي للإنشاء. وصُمّمت أصوات الصحن خصيصاً للجولة.'),
    photos:t('The original photographs from Wikimedia Commons were resized for the screen and converted to WebP. Each image retains its own licence.',
      'عُدّلت أبعاد الصور الأصلية من ويكيميديا كومنز لتناسب الشاشات، وحُوّلت إلى صيغة WebP. وتحتفظ كل صورة بترخيصها الخاص.')
  };
}
