const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));

const copyFor = (ar, key, country) => ({
  payment: ar ? `استخدم العملة المحلية في ${country} عند الحاجة، وتحقق من قبول البطاقة والرسوم وسعر الصرف قبل الدفع.` : `Use the local currency in ${country} when needed, and verify card acceptance, fees, and exchange rates before paying.`,
  language: ar ? `تختلف اللغة المتداولة حسب المنطقة في ${country}. احفظ عنوان الإقامة وعبارات أساسية، واستخدم ترجمة الهاتف عند الحاجة.` : `The spoken language varies by area in ${country}. Save your accommodation address and basic phrases, and use phone translation when needed.`,
  culture: ar ? `احترم الأنظمة المحلية والخصوصية وقواعد التصوير في ${country}. اسأل قبل تصوير الأشخاص أو دخول المواقع الخاصة أو الدينية.` : `Respect local rules, privacy, and photography restrictions in ${country}. Ask before photographing people or entering private or religious places.`,
  transport: ar ? `راجع مشغل النقل الرسمي أو تطبيقًا محليًا في ${country} قبل الانطلاق، واتفق على السعر أو تحقق منه قبل الركوب.` : `Check an official transport operator or local app in ${country} before leaving, and agree or verify the fare before riding.`,
  before: ar ? `تحقق من متطلبات الدخول والتأشيرة والتحذيرات الرسمية الخاصة بـ ${country} وفق جنسيتك قبل السفر.` : `Verify entry requirements, visas, and official travel advisories for ${country} based on your nationality before travel.`
})[key];

// Generic placeholders the API returns until a provider supplies country-specific data.
const PLACEHOLDERS = new Set(['Official language: verify before travel','Cash','Card: verify acceptance','Local transit: verify operator','Taxi / ride-hailing: verify availability']);
const isPlaceholderList = list => !list?.length || list.every(item => PLACEHOLDERS.has(item));

const languageNames = (guide, ar) => {
  if (!guide.factsSource || !guide.languages?.length) return null;
  if (!ar || !guide.languageCodes?.length) return guide.languages;
  let display = null;
  try { display = new Intl.DisplayNames(['ar'], {type:'language'}); } catch { return guide.languages; }
  return guide.languageCodes.map((code, index) => {
    try { const name = display.of(code); return name && name.toLowerCase() !== code.toLowerCase() ? name : guide.languages[index] || code; }
    catch { return guide.languages[index] || code; }
  });
};

const formatGuideDate = (value, ar) => { const date = value ? new Date(value) : null; return date && !Number.isNaN(date.getTime()) ? new Intl.DateTimeFormat(ar ? 'ar' : 'en', {dateStyle:'medium'}).format(date) : null; };

const sourceNote = (guide, ar) => {
  const general = ar ? 'بطاقات المال والتنقل والثقافة إرشادات عامة وليست بيانات خاصة بهذه الدولة.' : 'Money, transport and culture cards are general guidance, not country-specific data.';
  if (!guide.factsSource) return `${ar ? 'لم تُستورد بيانات هذه الدولة بعد؛ المعروض إرشادات عامة.' : 'Country data has not been imported yet; general guidance is shown.'}`;
  const updated = formatGuideDate(guide.factsUpdatedAtUtc, ar);
  const facts = ar ? `اللغات الرسمية ورمز الاتصال: ${guide.factsSource}${updated ? `، آخر تحديث ${updated}` : ''}.` : `Official languages and calling code: ${guide.factsSource}${updated ? `, updated ${updated}` : ''}.`;
  return `${facts} ${general}`;
};

const card = (id, icon, title, body, country) => `<article class="guide-section feature-card" data-guide-section="${id}"><div class="guide-card-head"><span class="guide-card-icon">${icon}</span><div><h3>${esc(title)}</h3><small>${esc(country)}</small></div></div><p>${esc(body)}</p></article>`;

export function localGuideHtml({language='ar', destinations=[], guides=[], preferredCurrency='USD'}) {
  const ar = language === 'ar';
  const unique = [...new Map(destinations.filter(item => item?.country || item?.city).map(item => [`${item.countryCode || item.country}|${item.country}`, item])).values()];
  if (!unique.length) return `<section class="local-guide"><div class="feature-card empty-guide"><span>🌍</span><h2>${ar?'لا توجد وجهة لعرض الدليل المحلي':'No destination available for the local guide'}</h2><p>${ar?'أنشئ رحلة واختر دولة ومدينة أولًا؛ سيظهر دليل كل دولة في الرحلة هنا.':'Create a trip and select a country and city first. A guide for every trip country will appear here.'}</p></div></section>`;
  const options = unique.map((item, index) => `<option value="${index}">${esc(item.city || item.country)} · ${esc(item.country)}</option>`).join('');
  const sections = unique.map((item, index) => {
    const country = item.country || item.city;
    const guide = guides.find(value => value.countryCode === item.countryCode) || {};
    const flag = item.countryCode ? String.fromCodePoint(...[...item.countryCode].map(letter => 127397 + letter.charCodeAt(0))) : '🌍';
    const officialLanguages = languageNames(guide, ar);
    const calling = guide.callingCode ? `${ar?'رمز الاتصال الدولي':'Calling code'}: ${guide.callingCode}` : '';
    const languages = officialLanguages ? [`${ar?'اللغات الرسمية':'Official languages'}: ${officialLanguages.join(ar?'، ':', ')}`, calling].filter(Boolean).join(' · ') : copyFor(ar,'language',country);
    const payments = !isPlaceholderList(guide.paymentMethods) || (!ar && guide.paymentMethods?.length) ? `${ar?'العملة المحلية':'Local currency'}: ${guide.currencyCode || preferredCurrency} · ${guide.paymentMethods.join(' · ')}` : `${guide.currencyCode ? `${ar?'العملة المحلية':'Local currency'}: ${guide.currencyCode} · ` : ''}${copyFor(ar,'payment',country)}`;
    const transport = !isPlaceholderList(guide.transportModes) || (!ar && guide.transportModes?.length) ? guide.transportModes.join(' · ') : copyFor(ar,'transport',country);
    const visa = guide.visaNote || copyFor(ar,'before',country);
    return `<section class="local-guide-country" data-guide-country="${index}"><header class="guide-hero"><div><span class="guide-eyebrow">TRIP REFERENCE DATA</span><h2>${flag} ${esc(country)} · ${esc(item.city || country)}</h2><p>${ar?`معلومات عملية مرتبطة بوجهتك في ${esc(country)}.`:`Practical information for your destination in ${esc(country)}.`}</p></div></header><div class="guide-grid">${card(`payments-${index}`,'💳',ar?'المال والدفع':'Money & payments',payments,country)}${card(`language-${index}`,'💬',ar?'اللغة والتواصل':'Language & communication',languages,country)}${card(`culture-${index}`,'🤝',ar?'الثقافة والعادات':'Culture & customs',guide.culture || copyFor(ar,'culture',country),country)}${card(`transport-${index}`,'🚌',ar?'التنقل':'Transport',transport,country)}${card(`before-${index}`,'⚠️',ar?'متطلبات الدخول':'Entry requirements',visa,country)}</div><footer class="guide-sources"><b>${ar?'مصدر البيانات':'Data source'}</b><span>${esc(sourceNote(guide, ar))} ${ar?'تحقق من المصادر الحكومية قبل السفر.':'Verify government sources before travel.'}</span><span>${ar?'العملة المختارة للرحلة:':'Trip currency:'} ${esc(preferredCurrency)}</span></footer></section>`;
  }).join('');
  return `<section class="local-guide"><header class="guide-hero"><div><span class="guide-eyebrow">LOCAL TRAVEL GUIDE</span><h2>${ar?'الدليل المحلي لرحلتك':'Your trip local guide'}</h2><p>${ar?'يعرض كل الدول الموجودة فعليًا في الرحلة الحالية.':'Shows every country actually included in the current trip.'}</p></div><label class="guide-destination-select">${ar?'الوجهات':'Destinations'}<select id="guideDestination">${options}</select></label></header>${sections}</section>`;
}

export function wireLocalGuide({container, guideState, save}) {
  container.querySelector('#guideDestination')?.addEventListener('change', event => {
    container.querySelector(`[data-guide-country="${event.target.value}"]`)?.scrollIntoView({behavior:'smooth', block:'start'});
    guideState.destination = event.target.value;
    save();
  });
}
