// Front end prototype data is kept in the browser. Replace this store with API calls later.
const STORAGE_KEY = 'travel-companion.prototype.v1';
const seedStops = [
  { time: '09:00', name: 'ساحة الجمهورية', detail: 'يريفان · قلب المدينة', length: 'ساعة ونصف', icon: '⛲', travelFromPrevious: 'بداية اليوم' },
  { time: '11:00', name: 'سوق فيرنيستاج', detail: 'يريفان · حرف ومقتنيات محلية', length: 'ساعة', icon: '🧿', travelFromPrevious: '٨ دقائق مشيًا' },
  { time: '13:00', name: 'مجمع الكاسكيد', detail: 'يريفان · فن وإطلالة المدينة', length: 'ساعتان', icon: '🪜', travelFromPrevious: '١٢ دقيقة بالتاكسي' },
  { time: '16:00', name: 'ماتناداران', detail: 'يريفان · مخطوطات وتاريخ', length: 'ساعة ونصف', icon: '📜', travelFromPrevious: '٧ دقائق مشيًا' },
  { time: '18:30', name: 'العودة إلى Republica Hotel Yerevan', detail: 'يريفان · مكان الإقامة', length: 'راحة', icon: '🏨', travelFromPrevious: '١٠ دقائق بالتاكسي', stay: true }
];
const seedItinerary = {
  0: seedStops.map(stop => ({...stop})),
  1: [
    {time:'09:00',name:'معبد غارني',detail:'كوتايك · معبد تاريخي',length:'ساعة ونصف',icon:'🏛️',travelFromPrevious:'٤٥ دقيقة بالسيارة',photo:'https://upload.wikimedia.org/wikipedia/commons/1/16/009_Armenia_Garni_%281540603685%29.jpg'},
    {time:'11:30',name:'دير غيغارد',detail:'كوتايك · دير محفور بالصخر',length:'ساعة ونصف',icon:'⛪',travelFromPrevious:'٢٠ دقيقة بالسيارة'},
    {time:'17:30',name:'العودة إلى Republica Hotel Yerevan',detail:'يريفان · مكان الإقامة',length:'راحة',icon:'🏨',travelFromPrevious:'٥٠ دقيقة بالسيارة',stay:true}
  ],
  2: [
    {time:'09:00',name:'بحيرة سيفان',detail:'غيغاركونيك · طبيعة وإطلالة',length:'ساعتان',icon:'🌊',travelFromPrevious:'ساعة و١٠ دقائق بالسيارة'},
    {time:'12:00',name:'دير سيفانافانك',detail:'سيفان · معلم ديني',length:'ساعة',icon:'⛪',travelFromPrevious:'٨ دقائق بالسيارة'},
    {time:'17:30',name:'العودة إلى Best Western Bohemian Resort',detail:'سيفان · مكان الإقامة',length:'راحة',icon:'🏨',travelFromPrevious:'١٥ دقيقة بالسيارة',stay:true}
  ],
  3: [
    {time:'09:00',name:'دير هاغارتسين',detail:'ديليجان · دير وسط الغابة',length:'ساعتان',icon:'⛪',travelFromPrevious:'ساعة و٤٠ دقيقة بالسيارة',photo:'https://img1.advisor.travel/555x465px-Haghartsin_Monastery_41.jpg'},
    {time:'12:30',name:'شارع ديليجان القديم',detail:'ديليجان · حرف ومقاهٍ',length:'ساعة ونصف',icon:'☕',travelFromPrevious:'٢٥ دقيقة بالسيارة'},
    {time:'17:00',name:'العودة إلى Tufenkian Old Dilijan Complex',detail:'ديليجان · مكان الإقامة',length:'راحة',icon:'🏨',travelFromPrevious:'٥ دقائق بالسيارة',stay:true}
  ],
  4: [
    {time:'09:00',name:'ساحة فاردانانتس',detail:'غيومري · مركز المدينة',length:'ساعة ونصف',icon:'🏛️',travelFromPrevious:'ساعتان بالسيارة'},
    {time:'12:00',name:'القلعة السوداء',detail:'غيومري · تاريخ وإطلالة',length:'ساعة',icon:'🏰',travelFromPrevious:'١٠ دقائق بالتاكسي'},
    {time:'17:30',name:'العودة إلى Grand Hotel Gyumri',detail:'غيومري · مكان الإقامة',length:'راحة',icon:'🏨',travelFromPrevious:'١٢ دقيقة بالتاكسي',stay:true}
  ]
};
const seedDestinations = [
  {id:'yerevan',city:'يريفان',country:'أرمينيا',order:1},
  {id:'garni',city:'غارني',country:'أرمينيا',order:2},
  {id:'sevan',city:'سيفان',country:'أرمينيا',order:3},
  {id:'dilijan',city:'ديليجان',country:'أرمينيا',order:4},
  {id:'gyumri',city:'غيومري',country:'أرمينيا',order:5}
];
const seedBookings = [
  {type:'فندق',name:'Republica Hotel Yerevan',date:'١٢–١٣ مايو',icon:'🏨'},
  {type:'فندق',name:'Best Western Bohemian Resort',date:'١٤ مايو',icon:'🏨'},
  {type:'فندق',name:'Tufenkian Old Dilijan Complex',date:'١٥ مايو',icon:'🏨'},
  {type:'فندق',name:'Grand Hotel Gyumri',date:'١٦ مايو',icon:'🏨'}
];
const currencies = [
  ['USD', 'US Dollar · $'], ['AED', 'UAE Dirham · د.إ'], ['SAR', 'Saudi Riyal · ر.س'],
  ['EUR', 'Euro · €'], ['GBP', 'British Pound · £'], ['JPY', 'Japanese Yen · ¥'], ['TRY', 'Turkish Lira · ₺']
];
const translations = {
  ar: { greeting: 'صباح الخير، يامن', heading: 'خطّط لرحلتك القادمة ✨', subheading: 'كل تفاصيل رحلتك، مرتّبة في مكان واحد.', newTrip: '＋ رحلة جديدة', itinerary: 'برنامج الرحلة', addStop: '＋　أضف محطة للبرنامج', budget: 'ميزانية الرحلة', edit: 'تعديل الميزانية ←', tip: 'اقتراح لرحلتك', saved: 'أماكن محفوظة', weather: 'طقس معتدل', left: 'متبقي', places: 'محطات اليوم', addDetail: 'أضفتها للتو · قابلة للتعديل', tripPrompt: 'إلى أين ستكون رحلتك؟', daysPrompt: 'كم يومًا؟', budgetPrompt: 'ما ميزانية الرحلة؟', currencyPrompt: 'اختر رمز العملة: USD, AED, SAR, EUR, GBP, JPY, TRY', currencyLabel: 'العملة المفضلة', stopPrompt: 'ما المكان الذي تريد إضافته؟', empty: 'لا توجد محطات لهذا اليوم بعد.', created: 'تم إنشاء الرحلة وحفظها على هذا الجهاز.', lang: 'EN' },
  en: { greeting: 'Good morning, Yamen', heading: 'Plan your next trip ✨', subheading: 'All your trip details, organized in one place.', newTrip: '＋ New trip', itinerary: 'Your itinerary', addStop: '＋　Add a stop', budget: 'Trip budget', edit: 'Edit budget ←', tip: 'A tip for your trip', saved: 'Saved places', weather: 'Mild weather', left: 'Remaining', places: 'Stops today', addDetail: 'Just added · editable', tripPrompt: 'Where are you going?', daysPrompt: 'How many days?', budgetPrompt: 'What is your trip budget?', currencyPrompt: 'Choose a currency code: USD, AED, SAR, EUR, GBP, JPY, TRY', currencyLabel: 'Preferred currency', stopPrompt: 'What place would you like to add?', empty: 'No stops planned for this day yet.', created: 'Trip created and saved on this device.', lang: 'عربي' }
};
// This adapter is the only persistence boundary. Replace its two methods with
// API calls later without changing the UI data contract or view logic.
const tripRepository = {
  load() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null; } catch { return null; } },
  save(nextState) { localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState)); }
};
let state = tripRepository.load();
if (!state || !Array.isArray(state.trips) || !state.trips.length) {
  state = { language: 'ar', activeTrip: 0, profile: {name:'يامن', nationality:''}, preferences: {theme:'system'}, trips: [{ id:'yerevan-demo', demoVersion:3, name: 'رحلة أرمينيا', country: 'أرمينيا', destinations:seedDestinations.map(destination => ({...destination})), currency: 'USD', days: 5, travelers: {adults:2,children:0,infants:0,women:1,men:1}, budget: 1200, spent: 380, stops: seedItinerary, saved: ['ساحة الجمهورية', 'مجمع الكاسكيد'], checklist: ['جواز السفر', 'تأكيد السكن'], checkedItems: [], notes: '', chat: [], bookings: seedBookings.map(booking => ({...booking})), documents: [{name:'تأكيد السكن.pdf',type:'PDF'}], expenses: [{name:'حجوزات مخططة',amount:380}], interests:['food','culture'] }] };
}
state.profile ||= {name:'يامن', nationality:'', weatherPreferences:[], dietaryPreferences:[], transportPreferences:[], tripTypes:[], emergencyPhone:'', emergencyEmail:'', emergencyMessage:''}; state.profile.weatherPreferences ||= state.profile.weatherPreference ? [state.profile.weatherPreference] : []; state.profile.dietaryPreferences ||= []; state.profile.transportPreferences ||= []; state.profile.tripTypes ||= []; state.profile.emergencyPhone ||= ''; state.profile.emergencyEmail ||= ''; state.profile.emergencyMessage ||= ''; delete state.profile.weatherPreference; state.preferences ||= {theme:'system'};
const legacyInterestIds = { 'طعام':'food', 'ثقافة':'culture', 'طبيعة':'nature', 'تسوق':'shopping', 'ليل':'nightlife', 'عائلات':'family', 'Food':'food', 'Culture':'culture', 'Nature':'nature', 'Shopping':'shopping', 'Nightlife':'nightlife', 'Family':'family' };
state.trips.forEach((item, index) => {
  item.currency ||= 'USD';
  item.id ||= `trip-${index + 1}`; item.destinations ||= [{id:`destination-${index + 1}`,city:item.country || '',country:item.country || '',order:1}];
  const isLegacyTokyoDemo = item.id === 'tokyo-demo' || (/رحلة طوكيو|tokyo trip/i.test(item.name || '') && /اليابان|japan/i.test(item.country || ''));
  if (isLegacyTokyoDemo) { item.id='yerevan-demo'; item.name='رحلة أرمينيا'; item.country='أرمينيا'; item.days=5; item.budget=1200; item.spent=380; item.saved=['ساحة الجمهورية','مجمع الكاسكيد']; item.expenses=[{name:'حجوزات مخططة',amount:380}]; }
  if (item.id === 'yerevan-demo' && item.demoVersion !== 3) { item.demoVersion=3; item.destinations=seedDestinations.map(destination => ({...destination})); item.stops=Object.fromEntries(Object.entries(seedItinerary).map(([day,stops])=>[day,stops.map(stop=>({...stop}))])); item.bookings=seedBookings.map(booking => ({...booking})); }
  if (typeof item.travelers === 'number') item.travelers = {adults:item.travelers,children:0,infants:0,women:0,men:0};
  item.travelers ||= {adults:1,children:0,infants:0,women:0,men:0};
  item.checklist ||= index === state.activeTrip ? (state.checklist || []) : []; item.checkedItems ||= [];
  item.notes ||= index === state.activeTrip ? (state.notes || '') : ''; item.chat ||= index === state.activeTrip ? (state.chat || []) : [];
  item.bookings ||= index === state.activeTrip ? (state.bookings || []) : []; item.documents ||= index === state.activeTrip ? (state.documents || []) : [];
  item.expenses ||= item.spent ? [{name:'مصروفات مخططة',amount:item.spent}] : [];
  item.interests = (item.interests || state.preferences.interests || []).map(value => legacyInterestIds[value] || value);
});
let selectedDay = 0, activeMapDestination = 0, activeMapStop = null;
const $ = (selector) => document.querySelector(selector);
const save = () => tripRepository.save(state);
const trip = () => state.trips[state.activeTrip];
const tripData = () => trip();
const travelerTotal = (item = trip()) => item.travelers.adults + item.travelers.children + item.travelers.infants;
const destinationNames = (item = trip()) => item.destinations.map(destination => destination.city || destination.country).filter(Boolean).join(' → ');
const t = (key) => translations[state.language][key];
const formatMoney = (amount, currency = trip().currency) => new Intl.NumberFormat(state.language === 'ar' ? 'ar' : 'en', { style: 'currency', currency, maximumFractionDigits: currency === 'JPY' ? 0 : 2 }).format(amount);
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
function defaultEmergencyMessage() { const stop = trip()?.stops?.[selectedDay]?.[activeMapStop === null ? 0 : activeMapStop]; return state.language === 'ar' ? `مرحبًا،\nأنا ${state.profile.name || 'مسافر'} في رحلة ${trip()?.name || ''}.\nأنا حاليًا في اليوم ${selectedDay + 1}${stop ? ` قرب ${stop.name}` : ''}.\nأحتاج أن تتواصل معي للاطمئنان.` : `Hello,\nI am ${state.profile.name || 'a traveler'} on ${trip()?.name || 'my trip'}.\nI am currently on day ${selectedDay + 1}${stop ? ` near ${stop.name}` : ''}.\nPlease contact me to check in.`; }
let toastTimer;
function showToast(message) { const toast = $('#toast'); if (!toast) return; toast.textContent = message; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2800); }
function openModal({title, description='', fields=[], submitLabel, onSubmit, danger=false}) {
  const copy = state.language === 'ar';
  $('#modalTitle').textContent = title; $('#modalDescription').textContent = description;
  $('#modalFields').innerHTML = fields.map(field => `<label>${escapeHtml(field.label)}${field.type === 'select' ? `<select name="${field.name}">${field.options.map(option => `<option value="${escapeHtml(option.value)}" ${option.value === field.value ? 'selected' : ''}>${escapeHtml(option.label)}</option>`).join('')}</select>` : `<input name="${field.name}" type="${field.type || 'text'}" value="${escapeHtml(field.value || '')}" ${field.min !== undefined ? `min="${field.min}"` : ''} ${field.required ? 'required' : ''}>`}</label>`).join('');
  $('#modalSubmit').textContent = submitLabel || (copy ? 'حفظ' : 'Save'); $('#modalSubmit').classList.toggle('danger', danger);
  $('#modalCancel').textContent = copy ? 'إلغاء' : 'Cancel'; $('#modalBackdrop').hidden = false;
  const close = () => { $('#modalBackdrop').hidden = true; $('#modalForm').onsubmit = null; };
  $('#modalCancel').onclick = close;
  $('#modalForm').onsubmit = event => { event.preventDefault(); const values = Object.fromEntries(new FormData(event.currentTarget)); if (onSubmit(values) !== false) close(); };
  setTimeout(() => $('#modalFields input, #modalFields select')?.focus(), 0);
}
function confirmAction({title, description, onConfirm}) { openModal({title, description, fields:[], submitLabel:state.language==='ar'?'تأكيد':'Confirm', onSubmit:() => { onConfirm(); }, danger:true}); }
const interests = [{id:'food',ar:'طعام',en:'Food'},{id:'culture',ar:'ثقافة',en:'Culture'},{id:'nature',ar:'طبيعة',en:'Nature'},{id:'shopping',ar:'تسوق',en:'Shopping'},{id:'nightlife',ar:'ليل',en:'Nightlife'},{id:'family',ar:'عائلات',en:'Family'}];
function prototypeStops(current) {
  const destination = current.destinations?.[0]?.city || current.country || (state.language === 'ar' ? 'الوجهة' : 'your destination');
  const isYerevan = /يريفان|yerevan|armenia|أرمينيا/i.test(destination);
  if (isYerevan) return seedStops.map(stop => ({...stop}));
  const copy = state.language === 'ar';
  const selected = current.interests || [];
  const first = selected.includes('nature') ? (copy ? `حديقة رئيسية في ${destination}` : `A main park in ${destination}`) : (copy ? `استكشاف مركز ${destination}` : `Explore central ${destination}`);
  const second = selected.includes('food') ? (copy ? `تجربة طعام محلي في ${destination}` : `Try local food in ${destination}`) : (copy ? `معلم ثقافي في ${destination}` : `A cultural landmark in ${destination}`);
  const third = current.travelers.children || current.travelers.infants ? (copy ? `نشاط عائلي مناسب في ${destination}` : `Family-friendly activity in ${destination}`) : selected.includes('shopping') ? (copy ? `منطقة تسوق في ${destination}` : `Shopping district in ${destination}`) : (copy ? `وقت حر بالقرب من المركز` : `Free time near the center`);
  return [{time:'09:00',name:first,detail:copy?'اقتراح تجريبي قابل للتعديل':'Editable prototype suggestion',length:copy?'ساعتان':'2 hours',icon:'📍'},{time:'12:00',name:second,detail:copy?'اقتراح تجريبي قابل للتعديل':'Editable prototype suggestion',length:copy?'ساعة ونصف':'90 min',icon:'🍽️'},{time:'15:00',name:third,detail:copy?'اقتراح تجريبي قابل للتعديل':'Editable prototype suggestion',length:copy?'ساعتان':'2 hours',icon:'✨'}];
}

function renderStops() {
  const items = trip().stops[selectedDay] || [];
  $('#route').innerHTML = items.length ? items.map((item,index) => `<div class="stop"><span class="time">${escapeHtml(item.time)}</span><button type="button" class="place place-button ${index===activeMapStop?'selected-stop':''}" data-map-stop="${index}">${item.photo ? `<img class="place-photo" src="${escapeHtml(item.photo)}" alt="${escapeHtml(item.name)}">` : ''}<strong>${escapeHtml(item.name)}${item.stay ? ` <b class="stay-badge">${state.language==='ar'?'إقامة':'Stay'}</b>` : ''}</strong><small>${escapeHtml(item.detail || '')}</small>${index ? `<em class="travel-time">↔ ${escapeHtml(item.travelFromPrevious || (state.language==='ar'?'١٠ دقائق تقريبًا':'About 10 min'))}</em>` : `<em class="travel-time start">● ${escapeHtml(item.travelFromPrevious || (state.language==='ar'?'بداية اليوم':'Day start'))}</em>`}<span class="tag">${escapeHtml(item.length || t('addDetail'))}</span></button><span class="place-icon">${escapeHtml(item.icon || '📍')}</span></div>`).join('') : `<p style="color:var(--muted);font-size:13px;padding:10px 0">${t('empty')}</p>`;
  document.querySelectorAll('[data-map-stop]').forEach(button => button.addEventListener('click', () => focusMapStop(Number(button.dataset.mapStop))));
  const count = items.length;
  const mapCaption = $('.mapcaption');
  if (mapCaption) mapCaption.textContent = `📍 ${count} ${t('places')}`;
}
function renderDays() {
  const row = $('.days');
  const destinationCount = Math.max(1, trip().destinations?.length || 0);
  const destinations = trip().destinations?.length ? trip().destinations : [{city:trip().country || (state.language === 'ar' ? 'الوجهة' : 'Destination')}];
  row.innerHTML = Array.from({ length: Math.min(trip().days, 14) }, (_, i) => { const destination = destinations[i % destinationCount]; const city = destination.city || destination.country; return `<button class="day ${i === selectedDay ? 'active' : ''}" data-day="${i}" data-map-destination="${i % destinationCount}"><b>${state.language === 'ar' ? `اليوم ${i + 1}` : `Day ${i + 1}`}</b><small>${12 + i} ${state.language === 'ar' ? 'مايو' : 'May'} · ${escapeHtml(city)}</small></button>`; }).join('');
  row.querySelectorAll('.day').forEach(button => button.addEventListener('click', () => { selectedDay = Number(button.dataset.day); activeMapStop = null; focusMapDestination(Number(button.dataset.mapDestination), true); renderDays(); renderStops(); }));
}
function focusMapDestination(index, scrollToMap = false) { activeMapDestination = index; renderRouteMap(); const map = document.querySelector('.mapcard'); map?.classList.remove('map-focused'); requestAnimationFrame(() => map?.classList.add('map-focused')); if (scrollToMap) map?.scrollIntoView({behavior:'smooth',block:'center'}); }
function focusMapStop(index) { activeMapStop = index; renderRouteMap(); renderStops(); const map = document.querySelector('.mapcard'); map?.classList.remove('map-focused'); requestAnimationFrame(() => map?.classList.add('map-focused')); map?.scrollIntoView({behavior:'smooth',block:'center'}); }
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
function renderRouteMap() {
  const container = $('#routeMapContent');
  if (!container) return;
  const copy = state.language === 'ar';
  const destinations = Array.isArray(trip().destinations) && trip().destinations.length ? trip().destinations : [{city:trip().country || (copy?'وجهتك':'Your destination'),country:trip().country || ''}];
  const dayStops = trip().stops[selectedDay] || [];
  const selectedStop = activeMapStop === null ? null : dayStops[activeMapStop];
  const selectedDestination = destinations[activeMapDestination] || destinations[0];
  const mapCountry = selectedDestination.country || trip().country || '';
  const query = selectedStop ? `${selectedStop.name}, ${mapCountry}` : `${selectedDestination.city || selectedDestination.country}, ${mapCountry}`;
  const previousStop = selectedStop && activeMapStop > 0 ? dayStops[activeMapStop - 1] : null;
  const mapUrl = previousStop ? `https://www.google.com/maps?saddr=${encodeURIComponent(`${previousStop.name}, ${mapCountry}`)}&daddr=${encodeURIComponent(`${selectedStop.name}, ${mapCountry}`)}&output=embed` : `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=14&output=embed`;
  const mapLabel = previousStop ? `${previousStop.name} ← ${selectedStop.name}` : (selectedStop ? selectedStop.name : (selectedDestination.city || selectedDestination.country));
  const trail = dayStops.length ? `<div class="treasure-trail" aria-label="${copy?'مسار محطات اليوم':'Today\'s stop trail'}"><span class="treasure-trail-title">${copy?'خريطة المغامرة':'Adventure trail'}</span><div class="treasure-stops">${dayStops.map((stop, index) => `<button type="button" class="treasure-stop ${index===activeMapStop?'active':''} ${stop.stay?'stay':''}" data-treasure-stop="${index}" title="${escapeHtml(stop.name)}"><span>${stop.stay?'🏨':index + 1}</span><b>${escapeHtml(stop.name)}</b></button>`).join('<i class="treasure-dash" aria-hidden="true"></i>')}</div></div>` : '';
  container.innerHTML = `<iframe class="google-map-frame" title="${copy?'خريطة Google لموقع الرحلة':'Google map for the trip location'}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${mapUrl}"></iframe><div class="google-map-status"><strong>Google Maps</strong><span>${escapeHtml(mapLabel)}</span>${selectedStop ? `<small>${escapeHtml(selectedStop.travelFromPrevious || (copy?'وقت تقديري':'Estimated time'))}</small>` : ''}</div>${trail}`;
  container.querySelectorAll('[data-treasure-stop]').forEach(button => button.addEventListener('click', () => focusMapStop(Number(button.dataset.treasureStop))));
  $('.mapbadge').textContent = copy ? `🗺️　مسار الرحلة · ${destinations.length} ${destinations.length === 1 ? 'مدينة' : 'مدن'}` : `🗺️　Trip route · ${destinations.length} ${destinations.length === 1 ? 'city' : 'cities'}`;
}
function exportTreasureMap() {
  const copy = state.language === 'ar';
  const days = Array.from({length: trip().days}, (_, day) => ({day, stops: trip().stops[day] || []})).filter(item => item.stops.length);
  if (!days.length) { showToast(copy ? 'أضف محطة واحدة على الأقل لتصدير الخريطة.' : 'Add at least one stop to export a map.'); return; }
  const destinations = trip().destinations?.length ? trip().destinations : [{city:trip().country || ''}];
  const width = 1200, height = Math.max(900, 330 + days.length * 245), footerY = height - 92;
  let dayRoutes = days.map(({day, stops}, dayIndex) => {
    const city = destinations[day % destinations.length]?.city || trip().country;
    const previousCity = dayIndex ? (destinations[days[dayIndex - 1].day % destinations.length]?.city || trip().country) : '';
    const baseY = 250 + dayIndex * 225, routeWidth = 860, startX = 170;
    const positions = stops.map((stop, index) => ({x:startX + (stops.length === 1 ? routeWidth / 2 : index * routeWidth / (stops.length - 1)),y:baseY + (index % 2 ? 38 : -38)}));
    const cityDirection = previousCity ? (copy ? `من ${previousCity} إلى ${city} · ${stops[0].travelFromPrevious || 'وقت الانتقال قابل للتعديل'}` : `${previousCity} → ${city} · ${stops[0].travelFromPrevious || 'Transfer time editable'}`) : (copy ? `بداية الرحلة · ${city}` : `Trip start · ${city}`);
    const lines = positions.slice(1).map((position, index) => { const from=positions[index], time=escapeHtml(stops[index + 1].travelFromPrevious || (copy?'وقت الانتقال':'Transfer time')); return `<line x1="${from.x + 35}" y1="${from.y}" x2="${position.x - 35}" y2="${position.y}" stroke="#D69753" stroke-width="5" stroke-dasharray="10 10" marker-end="url(#arrow)"/><rect x="${(from.x + position.x) / 2 - 62}" y="${(from.y + position.y) / 2 - 16}" width="124" height="27" rx="13" fill="#FFF7E4" stroke="#DECBA4"/><text x="${(from.x + position.x) / 2}" y="${(from.y + position.y) / 2 + 3}" fill="#9A5C20" font-family="Arial, sans-serif" font-size="11" font-weight="700" text-anchor="middle">${time}</text>`; }).join('');
    const markers = stops.map((stop, index) => { const position=positions[index], title=escapeHtml(stop.name.length > 22 ? `${stop.name.slice(0, 22)}…` : stop.name), marker=stop.stay?'⌂':String(index+1); return `<g><circle cx="${position.x}" cy="${position.y}" r="31" fill="${stop.stay?'#F2A65A':'#123B39'}" stroke="#FFF9E9" stroke-width="7"/><text x="${position.x}" y="${position.y + 7}" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="20" font-weight="700" text-anchor="middle">${marker}</text><text x="${position.x}" y="${position.y + 61}" fill="#123B39" font-family="Arial, sans-serif" font-size="14" font-weight="700" text-anchor="middle">${title}</text></g>`; }).join('');
    return `<g><rect x="70" y="${baseY - 95}" width="1060" height="190" rx="20" fill="#FFF9EB" stroke="#DECBA4"/><text x="103" y="${baseY - 61}" fill="#123B39" font-family="Arial, sans-serif" font-size="20" font-weight="700">${copy?`اليوم ${day + 1}`:`DAY ${day + 1}`} · ${escapeHtml(city)}</text><text x="103" y="${baseY - 35}" fill="#9A5C20" font-family="Arial, sans-serif" font-size="13" font-weight="700">${escapeHtml(cityDirection)}</text>${lines}${markers}</g>`;
  }).join('');
  const cartoonScenery = `<g opacity=".92"><path d="M70 205 L185 145 L285 205 L400 110 L530 205" fill="none" stroke="#8DB8B0" stroke-width="11" stroke-linecap="round"/><path d="M70 205 L185 145 L285 205 L400 110 L530 205" fill="none" stroke="#E9F3EE" stroke-width="4" stroke-linecap="round"/><path d="M740 205 L845 125 L950 205 L1040 150 L1130 205" fill="#B9D7CF" stroke="#79AA9F" stroke-width="4" stroke-linejoin="round"/><path d="M70 ${footerY - 26} C190 ${footerY - 145}, 320 ${footerY + 16}, 455 ${footerY - 74} S735 ${footerY - 114}, 875 ${footerY - 35} S1030 ${footerY - 120}, 1130 ${footerY - 48} L1130 ${footerY + 2} L70 ${footerY + 2} Z" fill="#BFE0B7"/><path d="M80 ${footerY - 7} C250 ${footerY - 78}, 372 ${footerY + 28}, 520 ${footerY - 22} S820 ${footerY - 88}, 1115 ${footerY - 12}" fill="none" stroke="#F2D18D" stroke-width="13" stroke-linecap="round"/><g fill="#FFFFFF" stroke="#C6DDD8" stroke-width="2"><path d="M125 172 C125 157 144 153 153 164 C160 145 190 150 190 171 C210 169 215 189 194 191 L145 191 C123 191 112 180 125 172Z"/><path d="M930 98 C930 83 949 79 958 90 C965 71 995 76 995 97 C1015 95 1020 115 999 117 L950 117 C928 117 917 106 930 98Z"/></g><g transform="translate(1040 ${footerY - 145})"><circle cx="0" cy="0" r="25" fill="#FCE4A0"/><path d="M0-39V-56M0 39V56M-39 0H-56M39 0H56M-28-28L-40-40M28 28L40 40M28-28L40-40M-28 28L-40 40" stroke="#F2A65A" stroke-width="5" stroke-linecap="round"/></g></g>`;
  dayRoutes = `${cartoonScenery}${dayRoutes}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#D69753"/></marker><pattern id="grain" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#B38B4C" opacity=".12"/></pattern></defs><rect width="${width}" height="${height}" fill="#F6E8C9"/><rect x="26" y="26" width="1148" height="${height - 52}" rx="24" fill="#FFF7E4" stroke="#B99055" stroke-width="3"/><rect x="26" y="26" width="1148" height="${height - 52}" rx="24" fill="url(#grain)"/><text x="600" y="92" fill="#123B39" font-family="Georgia, serif" font-size="40" font-weight="700" text-anchor="middle">${escapeHtml(trip().name)}</text><text x="600" y="129" fill="#9A5C20" font-family="Arial, sans-serif" font-size="17" letter-spacing="3" text-anchor="middle">${copy?'خريطة المغامرة · كل الأيام':'ADVENTURE MAP · FULL ITINERARY'}</text><g transform="translate(1060 100)"><circle cx="0" cy="0" r="43" fill="#FFFDF6" stroke="#B99055" stroke-width="3"/><path d="M0-33 L10 0 L0 33 L-10 0 Z" fill="#123B39"/><path d="M-33 0 L0 10 L33 0 L0-10 Z" fill="#F2A65A"/><text x="0" y="-50" font-family="Arial" font-size="14" text-anchor="middle">N</text></g>${dayRoutes}<rect x="72" y="${footerY}" width="1056" height="56" rx="16" fill="#123B39"/><text x="600" y="${footerY + 36}" fill="#FFF7E4" font-family="Arial, sans-serif" font-size="17" text-anchor="middle">${copy?'✦ الأسهم تبيّن اتجاه التنقل، والوسم فوق كل خط يبيّن وقت الانتقال':'✦ Arrows show travel direction; each route label shows transfer time'}</text></svg>`;
  const blob = new Blob([svg], {type:'image/svg+xml;charset=utf-8'});
  const url = URL.createObjectURL(blob), link = document.createElement('a');
  link.href = url; link.download = 'treasure-map-full-itinerary.svg'; document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  showToast(copy ? 'تم تنزيل خريطة الرحلة الكاملة.' : 'Full itinerary map downloaded.');
}
function translate() {
  const en = state.language === 'en';
  document.documentElement.lang = state.language;
  document.documentElement.dir = en ? 'ltr' : 'rtl';
  $('#langBtn').textContent = t('lang');
  $('.user span').textContent = state.language === 'ar' ? `أهلًا، ${state.profile.name || 'صديقنا'}` : `Hi, ${state.profile.name || 'traveler'}`;
  $('.headingrow h1').textContent = t('heading');
  $('.headingrow p').textContent = t('subheading');
  $('#newTrip').textContent = t('newTrip');
  $('#exportTreasureMap').textContent = en ? '⬇ Export full map' : '⬇ تصدير الخريطة كاملة';
  $('.it-head h3').textContent = t('itinerary');
  $('#addStop').textContent = t('addStop');
  $('.budget .cardtitle h3').textContent = t('budget');
  $('#editBudget').textContent = t('edit');
  $('.tip .cardtitle h3').textContent = t('tip');
  $('.stats .pill:nth-child(1)').textContent = `📍　${tripData().saved.length} ${t('saved')}`;
  $('.stats .pill:nth-child(2)').textContent = `☀️　${state.profile.weatherPreferences.length ? state.profile.weatherPreferences.join(' · ') : t('weather')}`;
  $('.crumb').innerHTML = en ? `Workspace　/　My trips　/　<b>${escapeHtml(trip().name)}</b>` : `مساحة العمل　/　رحلاتي　/　<b>${escapeHtml(trip().name)}</b>`;
  $('#tripTitle').textContent = trip().name;
  $('#tripMeta').textContent = `${destinationNames()} · ${trip().days} ${en ? 'days' : 'أيام'} · ${travelerTotal()} ${en ? 'travelers' : 'مسافرين'}`;
  renderRouteMap();
  renderDays(); renderStops(); renderBudget();
  if (activeView !== 'home') showView(activeView);
}
function renderTrip() {
  $('#tripTitle').textContent = trip().name;
  $('#tripMeta').textContent = `${destinationNames()} · ${trip().days} ${state.language === 'ar' ? 'أيام' : 'days'} · ${travelerTotal()} ${state.language === 'ar' ? 'مسافرين' : 'travelers'}`;
  renderRouteMap(); renderDays(); renderStops(); renderBudget();
}
function destinationRowHtml(city = '', country = '', removable = false, showCountry = true) {
  const copy = state.language === 'ar';
  const countryField = showCountry ? `<label>${copy?'الدولة':'Country'}<input data-destination-country value="${escapeHtml(country)}" placeholder="${copy?'مثال: إيطاليا':'Example: Italy'}"></label>` : `<span class="same-country">${copy?'ضمن الدولة أعلاه':'Same country as above'}</span>`;
  return `<div class="destination-row" data-destination-row data-country-required="${showCountry}"><label>${copy?'المدينة':'City'}<input data-destination-city value="${escapeHtml(city)}" placeholder="${copy?'مثال: روما':'Example: Rome'}"></label>${countryField}${removable ? `<button type="button" class="remove-destination" data-remove-destination aria-label="${copy?'حذف الوجهة':'Remove destination'}">×</button>` : `<span></span>`}</div>`;
}
function wireDestinationRemoval() {
  document.querySelectorAll('[data-remove-destination]').forEach(button => { button.onclick = () => { button.closest('[data-destination-row]')?.remove(); }; });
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
  const titles = { trips: copy ? 'رحلاتي' : 'My trips', create: copy ? 'أنشئ رحلتك' : 'Create a trip', planner: copy ? 'مخطط الرحلة الذكي' : 'Smart trip planner', explore: copy ? 'اكتشف وجهتك' : 'Explore destinations', saved: copy ? 'أماكنك المحفوظة' : 'Saved places', budget: t('budget'), organizer: copy ? 'منظّم الرحلة' : 'Trip organizer', bookings: copy ? 'الحجوزات والوثائق' : 'Bookings & documents', suggestions: copy ? 'اقتراحات لرحلتك' : 'Suggestions for your trip', profile: copy ? 'ملفك الشخصي' : 'Your profile', assistant: copy ? 'مساعد الرحلة' : 'Trip assistant', settings: copy ? 'التفضيلات' : 'Preferences' };
  const descriptions = { trips: copy ? 'ابدأ رحلة جديدة أو افتح رحلة محفوظة.' : 'Start a new trip or open a saved trip.', create: copy ? 'أخبرنا عن رحلتك لنحضّر لك نقطة بداية.' : 'Tell us about the trip and we will prepare a starting point.', planner: copy ? 'اختَر اهتماماتك، ثم أنشئ خطة مبدئية قابلة للتعديل.' : 'Choose interests, then generate an editable starting plan.', explore: copy ? 'أفكار أولية تساعدك تبدأ تخطيطك.' : 'A few ideas to start planning.', saved: copy ? 'أماكن جمعتها لرحلتك.' : 'Places you have saved for this trip.', budget: copy ? 'نظرة على المبلغ المخطط والمصروف.' : 'A quick view of planned and spent costs.', organizer: copy ? 'قائمة تجهيزات وملاحظاتك.' : 'Your packing checklist and notes.', bookings: copy ? 'اجمع معلومات الحجز والوثائق في مكان واحد.' : 'Keep booking details and travel documents together.', suggestions: copy ? 'اقتراحات تجريبية مبنية على وجهتك واهتماماتك.' : 'Prototype suggestions based on your destination and interests.', profile: copy ? 'تُستخدم هذه البيانات لتخصيص الاقتراحات لاحقًا.' : 'These details can personalize future suggestions.', assistant: copy ? 'اسأل عن تنظيم اليوم أو اقتراح محطات.' : 'Ask for itinerary ideas and suggestions.', settings: copy ? 'إعدادات التجربة المحفوظة على هذا الجهاز.' : 'Prototype preferences stored on this device.' };
  const head = `<div class="feature-head"><div><h2>${titles[view]}</h2><p>${descriptions[view]}</p></div></div>`;
  let body = '';
  if (view === 'trips') {
    body = `<div class="feature-grid trip-grid">${state.trips.map((item,index)=>`<article class="feature-card trip-card"><div class="trip-card-top"><span class="trip-flag">✈</span><span>${index === state.activeTrip ? (copy?'الرحلة الحالية':'Current trip') : (copy?'رحلة محفوظة':'Saved trip')}</span></div><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(destinationNames(item) || (copy?'الوجهة لم تُحدد':'Destination not set'))} · ${item.days} ${copy?'أيام':'days'}</p><small>${formatMoney(item.budget,item.currency)} · ${item.currency}</small><button class="feature-action" data-open-trip="${index}">${copy?'افتح الرحلة':'Open trip'}</button></article>`).join('')}<article class="feature-card create-card"><span class="create-plus">＋</span><h3>${copy?'خطّط لرحلة جديدة':'Plan a new trip'}</h3><p>${copy?'ابدأ بالوجهة والتواريخ والميزانية.':'Start with the destination, dates, and budget.'}</p><button class="primary" data-create-view>${copy?'إنشاء رحلة':'Create trip'}</button></article></div>`;
  } else if (view === 'create') {
    const options = currencies.map(([code,label])=>`<option value="${code}">${label}</option>`).join('');
    body = `<form id="createTripForm" class="create-form" novalidate><section class="feature-card ai-brief"><div class="step-label">AI</div><h3>${copy?'احكِ للمساعد عن رحلتك':'Tell AI about your trip'}</h3><p>${copy?'مثال: بدي رحلة عائلية 7 أيام بين روما وفلورنسا بميزانية 2500 دولار.':'Example: A 7-day family trip between Rome and Florence with a $2500 budget.'}</p><textarea id="aiBrief" placeholder="${copy?'اكتب خطتك كما تحبها…':'Describe the trip in your own words…'}"></textarea><button type="button" class="primary" id="aiFillTrip">✨ ${copy?'حضّر لي الخطة':'Prepare my plan'}</button><div id="aiReview" class="ai-review" hidden></div></section><section class="feature-card"><div class="step-label">01</div><h3>${copy?'مسار الوجهات':'Destination route'}</h3><label>${copy?'اسم الرحلة':'Trip name'}<input id="newTripName" data-field="name" placeholder="${copy?'مثال: صيف إيطاليا':'Example: Italy summer'}"><small class="form-field-error" data-error="name"></small></label><p class="form-help">${copy?'اكتب الدولة مرة واحدة، ثم أضف المدن التابعة لها.':'Add the country once, then list the cities within it.'}</p><div id="newTripDestinations" class="destinations-list">${destinationRowHtml('', '', false, true)}</div><div class="destination-actions"><button type="button" class="feature-action" id="addDestination">＋ ${copy?'مدينة في نفس الدولة':'City in same country'}</button><button type="button" class="feature-action" id="addCountryDestination">＋ ${copy?'دولة أخرى':'Another country'}</button></div><small class="form-field-error" data-error="destinations"></small></section><section class="feature-card"><div class="step-label">02</div><h3>${copy?'من المسافر؟':'Who is traveling?'}</h3><div class="traveler-grid"><label>${copy?'بالغون':'Adults'}<input id="newTripAdults" data-field="adults" type="number" min="1" max="20" value="1"><small class="form-field-error" data-error="adults"></small></label><label>${copy?'أطفال':'Children'}<input id="newTripChildren" data-field="children" type="number" min="0" max="20" value="0"><small class="form-field-error" data-error="children"></small></label><label>${copy?'رضع':'Infants'}<input id="newTripInfants" data-field="infants" type="number" min="0" max="10" value="0"><small class="form-field-error" data-error="infants"></small></label></div><p class="traveler-note">${copy?'تفاصيل البالغين تساعد النموذج على تحسين الاقتراحات، وهي اختيارية.':'Adult details help personalize prototype suggestions and are optional.'}</p><div class="form-split"><label>${copy?'نساء بالغات':'Adult women'}<input id="newTripWomen" data-field="gender" type="number" min="0" max="20" value="0"></label><label>${copy?'رجال بالغون':'Adult men'}<input id="newTripMen" data-field="gender" type="number" min="0" max="20" value="0"></label></div><small class="form-field-error" data-error="gender"></small></section><section class="feature-card trip-details-card"><div class="step-label">03</div><h3>${copy?'تفاصيل الرحلة':'Trip details'}</h3><div class="trip-details-grid"><label>${copy?'عدد الأيام':'Number of days'}<input id="newTripDays" data-field="days" type="number" min="1" max="30" value="5"><small class="form-field-error" data-error="days"></small></label><label>${copy?'العملة':'Currency'}<select id="newTripCurrency">${options}</select></label><label>${copy?'الميزانية':'Budget'}<input id="newTripBudget" data-field="budget" type="number" min="0" placeholder="1500"><small class="form-field-error" data-error="budget"></small></label></div><p class="form-help">${copy?'يمكنك تعديل الميزانية وإضافة المصروفات لاحقًا.':'You can edit the budget and add expenses later.'}</p></section><div class="form-actions"><button type="button" class="feature-action" data-cancel-create>${copy?'إلغاء':'Cancel'}</button><button class="primary" id="createTripSubmit" type="submit">${copy?'أنشئ خطتي':'Create my plan'} →</button></div><div id="createError" class="form-error" role="alert"></div></form>`;
  } else if (view === 'planner') {
    body = `<div class="feature-card planner-card"><h3>${copy?'ما الذي يهمك في هذه الرحلة؟':'What matters on this trip?'}</h3><p>${copy?'اختَر ما يناسبك، وسينعكس الاختيار على اقتراح اليوم الأول.':'Choose your interests. They shape the suggested first day.'}</p><div class="interest-list">${interests.map(item=>`<button class="interest ${tripData().interests.includes(item.id)?'chosen':''}" data-interest="${item.id}" aria-pressed="${tripData().interests.includes(item.id)}">${copy?item.ar:item.en}</button>`).join('')}</div><button class="primary" data-generate-plan>${copy?'✨ أنشئ خطة مبدئية':'✨ Generate a starter plan'}</button></div><div class="feature-grid"><article class="feature-card"><small>${copy?'الوجهات':'Destinations'}</small><h3>${escapeHtml(destinationNames())}</h3></article><article class="feature-card"><small>${copy?'مدة الرحلة':'Trip length'}</small><h3>${trip().days} ${copy?'أيام':'days'}</h3></article><article class="feature-card"><small>${copy?'الميزانية':'Budget'}</small><h3>${formatMoney(trip().budget)}</h3></article></div>`;
  } else if (view === 'explore') {
    const places = prototypeStops(trip()).map(stop => [stop.icon, stop.name, stop.detail]);
    body = `<div class="feature-grid">${places.map(([icon,name,desc])=>`<article class="feature-card"><span>${icon}</span><h3>${name}</h3><p>${desc}</p><button class="feature-action" data-save-place="${escapeHtml(name)}">${copy?'♡　احفظ المكان':'♡　Save place'}</button></article>`).join('')}</div>`;
  } else if (view === 'saved') {
    body = `<div class="feature-card">${tripData().saved.length ? tripData().saved.map((name,i)=>`<div class="feature-row"><span>📍　${escapeHtml(name)}</span><button class="feature-action" aria-label="${copy?'إزالة ':'Remove '}${escapeHtml(name)}" data-remove-saved="${i}">${copy?'إزالة':'Remove'}</button></div>`).join('') : `<p>${copy?'لا توجد أماكن محفوظة بعد. استكشف الوجهة وأضف ما يعجبك.':'No saved places yet. Explore and save a few.'}</p>`}</div>`;
  } else if (view === 'budget') {
    const spent = trip().spent, total = trip().budget;
    const options = currencies.map(([code, label]) => `<option value="${code}" ${trip().currency === code ? 'selected' : ''}>${label}</option>`).join('');
    body = `<div class="feature-card" style="margin-bottom:14px"><div class="feature-row"><label for="currencySelect">${t('currencyLabel')}</label><select id="currencySelect" class="currency-select">${options}</select></div></div><div class="feature-grid"><article class="feature-card"><small>${copy?'الميزانية المحددة':'Planned budget'}</small><h3>${formatMoney(total)}</h3></article><article class="feature-card"><small>${copy?'المصروف':'Spent'}</small><h3>${formatMoney(spent)}</h3></article><article class="feature-card"><small>${copy?'المتبقي':'Remaining'}</small><h3>${formatMoney(Math.max(0,total-spent))}</h3></article></div><div class="feature-grid" style="margin-top:14px"><article class="feature-card"><h3>${copy?'مصروفاتك':'Your expenses'}</h3>${tripData().expenses.length ? tripData().expenses.map((expense,index)=>`<div class="feature-row"><span>${escapeHtml(expense.name)}<br><small>${formatMoney(expense.amount)}</small></span><button class="feature-action" data-remove-expense="${index}">${copy?'حذف':'Remove'}</button></div>`).join('') : `<p>${copy?'لا توجد مصروفات بعد.':'No expenses yet.'}</p>`}</article><article class="feature-card"><h3>${copy?'أضف مصروفًا':'Add an expense'}</h3><div class="feature-form"><input id="expenseName" aria-label="${copy?'وصف المصروف':'Expense description'}" placeholder="${copy?'الوصف':'Description'}"><input id="expenseAmount" aria-label="${copy?'مبلغ المصروف':'Expense amount'}" type="number" min="0" placeholder="${copy?'المبلغ':'Amount'}"><button id="addExpense" aria-label="${copy?'إضافة مصروف':'Add expense'}">＋</button></div></article></div>`;
  } else if (view === 'organizer') {
    body = `<div class="feature-grid"><article class="feature-card"><h3>${copy?'قائمة التجهيز':'Packing checklist'}</h3><div>${tripData().checklist.map((item,i)=>`<div class="feature-row"><label><input type="checkbox" data-check="${i}" ${tripData().checkedItems[i]?'checked':''}>　${escapeHtml(item)}</label><button class="feature-action" aria-label="${copy?'حذف ':'Remove '}${escapeHtml(item)}" data-remove-check="${i}">${copy?'حذف':'Remove'}</button></div>`).join('')}</div><div class="feature-form"><input id="checkItem" aria-label="${copy?'عنصر جديد':'New item'}" placeholder="${copy?'أضف عنصرًا':'Add an item'}"><button id="addCheck" aria-label="${copy?'إضافة عنصر':'Add item'}">＋</button></div></article><article class="feature-card"><h3>${copy?'ملاحظات الرحلة':'Trip notes'}</h3><textarea id="tripNotes" aria-label="${copy?'ملاحظات الرحلة':'Trip notes'}" rows="7" style="width:100%;border:1px solid var(--line);border-radius:10px;padding:10px">${escapeHtml(tripData().notes)}</textarea><small>${copy?'تُحفظ تلقائيًا ضمن هذه الرحلة.':'Saved within this trip.'}</small><button class="feature-action" data-bookings-view>${copy?'الحجوزات والوثائق ←':'Bookings & documents →'}</button></article></div>`;
  } else if (view === 'suggestions') {
    const current = tripData();
    const list = [
      {icon:'🗓️', name:copy?'خفّف البرنامج في اليوم الأول':'Keep day one lighter', detail:copy?`ابدأ بثلاث محطات قريبة في ${trip().country}.`:`Start with three nearby stops in ${trip().country}.`, stop:prototypeStops(trip())[0]},
      {icon:'🍽️', name:copy?'أضف تجربة طعام محلي':'Add a local food stop', detail:copy?'ضعها قرب منتصف اليوم لتقليل التنقل.':'Place it around midday to reduce travel time.', stop:{time:'13:00',name:copy?`تجربة طعام محلي في ${trip().country}`:`Local food in ${trip().country}`,detail:copy?'اقتراح تجريبي':'Prototype suggestion',length:copy?'ساعة':'1 hour',icon:'🍽️'}},
      {icon:'💸', name:copy?'احجز 15% للطوارئ':'Reserve 15% for flexibility', detail:copy?`يعادل تقريبًا ${formatMoney(Math.round(trip().budget*.15))}.`:`That is about ${formatMoney(Math.round(trip().budget*.15))}.`}
    ];
    body = `<div class="suggestion-list">${list.map((item,index)=>`<article class="feature-card suggestion-card"><div class="suggestion-icon">${item.icon}</div><div><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.detail)}</p></div>${item.stop ? `<button class="feature-action" data-apply-suggestion="${index}">${copy?'أضف للبرنامج':'Add to plan'}</button>` : `<button class="feature-action" data-adjust-budget>${copy?'تطبيق':'Apply'}</button>`}</article>`).join('')}</div>`;
  } else if (view === 'profile') {
    const nationalities = copy ? ['سوريا','الإمارات','السعودية','الأردن','لبنان','مصر','العراق','فلسطين','أخرى'] : ['Syria','United Arab Emirates','Saudi Arabia','Jordan','Lebanon','Egypt','Iraq','Palestine','Other'];
    const weatherOptions = copy ? ['مشمس ودافئ','معتدل','بارد','ماطر'] : ['Sunny & warm','Mild','Cold','Rainy'];
    const dietaryOptions = copy ? ['حلال','صحي','نباتي','فيغن','خالي من الغلوتين','بدون تفضيل'] : ['Halal','Healthy','Vegetarian','Vegan','Gluten-free','No preference'];
    const transportOptions = copy ? ['نقل عام','تاكسي','سائق خاص','تأجير سيارة','مشي'] : ['Public transit','Taxi','Private driver','Rental car','Walking'];
    const tripTypeOptions = copy ? ['دينية','طبيعة','مغامرات','سهرات ليلية','ثقافية','استرخاء وشواطئ','تسوق','عائلية'] : ['Religious','Nature','Adventure','Nightlife','Cultural','Relaxation & beaches','Shopping','Family'];
    body = `<form id="profileForm" class="create-form" novalidate><section class="feature-card"><div class="step-label">01</div><h3>${copy?'الاسم':'Name'}</h3><label>${copy?'كيف نُناديك؟':'What should we call you?'}<input id="profileName" value="${escapeHtml(state.profile.name || '')}" required></label></section><section class="feature-card"><div class="step-label">02</div><h3>${copy?'الجنسية':'Nationality'}</h3><label>${copy?'اختر الجنسية':'Select nationality'}<select id="profileNationality"><option value="">${copy?'اختر من القائمة':'Choose from list'}</option>${nationalities.map(item=>`<option value="${item}" ${state.profile.nationality===item?'selected':''}>${item}</option>`).join('')}</select></label><p class="form-help">${copy?'تُستخدم لاحقًا لتخصيص متطلبات التأشيرة والمعلومات العملية.':'Used later to tailor visa and practical travel guidance.'}</p></section><section class="feature-card"><div class="step-label">03</div><h3>${copy?'الطقس المفضّل':'Preferred weather'}</h3><p class="form-help">${copy?'اختياري — يمكنك اختيار أكثر من خيار.':'Optional — choose more than one option.'}</p><div class="weather-choices">${weatherOptions.map(item=>`<label class="weather-choice"><input type="checkbox" name="weatherPreference" value="${item}" ${state.profile.weatherPreferences.includes(item)?'checked':''}><span>${item}</span></label>`).join('')}</div><p class="form-help">${copy?'يساعد لاحقًا في اقتراح الوجهات والأنشطة المناسبة.':'Helps tailor future destination and activity suggestions.'}</p></section><div class="form-actions"><button class="primary" type="submit">${copy?'حفظ الملف':'Save profile'}</button></div><p id="profileError" class="form-error" role="alert"></p></form>`;
    const preferenceChips = (name, options, selected) => `<div class="preference-choices">${options.map(item=>`<label class="preference-choice"><input type="checkbox" name="${name}" value="${item}" ${selected.includes(item)?'checked':''}><span>${item}</span></label>`).join('')}</div>`;
    const emergencyMessage = state.profile.emergencyMessage || defaultEmergencyMessage();
    const emergencyActions = state.profile.emergencyEmail ? `<div class="emergency-actions"><button type="button" class="primary" id="sendEmergencyWithLocation">📍 ${copy?'افتح رسالة الطوارئ مع موقعي الحالي':'Open emergency email with my current location'}</button><button type="button" class="feature-action" id="openPreparedEmergencyEmail">✉ ${copy?'فتح الرسالة بدون موقع':'Open without location'}</button></div><p id="emergencyLocationStatus" class="form-help">${copy?'سيطلب المتصفح إذن الموقع عند الضغط، ولا تُحفظ الإحداثيات داخل التطبيق.':'Your browser will ask for location permission. Coordinates are not saved in the app.'}</p>` : `<p class="form-help">${copy?'أضف إيميلًا ثم احفظ الملف لتفعيل إرسال الموقع في رسالة الطوارئ.':'Add an email and save the profile to enable sending your location.'}</p>`;
    const extraPreferences = `<section class="feature-card"><div class="step-label">04</div><h3>${copy?'تفضيلات الأكل':'Food preferences'}</h3><p class="form-help">${copy?'اختياري — اختر ما يناسبك.':'Optional — choose what suits you.'}</p>${preferenceChips('dietaryPreference', dietaryOptions, state.profile.dietaryPreferences)}<p class="form-help">${copy?'تساعدنا في اقتراح المطاعم المناسبة.':'Helps us suggest suitable restaurants.'}</p></section><section class="feature-card"><div class="step-label">05</div><h3>${copy?'طريقة المواصلات':'Getting around'}</h3><p class="form-help">${copy?'اختياري — اختر وسائل التنقل التي تفضّلها.':'Optional — choose your preferred ways to travel.'}</p>${preferenceChips('transportPreference', transportOptions, state.profile.transportPreferences)}<p class="form-help">${copy?'تؤثر لاحقًا على اقتراحات البرنامج والتنقل.':'Will shape future itinerary and transit suggestions.'}</p></section><section class="feature-card"><div class="step-label">06</div><h3>${copy?'نوع الرحلات المفضّل':'Favorite trip styles'}</h3><p class="form-help">${copy?'اختياري — اختر أكثر من نوع.':'Optional — choose more than one style.'}</p>${preferenceChips('tripType', tripTypeOptions, state.profile.tripTypes)}<p class="form-help">${copy?'يساعد لاحقًا في تخصيص المدن والأنشطة المقترحة.':'Helps personalize future cities and activities.'}</p></section><section class="feature-card emergency-card"><div class="step-label">07</div><h3>${copy?'جهة اتصال للطوارئ':'Emergency contact'}</h3><label>${copy?'رقم الطوارئ':'Emergency phone'}<input id="emergencyPhone" type="tel" value="${escapeHtml(state.profile.emergencyPhone)}" placeholder="+971 50 000 0000"></label><label>${copy?'إيميل الطوارئ':'Emergency email'}<input id="emergencyEmail" type="email" value="${escapeHtml(state.profile.emergencyEmail)}" placeholder="contact@example.com"></label><label>${copy?'نص رسالة الطوارئ الجاهز':'Prepared emergency message'}<textarea id="emergencyMessage" rows="6">${escapeHtml(emergencyMessage)}</textarea></label>${emergencyActions}</section>`;
    body = body.replace('<div class="form-actions">', `${extraPreferences}<div class="form-actions">`);
  } else if (view === 'bookings') {
    body = `<div class="feature-grid"><article class="feature-card"><h3>${copy?'حجوزات الرحلة':'Trip bookings'}</h3>${tripData().bookings.length ? tripData().bookings.map((b,i)=>`<div class="feature-row"><span>${b.icon}　<strong>${escapeHtml(b.name)}</strong><br><small>${escapeHtml(b.type)} · ${escapeHtml(b.date)}</small></span><button class="feature-action" data-remove-booking="${i}">${copy?'حذف':'Remove'}</button></div>`).join('') : `<p>${copy?'لا توجد حجوزات مضافة.':'No bookings added yet.'}</p>`}<div class="feature-form"><input id="bookingName" placeholder="${copy?'اسم الحجز':'Booking name'}"><button id="addBooking">＋</button></div></article><article class="feature-card"><h3>${copy?'وثائق الرحلة':'Travel documents'}</h3>${tripData().documents.map((d,i)=>`<div class="feature-row"><span>📄　${escapeHtml(d.name)}<br><small>${escapeHtml(d.type)}</small></span><button class="feature-action" data-remove-document="${i}">${copy?'حذف':'Remove'}</button></div>`).join('')}<div class="feature-form"><input id="documentName" placeholder="${copy?'مثال: تذكرة الطيران.pdf':'Example: flight-ticket.pdf'}"><button id="addDocument">＋</button></div><small>${copy?'يحفظ النموذج اسم الوثيقة فقط.':'Prototype saves document names only.'}</small></article></div>`;
  } else if (view === 'settings') {
    body = `<div class="feature-grid"><article class="feature-card"><h3>${copy?'اللغة والمظهر':'Language & appearance'}</h3><div class="feature-row"><span>${copy?'لغة الواجهة':'Interface language'}</span><button class="feature-action" data-language-toggle>${copy?'تغيير اللغة':'Switch language'}</button></div><div class="feature-row"><span>${copy?'المظهر الداكن':'Dark appearance'}</span><button class="feature-action" data-theme-toggle>${copy?'تبديل المظهر':'Toggle theme'}</button></div></article><article class="feature-card"><h3>${copy?'بيانات النموذج':'Prototype data'}</h3><p>${copy?'كل البيانات محفوظة على هذا الجهاز فقط.':'All data is saved on this device only.'}</p><button class="feature-action danger" data-reset-prototype>${copy?'إعادة ضبط البيانات':'Reset local data'}</button></article></div>`;
  } else {
    body = `<div class="feature-card"><div class="chat-log" id="chatLog" aria-live="polite">${tripData().chat.map(message=>`<div class="chat-bubble ${message.role==='user'?'user':''}">${escapeHtml(message.text)}</div>`).join('') || `<div class="chat-bubble">${copy?'أقدر أساعدك بأفكار للبرنامج وترتيب المحطات. الاقتراحات هنا تجريبية ولا تعتمد على بيانات مباشرة.':'I can help brainstorm an itinerary. Suggestions here are examples and do not use live travel data.'}</div>`}</div><form class="feature-form" id="chatForm"><input id="chatInput" aria-label="${copy?'سؤال لمساعد الرحلة':'Question for trip assistant'}" placeholder="${copy?'اكتب سؤالك عن الرحلة…':'Ask about your trip…'}"><button>${copy?'إرسال':'Send'}</button></form></div>`;
  }
  $('#featureView').innerHTML = head + body;
  wireFeatureActions();
}
function wireFeatureActions() {
  $('#addDestination')?.addEventListener('click', () => { $('#newTripDestinations').insertAdjacentHTML('beforeend', destinationRowHtml('', '', true, false)); wireDestinationRemoval(); });
  $('#addCountryDestination')?.addEventListener('click', () => { $('#newTripDestinations').insertAdjacentHTML('beforeend', destinationRowHtml('', '', true, true)); wireDestinationRemoval(); });
  wireDestinationRemoval();
  $('#aiFillTrip')?.addEventListener('click', () => {
    const brief = $('#aiBrief').value.trim(); if (!brief) { $('#aiReview').textContent = state.language === 'ar' ? 'اكتب وصفًا قصيرًا لرحلتك أولًا.' : 'Write a short trip description first.'; $('#aiReview').hidden = false; return; }
    const copy = state.language === 'ar'; const days = brief.match(/(\d+)\s*(?:أيام|يوم|days?|day)/i); const budget = brief.match(/(?:ميزانية|budget)[^\d]*(\d+)/i) || brief.match(/(\d+)\s*(?:\$|دولار|usd)/i);
    const cityMatches = [{city:'روما',country:'إيطاليا',keys:['روما','rome']},{city:'فلورنسا',country:'إيطاليا',keys:['فلورنسا','florence']},{city:'طوكيو',country:'اليابان',keys:['طوكيو','tokyo']},{city:'دبي',country:'الإمارات',keys:['دبي','dubai']},{city:'باريس',country:'فرنسا',keys:['باريس','paris']},{city:'إسطنبول',country:'تركيا',keys:['اسطنبول','إسطنبول','istanbul']}].filter(item => item.keys.some(key => brief.toLowerCase().includes(key)));
    if (days) $('#newTripDays').value = Math.min(30, Number(days[1])); if (budget) $('#newTripBudget').value = budget[1];
    if (/عائل|family/i.test(brief)) { $('#newTripAdults').value = '2'; $('#newTripChildren').value = '1'; }
    if (cityMatches.length) { $('#newTripDestinations').innerHTML = cityMatches.map((item,index) => destinationRowHtml(item.city,item.country,index>0,index===0 || item.country !== cityMatches[index - 1].country)).join(''); wireDestinationRemoval(); if (!$('#newTripName').value) $('#newTripName').value = copy ? `رحلة ${cityMatches.map(item=>item.city).join(' و')}` : `${cityMatches.map(item=>item.city).join(' & ')} trip`; }
    const review = $('#aiReview'); review.textContent = copy ? 'المساعد ملأ البيانات المبدئية. عدّل أي حقل إن أردت، ثم اضغط «موافق وأنشئ الرحلة».' : 'AI filled a starter plan. Edit any field if needed, then approve and create the trip.'; review.hidden = false;
    $('#createTripSubmit').textContent = copy ? 'موافق وأنشئ الرحلة' : 'Approve & create trip';
  });
  $('#profileForm')?.addEventListener('submit', event => { event.preventDefault(); const name=$('#profileName').value.trim(), nationality=$('#profileNationality').value, weatherPreferences=[...document.querySelectorAll('input[name="weatherPreference"]:checked')].map(input=>input.value), dietaryPreferences=[...document.querySelectorAll('input[name="dietaryPreference"]:checked')].map(input=>input.value), transportPreferences=[...document.querySelectorAll('input[name="transportPreference"]:checked')].map(input=>input.value), tripTypes=[...document.querySelectorAll('input[name="tripType"]:checked')].map(input=>input.value), emergencyPhone=$('#emergencyPhone').value.trim(), emergencyEmail=$('#emergencyEmail').value.trim(), emergencyMessage=$('#emergencyMessage').value.trim(); const error=$('#profileError'); if(!name || !nationality){error.textContent=state.language==='ar'?'أدخل الاسم واختر الجنسية.':'Enter your name and choose a nationality.';return;} state.profile={name,nationality,weatherPreferences,dietaryPreferences,transportPreferences,tripTypes,emergencyPhone,emergencyEmail,emergencyMessage};save();translate();showView('profile');showToast(state.language==='ar'?'تم حفظ ملفك الشخصي.':'Profile saved.'); });
  const openEmergencyMail = (message) => { const subject = state.language==='ar'?'رسالة طوارئ من Travel Companion':'Emergency message from Travel Companion'; window.location.href = `mailto:${encodeURIComponent(state.profile.emergencyEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`; };
  $('#openPreparedEmergencyEmail')?.addEventListener('click', () => openEmergencyMail($('#emergencyMessage').value.trim() || defaultEmergencyMessage()));
  $('#sendEmergencyWithLocation')?.addEventListener('click', () => { const status=$('#emergencyLocationStatus'), baseMessage=$('#emergencyMessage').value.trim() || defaultEmergencyMessage(); if (!navigator.geolocation) { status.textContent=state.language==='ar'?'المتصفح لا يدعم تحديد الموقع.':'Your browser does not support location.'; return; } status.textContent=state.language==='ar'?'جارٍ الحصول على موقعك الحالي…':'Getting your current location…'; navigator.geolocation.getCurrentPosition(position => { const {latitude,longitude,accuracy}=position.coords; const locationLink=`https://www.google.com/maps?q=${latitude},${longitude}`; const locationLine=state.language==='ar'?`\n\nموقعي الحالي على الخريطة: ${locationLink}\nدقة الموقع التقريبية: ${Math.round(accuracy)} متر.`:`\n\nMy current map location: ${locationLink}\nApproximate accuracy: ${Math.round(accuracy)} m.`; status.textContent=state.language==='ar'?'تمت إضافة الموقع إلى الرسالة وفتح تطبيق البريد.':'Location was added and your mail app is opening.'; openEmergencyMail(`${baseMessage}${locationLine}`); }, () => { status.textContent=state.language==='ar'?'لم يتم السماح بالموقع أو تعذر الوصول إليه. يمكنك فتح الرسالة بدون موقع.':'Location was unavailable or not permitted. You can open the email without it.'; }, {enableHighAccuracy:true,timeout:12000,maximumAge:60000}); });
  document.querySelectorAll('[data-apply-suggestion]').forEach(button => button.addEventListener('click', () => { const index=Number(button.dataset.applySuggestion); const ideas=prototypeStops(trip()); const stop=index===0?ideas[0]:{time:'13:00',name:state.language==='ar'?`تجربة طعام محلي في ${trip().country}`:`Local food in ${trip().country}`,detail:state.language==='ar'?'اقتراح تجريبي':'Prototype suggestion',length:state.language==='ar'?'ساعة':'1 hour',icon:'🍽️'}; trip().stops[0] ||= []; if(!trip().stops[0].some(item=>item.name===stop.name)) trip().stops[0].push(stop); save();showToast(state.language==='ar'?'تمت إضافة الاقتراح لليوم الأول.':'Suggestion added to day one.');showView('home');renderStops(); }));
  document.querySelectorAll('[data-adjust-budget]').forEach(button => button.addEventListener('click', () => { const reserve=Math.round(trip().budget*.15); showToast(state.language==='ar'?`احجز ${formatMoney(reserve)} كاحتياطي.`:`Keep ${formatMoney(reserve)} as a buffer.`); }));
  document.querySelectorAll('[data-bookings-view]').forEach(button => button.addEventListener('click', () => showView('bookings')));
  document.querySelectorAll('[data-interest]').forEach(button => button.addEventListener('click', () => { const value = button.dataset.interest; const selected = tripData().interests; const index = selected.indexOf(value); index === -1 ? selected.push(value) : selected.splice(index, 1); save(); showView('planner'); }));
  document.querySelectorAll('[data-generate-plan]').forEach(button => button.addEventListener('click', () => { const current = trip(); current.stops[0] = prototypeStops(current); save(); selectedDay = 0; renderStops(); showToast(state.language === 'ar' ? 'تم إنشاء خطة مبدئية مرتبطة بوجهتك واهتماماتك.' : 'Starter plan created from your destination and interests.'); showView('home'); }));
  $('#addBooking')?.addEventListener('click', () => { const name = $('#bookingName').value.trim(); if (!name) return; tripData().bookings.push({type:state.language==='ar'?'حجز':'Booking',name,date:state.language==='ar'?'قيد التأكيد':'To confirm',icon:'✦'}); save(); showView('bookings'); });
  $('#addDocument')?.addEventListener('click', () => { const name = $('#documentName').value.trim(); if (!name) return; tripData().documents.push({name,type:name.includes('.') ? name.split('.').pop().toUpperCase() : 'DOC'}); save(); showView('bookings'); });
  document.querySelectorAll('[data-remove-booking]').forEach(button => button.addEventListener('click', () => { const index=Number(button.dataset.removeBooking); confirmAction({title:state.language==='ar'?'حذف الحجز؟':'Remove booking?',description:state.language==='ar'?'يمكنك إضافته مجددًا لاحقًا.':'You can add it again later.',onConfirm:()=>{tripData().bookings.splice(index,1);save();showView('bookings');}}); }));
  document.querySelectorAll('[data-remove-document]').forEach(button => button.addEventListener('click', () => { const index=Number(button.dataset.removeDocument); confirmAction({title:state.language==='ar'?'حذف الوثيقة؟':'Remove document?',description:state.language==='ar'?'سيُحذف اسم الوثيقة من هذه الرحلة.':'The document name will be removed from this trip.',onConfirm:()=>{tripData().documents.splice(index,1);save();showView('bookings');}}); }));
  document.querySelectorAll('[data-language-toggle]').forEach(button => button.addEventListener('click', () => { state.language = state.language === 'ar' ? 'en' : 'ar'; save(); translate(); }));
  document.querySelectorAll('[data-theme-toggle]').forEach(button => button.addEventListener('click', () => { state.preferences.theme = state.preferences.theme === 'dark' ? 'system' : 'dark'; document.documentElement.dataset.theme = state.preferences.theme; save(); showView('settings'); }));
  document.querySelectorAll('[data-reset-prototype]').forEach(button => button.addEventListener('click', () => { confirmAction({title:state.language==='ar'?'إعادة ضبط البيانات؟':'Reset prototype data?',description:state.language==='ar'?'سيتم حذف البيانات المخزنة على هذا الجهاز فقط.':'This clears data stored on this device only.',onConfirm:()=>{localStorage.removeItem(STORAGE_KEY);location.reload();}}); }));
  document.querySelectorAll('[data-open-trip]').forEach(button => button.addEventListener('click', () => { state.activeTrip = Number(button.dataset.openTrip); selectedDay = 0; save(); translate(); showView('home'); }));
  document.querySelectorAll('[data-create-view]').forEach(button => button.addEventListener('click', () => showView('create')));
  document.querySelectorAll('[data-cancel-create]').forEach(button => button.addEventListener('click', () => showView('trips')));
  $('#createTripForm')?.addEventListener('submit', event => {
    event.preventDefault();
    const copy = state.language === 'ar';
    const name = $('#newTripName').value.trim();
    let lastCountry = '';
    const destinations = [...document.querySelectorAll('[data-destination-row]')].map((row,index) => { const city = row.querySelector('[data-destination-city]').value.trim(); const countryInput = row.querySelector('[data-destination-country]'); const country = countryInput ? countryInput.value.trim() : lastCountry; if (countryInput && country) lastCountry = country; return {id:`destination-${Date.now()}-${index}`,city,country,order:index + 1}; }).filter(destination => destination.city || destination.country);
    const days = Number($('#newTripDays').value), adults = Number($('#newTripAdults').value), children = Number($('#newTripChildren').value), infants = Number($('#newTripInfants').value), women = Number($('#newTripWomen').value), men = Number($('#newTripMen').value), budget = Number($('#newTripBudget').value), currency = $('#newTripCurrency').value;
    const errors = {};
    if (!name) errors.name = copy ? 'اكتب اسمًا للرحلة.' : 'Add a name for the trip.';
    if (!destinations.length || destinations.some(destination => !destination.city || !destination.country)) errors.destinations = copy ? 'أضف مدينة ودولة لكل وجهة.' : 'Add a city and country for every destination.';
    if (!Number.isFinite(adults) || adults < 1) errors.adults = copy ? 'يجب أن يكون هناك بالغ واحد على الأقل.' : 'At least one adult is required.';
    if (!Number.isFinite(children) || children < 0) errors.children = copy ? 'أدخل عددًا صحيحًا للأطفال.' : 'Enter a valid number of children.';
    if (!Number.isFinite(infants) || infants < 0) errors.infants = copy ? 'أدخل عددًا صحيحًا للرضع.' : 'Enter a valid number of infants.';
    if (women < 0 || men < 0 || women + men > adults) errors.gender = copy ? 'عدد النساء والرجال لا يمكن أن يتجاوز عدد البالغين.' : 'Women and men cannot exceed the number of adults.';
    if (!Number.isFinite(days) || days < 1 || days > 30) errors.days = copy ? 'اختر عدد أيام بين 1 و30.' : 'Choose between 1 and 30 days.';
    if (!Number.isFinite(budget) || budget < 0) errors.budget = copy ? 'أدخل ميزانية صحيحة بقيمة صفر أو أكثر.' : 'Enter a valid budget of zero or more.';
    document.querySelectorAll('[data-error]').forEach(item => item.textContent = '');
    document.querySelectorAll('[data-field]').forEach(item => item.classList.remove('input-invalid'));
    Object.entries(errors).forEach(([field, message]) => { const fieldError = document.querySelector(`[data-error="${field}"]`); if (fieldError) fieldError.textContent = message; document.querySelectorAll(`[data-field="${field}"]`).forEach(input => input.classList.add('input-invalid')); });
    const error = $('#createError');
    if (Object.keys(errors).length) { error.innerHTML = `<strong>${copy?'راجع البيانات التالية:':'Please review the following:'}</strong><ul>${Object.values(errors).map(message=>`<li>${escapeHtml(message)}</li>`).join('')}</ul>`; error.classList.add('show'); document.querySelector('.input-invalid')?.focus(); return; }
    error.textContent = ''; error.classList.remove('show');
    const primaryDestination = destinations[0];
    state.trips.push({ id:`trip-${Date.now()}`, name, country:primaryDestination.country, destinations, currency, days: Math.min(30, days), travelers:{adults,children,infants,women,men}, budget, spent: 0, stops: {}, saved: [], checklist: [], checkedItems: [], notes: '', chat: [], bookings: [], documents: [], expenses: [], interests: [] });
    state.activeTrip = state.trips.length - 1; selectedDay = 0; save(); translate(); showView('home'); showToast(state.language === 'ar' ? 'تم إنشاء رحلتك. أضف أماكنك أو استكشف اقتراحاتنا.' : 'Trip created. Add your places or explore suggestions.');
  });
  document.querySelectorAll('[data-save-place]').forEach(button => button.addEventListener('click', () => { const name=button.dataset.savePlace; if(!tripData().saved.includes(name)) { tripData().saved.push(name); showToast(state.language==='ar'?'تم حفظ المكان.':'Place saved.'); } save(); showView(activeView); }));
  document.querySelectorAll('[data-remove-saved]').forEach(button => button.addEventListener('click', () => { const index=Number(button.dataset.removeSaved); confirmAction({title:state.language==='ar'?'إزالة المكان؟':'Remove place?',description:state.language==='ar'?'يمكنك حفظه مجددًا من الاستكشاف.':'You can save it again from Explore.',onConfirm:()=>{tripData().saved.splice(index,1);save();showView(activeView);showToast(state.language==='ar'?'تمت إزالة المكان.':'Place removed.');}}); }));
  $('#addExpense')?.addEventListener('click', () => { const amount=Number($('#expenseAmount').value), name=$('#expenseName').value.trim(); if(amount>0 && name){tripData().expenses.push({name,amount});trip().spent+=amount;save();showView('budget');showToast(state.language==='ar'?'تمت إضافة المصروف.':'Expense added.');} else showToast(state.language==='ar'?'أدخل الوصف ومبلغًا أكبر من صفر.':'Enter a description and an amount greater than zero.'); });
  document.querySelectorAll('[data-remove-expense]').forEach(button => button.addEventListener('click', () => { const index=Number(button.dataset.removeExpense), expense=tripData().expenses[index]; if(!expense) return; trip().spent=Math.max(0,trip().spent-expense.amount); tripData().expenses.splice(index,1); save(); showView('budget'); renderBudget(); }));
  $('#currencySelect')?.addEventListener('change', event => { trip().currency = event.target.value; save(); showView('budget'); renderBudget(); showToast(state.language==='ar'?'تم تحديث العملة.':'Currency updated.'); });
  $('#addCheck')?.addEventListener('click', () => { const item=$('#checkItem').value.trim();if(item){tripData().checklist.push(item);save();showView('organizer');showToast(state.language==='ar'?'تمت إضافة العنصر.':'Item added.');} });
  document.querySelectorAll('[data-check]').forEach(input=>input.addEventListener('change',()=>{tripData().checkedItems[Number(input.dataset.check)]=input.checked;save();}));
  document.querySelectorAll('[data-remove-check]').forEach(button=>button.addEventListener('click',()=>{const index=Number(button.dataset.removeCheck);confirmAction({title:state.language==='ar'?'حذف العنصر؟':'Delete item?',description:state.language==='ar'?'سيُحذف من قائمة هذه الرحلة.':'It will be removed from this trip checklist.',onConfirm:()=>{tripData().checklist.splice(index,1);tripData().checkedItems.splice(index,1);save();showView('organizer');showToast(state.language==='ar'?'تم حذف العنصر.':'Item deleted.');}});}));
  $('#tripNotes')?.addEventListener('input', event => { tripData().notes=event.target.value;save(); });
  $('#chatForm')?.addEventListener('submit', event => { event.preventDefault(); const input=$('#chatInput'), button=event.currentTarget.querySelector('button'), text=input.value.trim();if(!text)return;button.disabled=true;tripData().chat.push({role:'user',text});tripData().chat.push({role:'assistant',text:state.language==='ar'?'اقتراح تجريبي: وزّع الأماكن القريبة من بعضها في اليوم نفسه، واترك وقتًا مرنًا للتنقل.':'Example idea: group nearby places on the same day and leave flexible time for transit.'});save();showView('assistant'); });
}

$('#addStop').addEventListener('click', () => {
  openModal({title:state.language==='ar'?'أضف محطة':'Add a stop',description:state.language==='ar'?'أضف مكانًا إلى اليوم المحدد في برنامجك.':'Add a place to the selected day in your itinerary.',fields:[{name:'name',label:state.language==='ar'?'اسم المكان':'Place name',required:true},{name:'time',label:state.language==='ar'?'الوقت':'Time',type:'time',value:'17:00',required:true}],submitLabel:state.language==='ar'?'أضف للبرنامج':'Add to itinerary',onSubmit:values=>{if(!values.name.trim())return false;const current=trip();current.stops[selectedDay] ||= [];current.stops[selectedDay].push({time:values.time,name:values.name.trim(),detail:t('addDetail'),length:state.language==='ar'?'قابلة للتعديل':'Editable',icon:'📍'});save();renderStops();showToast(state.language==='ar'?'تمت إضافة المحطة.':'Stop added.');}});
});
$('#newTrip').addEventListener('click', () => showView('create'));
$('#exportTreasureMap').addEventListener('click', exportTreasureMap);
$('#editBudget').addEventListener('click', event => {
  event.preventDefault();
  openModal({title:state.language==='ar'?'تعديل الميزانية':'Edit budget',description:state.language==='ar'?'يمكنك تحديث الميزانية في أي وقت.':'You can update your budget at any time.',fields:[{name:'budget',label:state.language==='ar'?'الميزانية':'Budget',type:'number',value:String(trip().budget),min:0,required:true}],submitLabel:state.language==='ar'?'حفظ الميزانية':'Save budget',onSubmit:values=>{const budget=Number(values.budget);if(!Number.isFinite(budget)||budget<0)return false;trip().budget=budget;save();renderBudget();showToast(state.language==='ar'?'تم تحديث الميزانية.':'Budget updated.');}});
});
$('.more').addEventListener('click', () => showView('planner'));
$('.railbottom').addEventListener('click', () => showView('settings'));
$('#profileButton').addEventListener('click', () => showView('profile'));
$('#suggestionsButton').addEventListener('click', () => showView('suggestions'));
$('#langBtn').addEventListener('click', () => { state.language = state.language === 'ar' ? 'en' : 'ar'; save(); translate(); });
document.querySelectorAll('.day').forEach(button => button.addEventListener('click', () => { selectedDay = Number(button.dataset.day); document.querySelector('.day.active')?.classList.remove('active'); button.classList.add('active'); renderStops(); }));
// Keep trip content and budget dynamic when switching between Arabic and English.
$('.tripname h2').id = 'tripTitle'; $('.tripname small').id = 'tripMeta';
const desktopViews=['home','trips','explore','saved','budget','organizer'];
const mobileViews=['home','explore','create','saved','settings'];
document.querySelectorAll('.railnav .iconbtn').forEach((button,i)=>{button.dataset.view=desktopViews[i]||'home';button.addEventListener('click',()=>showView(button.dataset.view));});
document.querySelectorAll('.mobilemenu button').forEach((button,i)=>{button.dataset.view=mobileViews[i]||'home';button.addEventListener('click',()=>showView(button.dataset.view));});
const assistantNav=document.createElement('button');assistantNav.className='iconbtn';assistantNav.title='مساعد الرحلة';assistantNav.textContent='✧';assistantNav.dataset.view='assistant';assistantNav.addEventListener('click',()=>showView('assistant'));document.querySelector('.railnav').append(assistantNav);
document.documentElement.dataset.theme = state.preferences.theme || 'system';
translate();
