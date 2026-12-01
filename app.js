// Front end prototype data is kept in the browser. Replace this store with API calls later.
const STORAGE_KEY = 'travel-companion.prototype.v1';
const seedStops = [
  { time: '09:00', name: 'معبد سينسوجي', detail: 'أساكوسا · معلم ثقافي', length: 'ساعة ونصف', icon: '⛩️' },
  { time: '11:30', name: 'شارع ناكاميسي', detail: 'أساكوسا · تسوق ومأكولات', length: 'ساعة', icon: '🍡' },
  { time: '13:00', name: 'غداء في أساكوسا', detail: 'مطعم محلي · ياباني', length: 'ساعة', icon: '🍜' },
  { time: '15:00', name: 'حديقة أوينو', detail: 'تايتو · طبيعة واسترخاء', length: 'ساعتان', icon: '🌿' }
];
const currencies = [
  ['USD', 'US Dollar · $'], ['AED', 'UAE Dirham · د.إ'], ['SAR', 'Saudi Riyal · ر.س'],
  ['EUR', 'Euro · €'], ['GBP', 'British Pound · £'], ['JPY', 'Japanese Yen · ¥'], ['TRY', 'Turkish Lira · ₺']
];
const translations = {
  ar: { greeting: 'صباح الخير، يامن', heading: 'خطّط لرحلتك القادمة ✨', subheading: 'كل تفاصيل رحلتك، مرتّبة في مكان واحد.', newTrip: '＋ رحلة جديدة', itinerary: 'برنامج الرحلة', addStop: '＋　أضف محطة للبرنامج', budget: 'ميزانية الرحلة', edit: 'تعديل الميزانية ←', tip: 'اقتراح لرحلتك', saved: 'أماكن محفوظة', weather: 'طقس معتدل', left: 'متبقي', places: 'محطات اليوم', addDetail: 'أضفتها للتو · قابلة للتعديل', tripPrompt: 'إلى أين ستكون رحلتك؟', daysPrompt: 'كم يومًا؟', budgetPrompt: 'ما ميزانية الرحلة؟', currencyPrompt: 'اختر رمز العملة: USD, AED, SAR, EUR, GBP, JPY, TRY', currencyLabel: 'العملة المفضلة', stopPrompt: 'ما المكان الذي تريد إضافته؟', empty: 'لا توجد محطات لهذا اليوم بعد.', created: 'تم إنشاء الرحلة وحفظها على هذا الجهاز.', lang: 'EN' },
  en: { greeting: 'Good morning, Yamen', heading: 'Plan your next trip ✨', subheading: 'All your trip details, organized in one place.', newTrip: '＋ New trip', itinerary: 'Your itinerary', addStop: '＋　Add a stop', budget: 'Trip budget', edit: 'Edit budget ←', tip: 'A tip for your trip', saved: 'Saved places', weather: 'Mild weather', left: 'Remaining', places: 'Stops today', addDetail: 'Just added · editable', tripPrompt: 'Where are you going?', daysPrompt: 'How many days?', budgetPrompt: 'What is your trip budget?', currencyPrompt: 'Choose a currency code: USD, AED, SAR, EUR, GBP, JPY, TRY', currencyLabel: 'Preferred currency', stopPrompt: 'What place would you like to add?', empty: 'No stops planned for this day yet.', created: 'Trip created and saved on this device.', lang: 'عربي' }
};
let state;
try { state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || null; } catch { state = null; }
if (!state || !Array.isArray(state.trips) || !state.trips.length) {
  state = { language: 'ar', activeTrip: 0, saved: ['معبد سينسوجي', 'حديقة أوينو'], checklist: ['جواز السفر', 'تأكيد السكن'], notes: '', chat: [], trips: [{ name: 'رحلة طوكيو', country: 'اليابان', currency: 'USD', days: 7, budget: 2000, spent: 1280, stops: { 0: seedStops } }] };
}
state.saved ||= []; state.checklist ||= []; state.checkedItems ||= []; state.chat ||= []; state.notes ||= '';
state.trips.forEach(item => item.currency ||= 'USD');
let selectedDay = 0;
const $ = (selector) => document.querySelector(selector);
const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
const trip = () => state.trips[state.activeTrip];
const t = (key) => translations[state.language][key];
const formatMoney = (amount, currency = trip().currency) => new Intl.NumberFormat(state.language === 'ar' ? 'ar' : 'en', { style: 'currency', currency, maximumFractionDigits: currency === 'JPY' ? 0 : 2 }).format(amount);
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
let toastTimer;
function showToast(message) { const toast = $('#toast'); if (!toast) return; toast.textContent = message; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2800); }

function renderStops() {
  const items = trip().stops[selectedDay] || [];
  $('#route').innerHTML = items.length ? items.map((item) => `<div class="stop"><span class="time">${escapeHtml(item.time)}</span><div class="place"><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.detail || '')}</small><span class="tag">${escapeHtml(item.length || t('addDetail'))}</span></div><span class="place-icon">${escapeHtml(item.icon || '📍')}</span></div>`).join('') : `<p style="color:var(--muted);font-size:13px;padding:10px 0">${t('empty')}</p>`;
  const count = items.length;
  const mapCaption = $('.mapcaption');
  if (mapCaption) mapCaption.textContent = `📍 ${count} ${t('places')}`;
}
function renderDays() {
  const row = $('.days');
  row.innerHTML = Array.from({ length: Math.min(trip().days, 14) }, (_, i) => `<button class="day ${i === selectedDay ? 'active' : ''}" data-day="${i}"><b>${state.language === 'ar' ? `اليوم ${i + 1}` : `Day ${i + 1}`}</b><small>${12 + i} ${state.language === 'ar' ? 'مايو' : 'May'}</small></button>`).join('');
  row.querySelectorAll('.day').forEach(button => button.addEventListener('click', () => { selectedDay = Number(button.dataset.day); renderDays(); renderStops(); }));
}
function renderBudget() {
  const current = trip();
  const percentage = current.budget ? Math.min(100, Math.round(current.spent / current.budget * 100)) : 0;
  $('.ring').style.background = `conic-gradient(#2F7D70 0 ${percentage}%,#E9EFEB ${percentage}%)`;
  $('.ring').dataset.progress = `${percentage}%`;
  $('.ring').setAttribute('aria-label', `${percentage}%`);
  $('.amount').innerHTML = `${formatMoney(current.spent)} <small>${state.language === 'ar' ? 'من' : 'of'} ${formatMoney(current.budget)}</small>`;
  $('.progress i').style.width = `${percentage}%`;
  $('.budgetrow small').textContent = `${t('left')} ${formatMoney(Math.max(0, current.budget - current.spent))}`;
}
function translate() {
  const en = state.language === 'en';
  document.documentElement.lang = state.language;
  document.documentElement.dir = en ? 'ltr' : 'rtl';
  $('#langBtn').textContent = t('lang');
  $('.user span').textContent = t('greeting');
  $('.headingrow h1').textContent = t('heading');
  $('.headingrow p').textContent = t('subheading');
  $('#newTrip').textContent = t('newTrip');
  $('.it-head h3').textContent = t('itinerary');
  $('#addStop').textContent = t('addStop');
  $('.budget .cardtitle h3').textContent = t('budget');
  $('#editBudget').textContent = t('edit');
  $('.tip .cardtitle h3').textContent = t('tip');
  $('.stats .pill:nth-child(1)').textContent = `📍　${Object.values(trip().stops).flat().length} ${t('saved')}`;
  $('.stats .pill:nth-child(2)').textContent = `☀️　${t('weather')}`;
  $('.crumb').innerHTML = en ? 'Workspace　/　My trips　/　<b>Japan trip</b>' : 'مساحة العمل　/　رحلاتي　/　<b>رحلة اليابان</b>';
  $('#tripTitle').textContent = trip().name;
  $('#tripMeta').textContent = `${trip().country} · ${trip().days} ${en ? 'days' : 'أيام'} · ${en ? '2 travelers' : 'شخصان'}`;
  renderDays(); renderStops(); renderBudget();
  if (activeView !== 'home') showView(activeView);
}
function renderTrip() {
  $('#tripTitle').textContent = trip().name;
  $('#tripMeta').textContent = `${trip().country} · ${trip().days} ${state.language === 'ar' ? 'أيام' : 'days'} · ${state.language === 'ar' ? 'شخصان' : '2 travelers'}`;
  renderDays(); renderStops(); renderBudget();
}

let activeView = 'home';
function showView(view) {
  activeView = view;
  const home = view === 'home';
  document.querySelector('.layout').hidden = !home;
  document.querySelector('.bottom').hidden = !home;
  $('#featureView').hidden = home;
  document.querySelectorAll('[data-view]').forEach(button => button.classList.toggle('active', button.dataset.view === view));
  if (home) return;
  const copy = state.language === 'ar';
  const titles = { trips: copy ? 'رحلاتي' : 'My trips', create: copy ? 'أنشئ رحلتك' : 'Create a trip', explore: copy ? 'اكتشف وجهتك' : 'Explore destinations', saved: copy ? 'أماكنك المحفوظة' : 'Saved places', budget: t('budget'), organizer: copy ? 'منظّم الرحلة' : 'Trip organizer', assistant: copy ? 'مساعد الرحلة' : 'Trip assistant' };
  const descriptions = { trips: copy ? 'ابدأ رحلة جديدة أو افتح رحلة محفوظة.' : 'Start a new trip or open a saved trip.', create: copy ? 'أخبرنا عن رحلتك لنحضّر لك نقطة بداية.' : 'Tell us about the trip and we will prepare a starting point.', explore: copy ? 'أفكار أولية تساعدك تبدأ تخطيطك.' : 'A few ideas to start planning.', saved: copy ? 'أماكن جمعتها لرحلتك.' : 'Places you have saved for this trip.', budget: copy ? 'نظرة على المبلغ المخطط والمصروف.' : 'A quick view of planned and spent costs.', organizer: copy ? 'قائمة تجهيزات وملاحظاتك.' : 'Your packing checklist and notes.', assistant: copy ? 'اسأل عن تنظيم اليوم أو اقتراح محطات.' : 'Ask for itinerary ideas and suggestions.' };
  const head = `<div class="feature-head"><div><h2>${titles[view]}</h2><p>${descriptions[view]}</p></div></div>`;
  let body = '';
  if (view === 'trips') {
    body = `<div class="feature-grid trip-grid">${state.trips.map((item,index)=>`<article class="feature-card trip-card"><div class="trip-card-top"><span class="trip-flag">✈</span><span>${index === state.activeTrip ? (copy?'الرحلة الحالية':'Current trip') : (copy?'رحلة محفوظة':'Saved trip')}</span></div><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.country || (copy?'الوجهة لم تُحدد':'Destination not set'))} · ${item.days} ${copy?'أيام':'days'}</p><small>${formatMoney(item.budget,item.currency)} · ${item.currency}</small><button class="feature-action" data-open-trip="${index}">${copy?'افتح الرحلة':'Open trip'}</button></article>`).join('')}<article class="feature-card create-card"><span class="create-plus">＋</span><h3>${copy?'خطّط لرحلة جديدة':'Plan a new trip'}</h3><p>${copy?'ابدأ بالوجهة والتواريخ والميزانية.':'Start with the destination, dates, and budget.'}</p><button class="primary" data-create-view>${copy?'إنشاء رحلة':'Create trip'}</button></article></div>`;
  } else if (view === 'create') {
    const options = currencies.map(([code,label])=>`<option value="${code}">${label}</option>`).join('');
    body = `<form id="createTripForm" class="create-form" novalidate><section class="feature-card"><div class="step-label">01</div><h3>${copy?'إلى أين تريد الذهاب؟':'Where do you want to go?'}</h3><label>${copy?'اسم الرحلة':'Trip name'}<input id="newTripName" required placeholder="${copy?'مثال: صيف إيطاليا':'Example: Italy summer'}"></label><label>${copy?'الوجهة':'Destination'}<input id="newTripCountry" required placeholder="${copy?'مثال: روما، إيطاليا':'Example: Rome, Italy'}"></label></section><section class="feature-card"><div class="step-label">02</div><h3>${copy?'تفاصيل الرحلة':'Trip details'}</h3><div class="form-split"><label>${copy?'عدد الأيام':'Number of days'}<input id="newTripDays" type="number" min="1" max="30" value="5" required></label><label>${copy?'العملة':'Currency'}<select id="newTripCurrency">${options}</select></label></div></section><section class="feature-card"><div class="step-label">03</div><h3>${copy?'الميزانية المتوقعة':'Expected budget'}</h3><label>${copy?'المبلغ':'Amount'}<input id="newTripBudget" type="number" min="0" placeholder="1500" required></label><p class="form-help">${copy?'يمكنك تعديل الميزانية وإضافة المصروفات لاحقًا.':'You can edit the budget and add expenses later.'}</p></section><div class="form-actions"><button type="button" class="feature-action" data-cancel-create>${copy?'إلغاء':'Cancel'}</button><button class="primary" type="submit">${copy?'أنشئ خطتي':'Create my plan'} →</button></div><p id="createError" class="form-error" role="alert"></p></form>`;
  } else if (view === 'explore') {
    const places = [['🌸','حديقة شينجوكو غيوين',copy?'حديقة هادئة في قلب طوكيو':'A peaceful garden in central Tokyo'],['🏙️','تقاطع شيبويا',copy?'من أشهر معالم المدينة':'One of the city’s best-known landmarks'],['🛍️','شارع ناكاميسي',copy?'متاجر ومأكولات محلية':'Shops and local street food']];
    body = `<div class="feature-grid">${places.map(([icon,name,desc])=>`<article class="feature-card"><span>${icon}</span><h3>${name}</h3><p>${desc}</p><button class="feature-action" data-save-place="${escapeHtml(name)}">${copy?'♡　احفظ المكان':'♡　Save place'}</button></article>`).join('')}</div>`;
  } else if (view === 'saved') {
    body = `<div class="feature-card">${state.saved.length ? state.saved.map((name,i)=>`<div class="feature-row"><span>📍　${escapeHtml(name)}</span><button class="feature-action" aria-label="${copy?'إزالة ':'Remove '}${escapeHtml(name)}" data-remove-saved="${i}">${copy?'إزالة':'Remove'}</button></div>`).join('') : `<p>${copy?'لا توجد أماكن محفوظة بعد. استكشف الوجهة وأضف ما يعجبك.':'No saved places yet. Explore and save a few.'}</p>`}</div>`;
  } else if (view === 'budget') {
    const spent = trip().spent, total = trip().budget;
    const options = currencies.map(([code, label]) => `<option value="${code}" ${trip().currency === code ? 'selected' : ''}>${label}</option>`).join('');
    body = `<div class="feature-card" style="margin-bottom:14px"><div class="feature-row"><label for="currencySelect">${t('currencyLabel')}</label><select id="currencySelect" class="currency-select">${options}</select></div></div><div class="feature-grid"><article class="feature-card"><small>${copy?'الميزانية المحددة':'Planned budget'}</small><h3>${formatMoney(total)}</h3></article><article class="feature-card"><small>${copy?'المصروف':'Spent'}</small><h3>${formatMoney(spent)}</h3></article><article class="feature-card"><small>${copy?'المتبقي':'Remaining'}</small><h3>${formatMoney(Math.max(0,total-spent))}</h3></article></div><div class="feature-card" style="margin-top:14px"><h3>${copy?'أضف مصروفًا':'Add an expense'}</h3><div class="feature-form"><input id="expenseName" aria-label="${copy?'وصف المصروف':'Expense description'}" placeholder="${copy?'الوصف':'Description'}"><input id="expenseAmount" aria-label="${copy?'مبلغ المصروف':'Expense amount'}" type="number" min="0" placeholder="${copy?'المبلغ':'Amount'}"><button id="addExpense" aria-label="${copy?'إضافة مصروف':'Add expense'}">＋</button></div></div>`;
  } else if (view === 'organizer') {
    body = `<div class="feature-grid"><article class="feature-card"><h3>${copy?'قائمة التجهيز':'Packing checklist'}</h3><div>${state.checklist.map((item,i)=>`<div class="feature-row"><label><input type="checkbox" data-check="${i}" ${state.checkedItems[i]?'checked':''}>　${escapeHtml(item)}</label><button class="feature-action" aria-label="${copy?'حذف ':'Remove '}${escapeHtml(item)}" data-remove-check="${i}">${copy?'حذف':'Remove'}</button></div>`).join('')}</div><div class="feature-form"><input id="checkItem" aria-label="${copy?'عنصر جديد':'New item'}" placeholder="${copy?'أضف عنصرًا':'Add an item'}"><button id="addCheck" aria-label="${copy?'إضافة عنصر':'Add item'}">＋</button></div></article><article class="feature-card"><h3>${copy?'ملاحظات الرحلة':'Trip notes'}</h3><textarea id="tripNotes" aria-label="${copy?'ملاحظات الرحلة':'Trip notes'}" rows="7" style="width:100%;border:1px solid var(--line);border-radius:10px;padding:10px">${escapeHtml(state.notes)}</textarea><small>${copy?'تُحفظ تلقائيًا على هذا الجهاز':'Saved automatically on this device'}</small></article></div>`;
  } else {
    body = `<div class="feature-card"><div class="chat-log" id="chatLog" aria-live="polite">${state.chat.map(message=>`<div class="chat-bubble ${message.role==='user'?'user':''}">${escapeHtml(message.text)}</div>`).join('') || `<div class="chat-bubble">${copy?'أقدر أساعدك بأفكار للبرنامج وترتيب المحطات. الاقتراحات هنا تجريبية ولا تعتمد على بيانات مباشرة.':'I can help brainstorm an itinerary. Suggestions here are examples and do not use live travel data.'}</div>`}</div><form class="feature-form" id="chatForm"><input id="chatInput" aria-label="${copy?'سؤال لمساعد الرحلة':'Question for trip assistant'}" placeholder="${copy?'اكتب سؤالك عن الرحلة…':'Ask about your trip…'}"><button>${copy?'إرسال':'Send'}</button></form></div>`;
  }
  $('#featureView').innerHTML = head + body;
  wireFeatureActions();
}
function wireFeatureActions() {
  document.querySelectorAll('[data-open-trip]').forEach(button => button.addEventListener('click', () => { state.activeTrip = Number(button.dataset.openTrip); selectedDay = 0; save(); translate(); showView('home'); }));
  document.querySelectorAll('[data-create-view]').forEach(button => button.addEventListener('click', () => showView('create')));
  document.querySelectorAll('[data-cancel-create]').forEach(button => button.addEventListener('click', () => showView('trips')));
  $('#createTripForm')?.addEventListener('submit', event => {
    event.preventDefault();
    const name = $('#newTripName').value.trim(), country = $('#newTripCountry').value.trim();
    const days = Number($('#newTripDays').value), budget = Number($('#newTripBudget').value), currency = $('#newTripCurrency').value;
    const error = $('#createError');
    if (!name || !country || !Number.isFinite(days) || days < 1 || !Number.isFinite(budget) || budget < 0) { error.textContent = state.language === 'ar' ? 'أكمل اسم الرحلة والوجهة والأيام والميزانية بشكل صحيح.' : 'Enter a trip name, destination, days, and a valid budget.'; return; }
    state.trips.push({ name, country, currency, days: Math.min(30, days), budget, spent: 0, stops: {} });
    state.activeTrip = state.trips.length - 1; selectedDay = 0; save(); translate(); showView('home'); showToast(state.language === 'ar' ? 'تم إنشاء رحلتك. أضف أماكنك أو استكشف اقتراحاتنا.' : 'Trip created. Add your places or explore suggestions.');
  });
  document.querySelectorAll('[data-save-place]').forEach(button => button.addEventListener('click', () => { const name=button.dataset.savePlace; if(!state.saved.includes(name)) { state.saved.push(name); showToast(state.language==='ar'?'تم حفظ المكان.':'Place saved.'); } save(); showView(activeView); }));
  document.querySelectorAll('[data-remove-saved]').forEach(button => button.addEventListener('click', () => { if(!confirm(state.language==='ar'?'هل تريد إزالة هذا المكان من المحفوظات؟':'Remove this saved place?')) return; state.saved.splice(Number(button.dataset.removeSaved),1); save(); showView(activeView); showToast(state.language==='ar'?'تمت إزالة المكان.':'Place removed.'); }));
  $('#addExpense')?.addEventListener('click', () => { const amount=Number($('#expenseAmount').value); if(amount>0){trip().spent+=amount;save();showView('budget');showToast(state.language==='ar'?'تمت إضافة المصروف.':'Expense added.');} else showToast(state.language==='ar'?'أدخل مبلغًا أكبر من صفر.':'Enter an amount greater than zero.'); });
  $('#currencySelect')?.addEventListener('change', event => { trip().currency = event.target.value; save(); showView('budget'); renderBudget(); showToast(state.language==='ar'?'تم تحديث العملة.':'Currency updated.'); });
  $('#addCheck')?.addEventListener('click', () => { const item=$('#checkItem').value.trim();if(item){state.checklist.push(item);save();showView('organizer');showToast(state.language==='ar'?'تمت إضافة العنصر.':'Item added.');} });
  document.querySelectorAll('[data-check]').forEach(input=>input.addEventListener('change',()=>{state.checkedItems[Number(input.dataset.check)]=input.checked;save();}));
  document.querySelectorAll('[data-remove-check]').forEach(button=>button.addEventListener('click',()=>{if(!confirm(state.language==='ar'?'هل تريد حذف هذا العنصر؟':'Delete this item?')) return;const index=Number(button.dataset.removeCheck);state.checklist.splice(index,1);state.checkedItems.splice(index,1);save();showView('organizer');showToast(state.language==='ar'?'تم حذف العنصر.':'Item deleted.');}));
  $('#tripNotes')?.addEventListener('input', event => { state.notes=event.target.value;save(); });
  $('#chatForm')?.addEventListener('submit', event => { event.preventDefault(); const input=$('#chatInput'), button=event.currentTarget.querySelector('button'), text=input.value.trim();if(!text)return;button.disabled=true;state.chat.push({role:'user',text});state.chat.push({role:'assistant',text:state.language==='ar'?'اقتراح تجريبي: وزّع الأماكن القريبة من بعضها في اليوم نفسه، واترك وقتًا مرنًا للتنقل.':'Example idea: group nearby places on the same day and leave flexible time for transit.'});save();showView('assistant'); });
}

$('#addStop').addEventListener('click', () => {
  const name = prompt(t('stopPrompt'));
  if (!name?.trim()) return;
  const current = trip();
  current.stops[selectedDay] ||= [];
  current.stops[selectedDay].push({ time: '17:00', name: name.trim(), detail: t('addDetail'), length: state.language === 'ar' ? 'قابلة للتعديل' : 'Editable', icon: '📍' });
  save(); renderStops(); $('.stats .pill:first-child').textContent = `📍　${Object.values(current.stops).flat().length} ${t('saved')}`;
});
$('#newTrip').addEventListener('click', () => showView('create'));
$('#editBudget').addEventListener('click', event => {
  event.preventDefault();
  const budget = Number(prompt(t('budgetPrompt'), String(trip().budget)));
  if (Number.isFinite(budget) && budget >= 0) { trip().budget = budget; save(); renderBudget(); }
});
$('#langBtn').addEventListener('click', () => { state.language = state.language === 'ar' ? 'en' : 'ar'; save(); translate(); });
document.querySelectorAll('.day').forEach(button => button.addEventListener('click', () => { selectedDay = Number(button.dataset.day); document.querySelector('.day.active')?.classList.remove('active'); button.classList.add('active'); renderStops(); }));
// Keep trip content and budget dynamic when switching between Arabic and English.
$('.tripname h2').id = 'tripTitle'; $('.tripname small').id = 'tripMeta';
const desktopViews=['home','trips','explore','saved','budget','organizer'];
const mobileViews=['home','explore','create','saved','organizer'];
document.querySelectorAll('.railnav .iconbtn').forEach((button,i)=>{button.dataset.view=desktopViews[i]||'home';button.addEventListener('click',()=>showView(button.dataset.view));});
document.querySelectorAll('.mobilemenu button').forEach((button,i)=>{button.dataset.view=mobileViews[i]||'home';button.addEventListener('click',()=>showView(button.dataset.view));});
const assistantNav=document.createElement('button');assistantNav.className='iconbtn';assistantNav.title='مساعد الرحلة';assistantNav.textContent='✧';assistantNav.dataset.view='assistant';assistantNav.addEventListener('click',()=>showView('assistant'));document.querySelector('.railnav').append(assistantNav);
translate();
