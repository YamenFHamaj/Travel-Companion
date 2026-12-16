import { DemoGeographicMapProvider } from './js/geographic/demo-geographic-map-provider.js';
import { ItineraryController } from './js/itinerary/itinerary-controller.js';
import { TreasureMapExporter } from './js/visual/treasure-map-exporter.js';
import { localGuideHtml, wireLocalGuide } from './js/local-guide.js';
import { analyzeTrip } from './js/intelligence/trip-analyzer.js';
import { scoreTrip } from './js/intelligence/trip-scoring-engine.js';
import { ItineraryManager } from './js/intelligence/itinerary-manager.js';
import { generateReplanSuggestions, applyReplanSuggestion } from './js/intelligence/smart-replanning-engine.js';
import { allocateDays, buildSmartPlan } from './js/intelligence/smart-plan-generator.js';
import { TripRepository } from './js/repositories/trip-repository.js';
import { ItinerarySyncService } from './js/services/itinerary-sync-service.js';
import { createTripExport, expensesCsv, itineraryCsv, printableTripHtml, validateTripImport } from './js/export/trip-export-service.js';
import { DEFAULT_CATEGORIES, addBudgetExpense, duplicateBudgetExpense, getBudgetAlerts, getBudgetSummary, getCategoryBreakdown, getDailyBudget, migrateBudget, removeBudgetExpense, setBudgetCategory, setEmergencyReserve } from './js/budget/budget-service.js';
import { requestBudgetEstimate } from './js/budget/budget-estimator.js';
import { TASK_CATEGORIES, addOrganizerTask, migrateOrganizer, organizerSuggestions, organizerSummary, removeOrganizerTask, setPaymentInfo, updateOrganizerTask } from './js/organizer/organizer-service.js';
import { applyIcon, icon } from './js/ui/icons.js';
import { PRICING_PACKAGES } from './js/monetization/pricing-config.js';
import { activateTripWithPass, migrateTripEntitlement, migrateWallet, purchaseDemo, walletSummary } from './js/monetization/trip-pass-service.js';
import { I18n } from './js/i18n/i18n-core.js';
import { bundledResources } from './js/i18n/bundled-resources.js';

const APP_VERSION = '1.20.27';
export const i18n = new I18n({defaults:bundledResources});
void i18n.initialize();
const itineraryManager = new ItineraryManager();

// Front end prototype data is kept in the browser. Replace this store with API calls later.
const STORAGE_KEY = 'travel-companion.prototype.v1';
const FIRST_RUN_BACKUP_KEY = `${STORAGE_KEY}.first-run-backup`;
const FRESH_START_RELEASE = '1.19.3';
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
const COUNTRY_CODES='AF,AL,DZ,AD,AO,AG,AR,AM,AU,AT,AZ,BS,BH,BD,BB,BY,BE,BZ,BJ,BT,BO,BA,BW,BR,BN,BG,BF,BI,CV,KH,CM,CA,CF,TD,CL,CN,CO,KM,CG,CD,CR,CI,HR,CU,CY,CZ,DK,DJ,DM,DO,EC,EG,SV,GQ,ER,EE,SZ,ET,FJ,FI,FR,GA,GM,GE,DE,GH,GR,GD,GT,GN,GW,GY,HT,HN,HU,IS,IN,ID,IR,IQ,IE,IL,IT,JM,JP,JO,KZ,KE,KI,KP,KR,KW,KG,LA,LV,LB,LS,LR,LY,LI,LT,LU,MG,MW,MY,MV,ML,MT,MH,MR,MU,MX,FM,MD,MC,MN,ME,MA,MZ,MM,NA,NR,NP,NL,NZ,NI,NE,NG,MK,NO,OM,PK,PW,PA,PG,PY,PE,PH,PL,PT,QA,RO,RU,RW,KN,LC,VC,WS,SM,ST,SA,SN,RS,SC,SL,SG,SK,SI,SB,SO,ZA,SS,ES,LK,SD,SR,SE,CH,SY,TJ,TZ,TH,TL,TG,TO,TT,TN,TR,TM,TV,UG,UA,AE,GB,US,UY,UZ,VU,VA,VE,VN,YE,ZM,ZW'.split(',');
let referenceCountries = [], referenceCurrencies = [], travelGuides = [], travelGuidesTripId = null;
const countryFlag=code=>String.fromCodePoint(...[...code].map(letter=>127397+letter.charCodeAt(0)));
const countryName=code=>new Intl.DisplayNames([state.language==='ar'?'ar':'en'],{type:'region'}).of(code);
const countryOptions=(selected='')=>{const countries=referenceCountries.length?referenceCountries:COUNTRY_CODES.map(code=>({code,name:countryName(code),currencyCode:'USD'}));return `<option value="">${state.language==='ar'?'اختر الدولة':'Select country'}</option>${countries.map(item=>`<option value="${item.code}" data-country-name="${escapeHtml(item.name)}" ${item.code===selected?'selected':''}>${escapeHtml(item.name)}</option>`).join('')}`;};
const currencyOptions=()=>{const items=referenceCurrencies.length?referenceCurrencies:currencies.map(([code,label])=>({code,name:label,symbol:'',unitsPerUsd:code==='USD'?1:null}));return items.map(item=>`<option value="${item.code}" dir="ltr">${item.code} · ${escapeHtml(item.name)}${item.symbol?` · ${escapeHtml(item.symbol)}`:''}${item.unitsPerUsd?` · 1 USD ≈ ${Number(item.unitsPerUsd).toLocaleString('en-US')} ${item.code}`:''}</option>`).join('');};
const translations = {
  ar: { greeting: 'صباح الخير، يامن', heading: 'خطّط لرحلتك القادمة ✨', subheading: 'كل تفاصيل رحلتك، مرتّبة في مكان واحد.', newTrip: 'رحلة جديدة', itinerary: 'برنامج الرحلة', addStop: '＋　أضف محطة للبرنامج', budget: 'ميزانية الرحلة', edit: 'تعديل الميزانية ←', tip: 'اقتراح لرحلتك', saved: 'أماكن محفوظة', weather: 'طقس معتدل', left: 'متبقي', places: 'محطات اليوم', addDetail: 'أضفتها للتو · قابلة للتعديل', tripPrompt: 'إلى أين ستكون رحلتك؟', daysPrompt: 'كم يومًا؟', budgetPrompt: 'ما ميزانية الرحلة؟', currencyPrompt: 'اختر رمز العملة: USD, AED, SAR, EUR, GBP, JPY, TRY', currencyLabel: 'العملة المفضلة', stopPrompt: 'ما المكان الذي تريد إضافته؟', empty: 'لا توجد محطات لهذا اليوم بعد.', created: 'تم إنشاء الرحلة وحفظها على هذا الجهاز.', lang: 'EN' },
  en: { greeting: 'Good morning, Yamen', heading: 'Plan your next trip ✨', subheading: 'All your trip details, organized in one place.', newTrip: 'New trip', itinerary: 'Your itinerary', addStop: '＋　Add a stop', budget: 'Trip budget', edit: 'Edit budget ←', tip: 'A tip for your trip', saved: 'Saved places', weather: 'Mild weather', left: 'Remaining', places: 'Stops today', addDetail: 'Just added · editable', tripPrompt: 'Where are you going?', daysPrompt: 'How many days?', budgetPrompt: 'What is your trip budget?', currencyPrompt: 'Choose a currency code: USD, AED, SAR, EUR, GBP, JPY, TRY', currencyLabel: 'Preferred currency', stopPrompt: 'What place would you like to add?', empty: 'No stops planned for this day yet.', created: 'Trip created and saved on this device.', lang: 'عربي' }
};
const tripRepository = new TripRepository({key:STORAGE_KEY});
let state = tripRepository.load();
if (state && state.freshStartRelease !== FRESH_START_RELEASE) {
  localStorage.setItem(FIRST_RUN_BACKUP_KEY, JSON.stringify(state));
  state = null;
}
if (!state || !Array.isArray(state.trips) || !state.trips.length) {
  state = { freshStartRelease:FRESH_START_RELEASE, language: 'ar', activeTrip: 0, firstRun: true, profile: {name:'', nationality:''}, preferences: {theme:'system'}, trips: [{ id:'new-trip-draft', name:'', country:'', destinations:[], currency:'USD', startDate:'', days:1, travelers:{adults:1,children:0,infants:0,women:0,men:0}, budget:0, spent:0, stops:{}, saved:[], checklist:[], checkedItems:[], notes:'', chat:[], bookings:[], documents:[], expenses:[], interests:[] }] };
}
state.profile ||= {name:'يامن', nationality:'', weatherPreferences:[], dietaryPreferences:[], transportPreferences:[], tripTypes:[], emergencyPhone:'', emergencyEmail:'', emergencyMessage:'', timeFormat:'24'}; state.profile.weatherPreferences ||= state.profile.weatherPreference ? [state.profile.weatherPreference] : []; state.profile.dietaryPreferences ||= []; state.profile.transportPreferences ||= []; state.profile.tripTypes ||= []; state.profile.emergencyPhone ||= ''; state.profile.emergencyEmail ||= ''; state.profile.emergencyMessage ||= ''; state.profile.timeFormat ||= '24'; delete state.profile.weatherPreference; state.preferences ||= {theme:'system'};
state.localGuide ||= {destination:'',bookmarks:[]}; state.localGuide.bookmarks ||= [];
state.replanning ||= {profile:'balanced',dismissed:[]}; state.replanning.dismissed ||= [];
state.budgetEstimates ||= {};
state.wallet = migrateWallet(state.wallet);
const legacyInterestIds = { 'طعام':'food', 'ثقافة':'culture', 'طبيعة':'nature', 'تسوق':'shopping', 'ليل':'nightlife', 'عائلات':'family', 'Food':'food', 'Culture':'culture', 'Nature':'nature', 'Shopping':'shopping', 'Nightlife':'nightlife', 'Family':'family' };
state.trips.forEach((item, index) => {
  migrateTripEntitlement(item);
  item.currency ||= 'USD';
  item.startDate ||= '';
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
  migrateBudget(item);
  migrateOrganizer(item);
});
// Older prototype versions stored an Armenia showcase trip in localStorage.
// It must never be treated as a real user trip or take precedence after login.
const legacyDemoIndex = state.trips.findIndex(item => item.id === 'yerevan-demo');
if (legacyDemoIndex >= 0) {
  state.trips.splice(legacyDemoIndex, 1);
  if (!state.trips.length) {
    state.trips.push({id:'new-trip-draft', name:'', country:'', destinations:[], currency:'USD', startDate:'', days:1, travelers:{adults:1,children:0,infants:0,women:0,men:0}, budget:0, spent:0, stops:{}, saved:[], checklist:[], checkedItems:[], notes:'', chat:[], bookings:[], documents:[], expenses:[], interests:[]});
    state.firstRun = true;
  }
  state.activeTrip = Math.min(state.activeTrip, state.trips.length - 1);
  save();
}
const geographicMapProvider = new DemoGeographicMapProvider();
const itineraryController = new ItineraryController();
const treasureMapExporter = new TreasureMapExporter();
let selectedDay = 0, activeMapDestination = 0, activeMapStop = null, exportTripIndex = state.activeTrip;
const $ = (selector) => document.querySelector(selector);
let itinerarySync = null; // assigned once the API helpers below exist
const save = () => {
  const saved = tripRepository.save(state);
  // Sync problems must never break local saving.
  try { itinerarySync?.schedule(state.trips?.[state.activeTrip]); } catch (error) { console.error('Itinerary sync scheduling failed', error); }
  return saved;
};
const AUTH_STORAGE_KEY = 'travel-companion.auth';
const countryCodes = {Syria:'SY','سوريا':'SY','United Arab Emirates':'AE','الإمارات':'AE','Saudi Arabia':'SA','السعودية':'SA',Jordan:'JO','الأردن':'JO',Lebanon:'LB','لبنان':'LB',Egypt:'EG','مصر':'EG',Iraq:'IQ','العراق':'IQ',Palestine:'PS','فلسطين':'PS',Armenia:'AM','أرمينيا':'AM'};
const countryCode = value => countryCodes[value] || 'AE';
const countryLabel = code => ({SY:state.language==='ar'?'سوريا':'Syria',AE:state.language==='ar'?'الإمارات':'United Arab Emirates',SA:state.language==='ar'?'السعودية':'Saudi Arabia',JO:state.language==='ar'?'الأردن':'Jordan',LB:state.language==='ar'?'لبنان':'Lebanon',EG:state.language==='ar'?'مصر':'Egypt',IQ:state.language==='ar'?'العراق':'Iraq',PS:state.language==='ar'?'فلسطين':'Palestine',AM:state.language==='ar'?'أرمينيا':'Armenia'})[String(code || '').toUpperCase()] || code || '';
const authSession = () => { try { return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || 'null'); } catch { return null; } };
const refreshAccessToken = async () => {
  const current = authSession();
  if (!current?.refreshToken) return null;
  const response = await fetch('/api/v1/auth/refresh', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({refreshToken:current.refreshToken})});
  if (!response.ok) return null;
  const refreshed = await response.json();
  const session = {accessToken:refreshed.accessToken,refreshToken:refreshed.refreshToken,user:refreshed.user || current.user,expiresAt:refreshed.accessTokenExpiresAtUtc};
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  return session;
};
const apiFetch = async (path, options = {}) => {
  let session = authSession();
  if (!session?.accessToken) throw new Error('AUTH_REQUIRED');
  const send = activeSession => fetch(`/api/v1/${path}`, { ...options, headers: {'Content-Type':'application/json', Authorization:`Bearer ${activeSession.accessToken}`, ...(options.headers || {})} });
  let response = await send(session);
  if (response.status === 401 && !options.skipRefresh) {
    const refreshed = await refreshAccessToken();
    if (refreshed) { session = refreshed; response = await send(session); }
  }
  return response;
};
const apiRequest = async (path, options = {}) => {
  const response = await apiFetch(path, options);
  if (!response.ok) throw new Error(`API_${response.status}`);
  return response.status === 204 ? null : response.json();
};
const publicApiRequest = async path => { const response=await fetch(`/api/v1/${path}`); if(!response.ok) throw new Error(`API_${response.status}`); return response.json(); };
const isAdminSession = () => ['Admin','SuperAdmin'].includes(authSession()?.user?.role);
const refreshAuthenticatedUser = async () => {
  const session = authSession();
  if (!session?.accessToken) { syncAdminNavigation(); return null; }
  try {
    const user = await apiRequest('auth/me');
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({...session, user}));
    syncAdminNavigation();
    return user;
  } catch {
    // A failed refresh must never reveal admin controls.
    syncAdminNavigation();
    return null;
  }
};
let borderAssessment = null, borderAssessmentTripId = null;
/* Route & border alerts: built automatically from official sources whenever the trip's countries change. */
const ADVISORY_LEVELS = {
  whole: {tone:'critical', ar:'تنصح الخارجية البريطانية بعدم السفر إلى كامل البلد', en:'The UK FCDO advises against all travel to the whole country'},
  'whole-essential': {tone:'warning', ar:'تنصح الخارجية البريطانية بعدم السفر إلا للضرورة إلى كامل البلد', en:'The UK FCDO advises against all but essential travel to the whole country'},
  parts: {tone:'warning', ar:'تنصح الخارجية البريطانية بعدم السفر إلى مناطق محددة', en:'The UK FCDO advises against all travel to some areas'},
  'parts-essential': {tone:'caution', ar:'تنصح الخارجية البريطانية بعدم السفر إلا للضرورة إلى مناطق محددة', en:'The UK FCDO advises against all but essential travel to some areas'},
  none: {tone:'ok', ar:'لا توجد نصيحة رسمية بتجنب السفر', en:'No official advice against travel'}
};
const ADVISORY_SECTIONS = {'warnings-and-insurance':['المناطق التي يُنصح بتجنبها','Areas to avoid'], 'safety-and-security':['الأمن والسلامة','Safety and security'], 'local-laws-and-customs':['القوانين والعادات المحلية','Local laws and customs'], 'entry-requirements':['شروط الدخول','Entry requirements'], health:['الصحة','Health']};
const ENTRY_STATUSES = {visa_free:['دخول بدون تأشيرة','Visa-free entry'], e_visa:['تأشيرة إلكترونية قبل السفر','e-Visa before travel'], visa_on_arrival:['تأشيرة عند الوصول','Visa on arrival'], visa_required:['تأشيرة مسبقة مطلوبة','Visa required in advance'], eta_required:['تصريح سفر إلكتروني (ETA) مطلوب','Electronic travel authorisation (ETA) required'], special_arrangement:['ترتيبات دخول خاصة','Special entry arrangements'], visa_banned:['الدخول غير مسموح لحاملي جوازك','Entry not permitted for your passport']};
const advisoryRequests = new Map();
const loadAdvisory = code => { if (!advisoryRequests.has(code)) advisoryRequests.set(code, publicApiRequest(`reference/countries/${encodeURIComponent(code)}/advisory`).catch(error => { advisoryRequests.delete(code); return String(error?.message) === 'API_404' ? {missing:true} : null; })); return advisoryRequests.get(code); };
const loadEntryRequirement = async code => { try { return await apiRequest(`countries/${encodeURIComponent(code)}/travel-requirements`); } catch (error) { return {failed:true, needsNationality:String(error?.message).includes('400')}; } };
const tripCountryCodes = current => [...new Set((current?.destinations || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0)).map(item => item.countryCode).filter(Boolean))];
const borderKey = current => `${current?.id}|${(current?.destinations || []).map(item => `${item.countryCode}:${item.city}`).join(',')}|${authSession()?.accessToken ? 'in' : 'out'}`;
/** Areas named in the FCDO warnings section ("• Haret Hraik"), for a short list under the level. */
const advisoryAreas = advisory => (advisory?.sections?.find(section => section.slug === 'warnings-and-insurance')?.text || '').split('\n').filter(line => line.startsWith('• ')).map(line => line.slice(2)).slice(0, 8);
async function loadBorderAssessment() {
  const current = trip(), key = borderKey(current);
  const codes = tripCountryCodes(current), signedIn = Boolean(authSession()?.accessToken);
  const countries = await Promise.all(codes.map(async code => ({code, advisory: await loadAdvisory(code), entry: signedIn ? await loadEntryRequirement(code) : null})));
  if (borderKey(trip()) !== key) return; // the trip changed while loading; the newer call renders
  const ordered = (current.destinations || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
  const crossings = ordered.slice(1).map((item, index) => [ordered[index], item]).filter(([from, to]) => from.countryCode && to.countryCode && from.countryCode !== to.countryCode).map(([from, to]) => ({from: from.countryCode, to: to.countryCode}));
  borderAssessment = {countries, crossings};
  borderAssessmentTripId = key;
  renderBorderAlerts();
  // Keep the server's own crossing record in step; nothing waits for it.
  if (current.serverId && signedIn && crossings.length) apiRequest(`trips/${current.serverId}/border-assessment/refresh`, {method:'POST'}).catch(() => {});
}
function borderCountryHtml(item, ar) {
  const name = escapeHtml(countryName(item.code) || item.code);
  const level = item.advisory?.level ? ADVISORY_LEVELS[item.advisory.level] || ADVISORY_LEVELS.none : null;
  const advisoryLine = level ? `<p class="advisory-level" data-tone="${level.tone}">${ar ? level.ar : level.en}</p>` : `<p class="border-note">${item.advisory?.missing ? (ar ? 'لا تنشر الخارجية البريطانية نصيحة لهذا البلد.' : 'The UK FCDO publishes no advice for this country.') : (ar ? 'تعذر تحميل النصيحة الرسمية الآن؛ ستُحدَّث تلقائيًا.' : 'Official advice could not be loaded now; it will update automatically.')}</p>`;
  const areas = advisoryAreas(item.advisory);
  const areaList = areas.length ? `<details class="advisory-areas"><summary>${ar ? `المناطق المذكورة (${areas.length})` : `Areas named (${areas.length})`}</summary><ul dir="ltr">${areas.map(area => `<li>${escapeHtml(area)}</li>`).join('')}</ul></details>` : '';
  let entry = '';
  if (item.entry?.needsNationality) entry = `<p class="border-note">🛂 ${ar ? 'أضف جنسيتك في الملف الشخصي لنعرض شروط الدخول.' : 'Add your nationality in your profile to see entry requirements.'}</p>`;
  else if (item.entry && !item.entry.failed) {
    const own = item.entry.nationalityCode && item.entry.nationalityCode === item.code;
    const label = own ? [ 'أنت مواطن في هذا البلد', 'You are a citizen of this country'] : ENTRY_STATUSES[item.entry.status];
    entry = label ? `<p class="entry-status" data-status="${escapeHtml(item.entry.status)}">🛂 ${ar ? label[0] : label[1]}${item.entry.sourceUrl && !own ? ` · <a href="${escapeHtml(item.entry.sourceUrl)}" target="_blank" rel="noopener">${ar ? 'المصدر الحكومي' : 'Government source'} ↗</a>` : ''}</p>` : `<p class="border-note">🛂 ${ar ? 'لا تتوفر بيانات دخول لجنسيتك؛ راجع سفارة البلد.' : 'No entry data for your nationality; check with the embassy.'}</p>`;
  }
  const source = item.advisory?.sourceUrl ? `<a class="border-alert__source" href="${escapeHtml(item.advisory.sourceUrl)}" target="_blank" rel="noopener">${ar ? 'النصيحة الرسمية كاملة' : 'Full official advice'} ↗</a>` : '';
  return `<article class="border-alert" data-severity="${level?.tone || 'unknown'}"><div class="border-alert__top"><b>${name}</b></div>${advisoryLine}${areaList}${entry}<div class="border-alert__actions">${source}</div></article>`;
}
function renderBorderAlerts() {
  const container = $('#borderAlertsSection'); if (!container) return;
  const current = trip(), ar = state.language === 'ar';
  if (!tripCountryCodes(current).length) { container.hidden = true; return; }
  container.hidden = false;
  const header = `<div class="border-alerts__header"><div><h3>${ar?'تنبيهات الطريق والحدود':'Route & border alerts'}</h3><p>${ar?'تتحدّث تلقائيًا من النصائح الرسمية للسفر وبيانات التأشيرات كلما تغيّرت وجهات الرحلة.':'Updated automatically from official travel advice and visa data whenever the trip’s destinations change.'}</p></div></div>`;
  if (borderAssessmentTripId !== borderKey(current)) {
    container.innerHTML = `<article class="feature-card">${header}<p class="border-note">⏳ ${ar?'جارٍ جلب أحدث النصائح الرسمية…':'Fetching the latest official advice…'}</p></article>`;
    void loadBorderAssessment();
    return;
  }
  const {countries = [], crossings = []} = borderAssessment || {};
  const crossingHtml = crossings.length
    ? `<div class="border-crossings">${crossings.map(crossing => `<span class="border-crossing">🛃 ${escapeHtml(countryName(crossing.from) || crossing.from)} ← ${escapeHtml(countryName(crossing.to) || crossing.to)}</span>`).join('')}</div><p class="border-note">${ar?'تأكد من أن المعبر البري مفتوح ومن ساعات عمله قبل الانطلاق؛ لا يوجد مصدر رسمي حي لحالة المعابر.':'Confirm that the land crossing is open and its hours before setting off; no live official source covers crossings.'}</p>`
    : `<p class="border-note">${ar?'لا تعبر هذه الرحلة حدودًا دولية.':'This trip does not cross an international border.'}</p>`;
  const credit = `<p class="map-attribution">${ar?'المصدر: وزارة الخارجية البريطانية (FCDO)، رخصة الحكومة المفتوحة 3.0؛ التأشيرات: Visa Map':'Sources: UK FCDO travel advice, Open Government Licence v3.0; visas: Visa Map'}</p>`;
  container.innerHTML = `<article class="feature-card">${header}${crossingHtml}<div class="border-alerts__list">${countries.map(item => borderCountryHtml(item, ar)).join('')}</div>${credit}</article>`;
}
const adminDashboardHtml = (copy, overview, workers, jobs, countries) => {
  const stat = (label,value) => `<article class="feature-card"><small>${label}</small><h3>${value}</h3></article>`;
  const formatDate = value => value ? new Intl.DateTimeFormat(copy?'ar':'en',{dateStyle:'medium',timeStyle:'short'}).format(new Date(value)) : '—';
  return `<section class="feature-grid admin-kpis">${stat(copy?'الدول المدعومة':'Supported countries',overview.totalCountries)}${stat(copy?'دلائل حديثة':'Fresh guides',overview.countriesWithGuide - overview.outdatedGuides)}${stat(copy?'عمليات اليوم':'Jobs today',overview.totalJobsToday)}${stat(copy?'نجاح اليوم':'Success rate',`${overview.successRate}%`)}${stat(copy?'عمّال نشطون':'Active workers',overview.activeWorkers)}</section><section class="feature-grid"><article class="feature-card"><div class="cardtitle"><h3>${copy?'حالة العمّال':'Worker status'}</h3></div>${workers.length?workers.map(worker=>`<div class="feature-row"><span><strong>${escapeHtml(worker.name)}</strong><br><small>${escapeHtml(worker.status)} · ${escapeHtml(worker.lastActivity||'—')}</small></span><small>${formatDate(worker.lastHeartbeatAtUtc)}</small></div>`).join(''):`<p>${copy?'لا توجد نبضات مسجلة بعد.':'No heartbeat has been recorded yet.'}</p>`}</article><article class="feature-card"><div class="cardtitle"><h3>${copy?'آخر عمليات التحديث':'Recent refresh jobs'}</h3><small>${jobs.total} ${copy?'إجمالي':'total'}</small></div>${jobs.items.length?jobs.items.map(job=>`<div class="feature-row"><span><strong>${escapeHtml(job.jobType)}</strong><br><small>${escapeHtml(job.provider)} · ${escapeHtml(job.status)}${job.errorMessage?` · ${escapeHtml(job.errorMessage)}`:''}</small></span><small>${formatDate(job.createdAtUtc)}</small></div>`).join(''):`<p>${copy?'لا توجد عمليات بعد.':'No jobs yet.'}</p>`}</article></section><section class="feature-card"><div class="cardtitle"><h3>${copy?'تغطية بيانات الدول':'Country data coverage'}</h3><small>${countries.total} ${copy?'دولة':'countries'}</small></div>${countries.items.length?countries.items.map(country=>`<div class="feature-row"><span><strong>${countryFlag(country.code)} ${escapeHtml(country.name)}</strong><br><small>${escapeHtml(country.code)} · ${country.cityCount} ${copy?'مدينة':'cities'} · ${escapeHtml(country.freshness)}</small></span><small>${formatDate(country.guideUpdatedAtUtc)}</small></div>`).join(''):`<p>${copy?'لا توجد بيانات دول بعد.':'No countries yet.'}</p>`}</section>`;
};
const analyticsCsv = (activity, copy) => {
  const heading = copy ? ['الوقت UTC','نوع الحدث','نوع العنصر','معرف العنصر','معرف المستخدم'] : ['UTC time','Event type','Entity type','Entity id','User id'];
  const quote = value => `"${String(value ?? '').replaceAll('"','""')}"`;
  return [heading,...activity.items.map(item=>[item.occurredAtUtc,item.eventType,item.entityType,item.entityId,item.userId])].map(row=>row.map(quote).join(',')).join('\n');
};
const analyticsDashboardHtml = (copy, analytics, trends, destinations, activity, places) => {
  const number = value => new Intl.NumberFormat(copy?'ar':'en').format(value || 0);
  const percent = item => `${item.changePercent > 0 ? '+' : ''}${item.changePercent || 0}%`;
  const stat = (label,value,note='') => `<article class="feature-card analytics-stat"><small>${label}</small><h3>${value}</h3>${note?`<small>${note}</small>`:''}</article>`;
  const max = Math.max(1,...trends.flatMap(item=>[item.activeUsers,item.tripsCreated,item.registeredUsers]));
  const trendBars = trends.length ? `<div class="analytics-bars" aria-label="${copy?'اتجاه النشاط اليومي':'Daily activity trend'}">${trends.map(point=>`<div class="analytics-bar"><i style="height:${Math.max(3,Math.round(point.activeUsers/max*100))}%" title="${escapeHtml(String(point.date))}: ${number(point.activeUsers)}"></i><small>${String(point.date).slice(5)}</small></div>`).join('')}</div>` : `<p>${copy?'لا توجد أحداث ضمن الفترة المحددة بعد.':'No tracked events in this period yet.'}</p>`;
  const list = (items, render, empty) => items.length ? items.map(render).join('') : `<p>${empty}</p>`;
  const tracking = analytics.trackingStartedAtUtc ? (copy?`يبدأ تتبع النشاط من ${new Intl.DateTimeFormat('ar',{dateStyle:'medium'}).format(new Date(analytics.trackingStartedAtUtc))}.`:`Activity tracking began ${new Intl.DateTimeFormat('en',{dateStyle:'medium'}).format(new Date(analytics.trackingStartedAtUtc))}.`) : (copy?'لا يوجد تتبع نشاط حتى الآن؛ لن نعرض أرقاماً تقديرية.':'No activity has been tracked yet; no estimates are shown.');
  return `<section class="feature-card analytics-controls"><div><h3>${copy?'تحليلات الاستخدام':'Usage analytics'}</h3><p>${tracking}</p></div><label>${copy?'من':'From'}<input id="analyticsFrom" type="date" value="${analytics.period.startUtc.slice(0,10)}"></label><label>${copy?'إلى':'To'}<input id="analyticsTo" type="date" value="${analytics.period.endUtc.slice(0,10)}"></label><button class="feature-action" id="refreshAnalytics">${copy?'تحديث':'Refresh'}</button><button class="feature-action" id="exportAnalyticsCsv">${copy?'تصدير CSV':'Export CSV'}</button></section><section class="feature-grid admin-kpis">${stat(copy?'المستخدمون المسجلون':'Registered users',number(analytics.registeredUsers))}${stat('DAU',number(analytics.dailyActiveUsers.value),percent(analytics.dailyActiveUsers))}${stat('WAU',number(analytics.weeklyActiveUsers.value),percent(analytics.weeklyActiveUsers))}${stat('MAU',number(analytics.monthlyActiveUsers.value),percent(analytics.monthlyActiveUsers))}${stat(copy?'إجمالي الرحلات':'Total trips',number(analytics.totalTrips))}${stat(copy?'محطات البرنامج':'Itinerary stops',number(analytics.itineraryStops),copy?`متوسط ${analytics.averageStopsPerTrip} لكل رحلة`:`${analytics.averageStopsPerTrip} average per trip`)}</section><section class="feature-grid"><article class="feature-card"><div class="cardtitle"><h3>${copy?'اتجاه النشاط اليومي':'Daily activity trend'}</h3><small>${copy?'مستخدمون نشطون':'Active users'}</small></div>${trendBars}</article><article class="feature-card"><div class="cardtitle"><h3>${copy?'حالة الرحلات':'Trip state'}</h3></div><div class="feature-row"><span>${copy?'غير مصنفة':'Unclassified'}</span><strong>${number(analytics.tripStatus.unclassified)}</strong></div><p>${copy?'لا توجد حالة منشورة/مكتملة موثقة للرحلات القديمة، لذا لا يتم تخمينها.':'Legacy trips have no published/completed state, so no state is inferred.'}</p></article><article class="feature-card"><div class="cardtitle"><h3>${copy?'التفاعل':'Engagement'}</h3></div><div class="feature-row"><span>${copy?'أيام نشطة لكل مستخدم':'Active days per user'}</span><strong>${analytics.averageActiveDaysPerUser}</strong></div><div class="feature-row"><span>${copy?'مستخدمون عائدون':'Returning users'}</span><strong>${number(analytics.returningUsers)}</strong></div><div class="feature-row"><span>${copy?'أحداث الفترة':'Events in period'}</span><strong>${number(analytics.trackedEvents)}</strong></div></article></section><section class="feature-grid"><article class="feature-card"><div class="cardtitle"><h3>${copy?'أكثر الوجهات':'Top destinations'}</h3></div>${list(destinations,item=>`<div class="feature-row"><span>${countryFlag(item.countryCode)} <strong>${escapeHtml(item.cityName||item.countryName)}</strong><br><small>${escapeHtml(item.countryName)}</small></span><strong>${number(item.trips)}</strong></div>`,copy?'لا توجد وجهات في الفترة.':'No destinations in this period.')}</article><article class="feature-card"><div class="cardtitle"><h3>${copy?'الأماكن المضافة للبرنامج':'Places added to itineraries'}</h3></div>${list(places,item=>`<div class="feature-row"><span><strong>${escapeHtml(item.name)}</strong><br><small>${copy?'المحفوظة والزيارات تتطلب تتبعاً صريحاً.':'Saved and visited counts require explicit tracking.'}</small></span><strong>${number(item.addedToItinerary)}</strong></div>`,copy?'لا توجد محطات في الفترة.':'No itinerary stops in this period.')}</article><article class="feature-card"><div class="cardtitle"><h3>${copy?'نشاط حديث':'Recent activity'}</h3><small>${number(activity.total)} ${copy?'إجمالي':'total'}</small></div>${list(activity.items,item=>`<div class="feature-row"><span><strong>${escapeHtml(item.eventType)}</strong><br><small>${escapeHtml(item.entityType||'—')}</small></span><small>${new Intl.DateTimeFormat(copy?'ar':'en',{dateStyle:'short',timeStyle:'short'}).format(new Date(item.occurredAtUtc))}</small></div>`,copy?'لا يوجد نشاط موثق بعد.':'No tracked activity yet.')}</article></section>`;
};
async function loadAdminDashboard() {
  const target = $('#adminDashboardContent'); if (!target || !isAdminSession()) return;
  const copy = state.language === 'ar';
  try { const [overview,workers,jobs,countries,analytics,trends,destinations,activity,places] = await Promise.all([apiRequest('admin/dashboard/overview'),apiRequest('admin/workers'),apiRequest('admin/jobs?pageSize=8'),apiRequest(`admin/countries?language=${copy?'ar':'en'}&pageSize=12`),apiRequest('admin/analytics/overview'),apiRequest('admin/analytics/trends'),apiRequest(`admin/analytics/destinations?language=${copy?'ar':'en'}`),apiRequest('admin/analytics/activity?pageSize=12'),apiRequest('admin/analytics/places')]); if ($('#adminDashboardContent') === target) { target.innerHTML = analyticsDashboardHtml(copy,analytics,trends,destinations,activity,places) + adminDashboardHtml(copy,overview,workers,jobs,countries); target._analyticsActivity = activity; wireAnalyticsControls(target); } }
  catch { if ($('#adminDashboardContent') === target) target.innerHTML = `<section class="feature-card"><h3>${copy?'تعذر تحميل لوحة الإدارة':'Could not load the admin dashboard'}</h3><p>${copy?'أعد تسجيل الدخول بعد منح الدور Admin، وتأكد من نشر الـAPI مع migration الجديد.':'Sign in again after receiving the Admin role and deploy the API with the new migration.'}</p></section>`; }
}
function wireAnalyticsControls(target) {
  target.querySelector('#refreshAnalytics')?.addEventListener('click', async () => {
    const from=target.querySelector('#analyticsFrom')?.value, to=target.querySelector('#analyticsTo')?.value;
    if (!from || !to || from > to) { showToast(state.language==='ar'?'اختر فترة تاريخ صحيحة.':'Choose a valid date range.'); return; }
    const copy=state.language==='ar', query=`fromUtc=${encodeURIComponent(`${from}T00:00:00Z`)}&toUtc=${encodeURIComponent(`${to}T23:59:59Z`)}`;
    try {
      const [analytics,trends,destinations,activity,places] = await Promise.all([apiRequest(`admin/analytics/overview?${query}`),apiRequest(`admin/analytics/trends?${query}`),apiRequest(`admin/analytics/destinations?language=${copy?'ar':'en'}&${query}`),apiRequest(`admin/analytics/activity?${query}&pageSize=12`),apiRequest(`admin/analytics/places?${query}`)]);
      const analyticsRoot=$('#adminDashboardContent'); if (!analyticsRoot) return;
      const rest=[...analyticsRoot.children].slice(1).map(node=>node.outerHTML).join('');
      analyticsRoot.innerHTML=analyticsDashboardHtml(copy,analytics,trends,destinations,activity,places)+rest; analyticsRoot._analyticsActivity=activity; wireAnalyticsControls(analyticsRoot);
    } catch { showToast(copy?'تعذر تحديث التحليلات.':'Could not refresh analytics.'); }
  });
  target.querySelector('#exportAnalyticsCsv')?.addEventListener('click', () => {
    const csv=analyticsCsv(target._analyticsActivity || {items:[]},state.language==='ar');
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}), url=URL.createObjectURL(blob), link=document.createElement('a'); link.href=url; link.download='travel-companion-activity.csv'; link.click(); URL.revokeObjectURL(url);
  });
}
async function loadReferenceData() {
  try {
    const language=state.language==='ar'?'ar':'en';
    const [countries,currencyRates]=await Promise.all([publicApiRequest(`reference/countries?language=${language}`),publicApiRequest(`reference/currencies?language=${language}`)]);
    const locale=language==='ar'?'ar':'en'; const displayNames=new Intl.DisplayNames([locale],{type:'region'});
    referenceCountries=countries.map(country=>({...country,name:displayNames.of(country.code)||country.name})); referenceCurrencies=currencyRates;
    if (['create','profile'].includes(activeView)) showView(activeView);
  } catch { /* fall back to the bundled list while offline */ }
}
async function loadTravelGuides() {
  const current = trip();
  const codes = [...new Set((current?.destinations || []).map(item => item.countryCode).filter(Boolean))];
  if (!codes.length || travelGuidesTripId === current.id) return;
  try {
    const nationality = state.profile.apiProfile?.nationalityCode || countryCode(state.profile.nationality);
    travelGuides = await publicApiRequest(`reference/travel-guides?countryCodes=${encodeURIComponent(codes.join(','))}&nationalityCode=${encodeURIComponent(nationality)}&language=${state.language==='ar'?'ar':'en'}`);
    travelGuidesTripId = current.id;
    if (activeView === 'localGuide') showView('localGuide');
  } catch { travelGuides = []; }
}
const applyApiProfile = profile => {
  if (!profile) return;
  state.profile = {...state.profile,
    name:[profile.firstName,profile.lastName].filter(Boolean).join(' ').trim(),
    nationality:countryLabel(profile.nationalityCode), timeFormat:profile.timeFormat || '24',
    weatherPreferences:profile.weatherPreferences || [], dietaryPreferences:profile.dietaryPreferences || [],
    transportPreferences:profile.transportPreferences || [], tripTypes:profile.tripTypes || [],
    emergencyPhone:profile.emergencyWhatsApp || '', emergencyEmail:profile.emergencyEmail || '',
    emergencyMessage:profile.emergencyMessageTemplate || '',
    apiProfile:{id:profile.id,countryOfResidenceCode:profile.countryOfResidenceCode,preferredLanguage:profile.preferredLanguage,preferredCurrency:profile.preferredCurrency,marketingConsent:profile.marketingConsent,travelInterests:profile.travelInterests || [],preferredDestinations:profile.preferredDestinations || []}
  };
  save();
};
const syncProfileFromApi = async (profileId = authSession()?.user?.profileId) => {
  if (!profileId) return false;
  try { const [profile, options] = await Promise.all([apiRequest(`profiles/${profileId}`), apiRequest('profiles/options')]); applyApiProfile(profile); state.profile.apiProfile.options = options; save(); translate(); return true; }
  catch { return false; }
};
const profilePayload = profile => {
  const names = String(profile.name || '').trim().split(/\s+/); const firstName = names.shift() || 'Traveler'; const lastName = names.join(' ') || 'Companion';
  const meta = profile.apiProfile || {};
  return {firstName,lastName,countryOfResidenceCode:meta.countryOfResidenceCode || countryCode(profile.nationality),nationalityCode:countryCode(profile.nationality),preferredLanguage:meta.preferredLanguage || (state.language === 'ar' ? 'ar' : 'en'),preferredCurrency:meta.preferredCurrency || trip()?.currency || 'USD',timeFormat:profile.timeFormat || '24',marketingConsent:Boolean(meta.marketingConsent),emergencyWhatsApp:profile.emergencyPhone || null,emergencyEmail:profile.emergencyEmail || null,emergencyMessageTemplate:profile.emergencyMessage || null,travelInterests:meta.travelInterests || [],weatherPreferences:profile.weatherPreferences || [],dietaryPreferences:profile.dietaryPreferences || [],transportPreferences:profile.transportPreferences || [],tripTypes:profile.tripTypes || [],preferredDestinations:meta.preferredDestinations || []};
};
const syncProfileToApi = async () => {
  const profileId = authSession()?.user?.profileId || state.profile.apiProfile?.id;
  if (!profileId) return false;
  const updated = await apiRequest(`profiles/${profileId}`, {method:'PUT',body:JSON.stringify(profilePayload(state.profile))});
  applyApiProfile(updated); return true;
};
const localTripDefaults = {spent:0,stops:{},saved:[],checklist:[],checkedItems:[],notes:'',chat:[],bookings:[],documents:[],expenses:[],interests:[]};
const apiTripToState = (apiTrip, existing = {}) => {
  const destinations = (apiTrip.destinations || []).slice().sort((a,b) => a.order - b.order).map(destination => ({ id: destination.id, city: destination.cityName, country: countryName(destination.countryCode), countryCode: destination.countryCode, order: destination.order }));
  const mapped = {...localTripDefaults,...existing,id:apiTrip.id,serverId:apiTrip.id,name:apiTrip.name,country:destinations[0]?.country || '',destinations,currency:apiTrip.currencyCode,startDate:apiTrip.startDate || '',days:apiTrip.days,travelers:{adults:apiTrip.adults,children:apiTrip.children,infants:apiTrip.infants,women:apiTrip.women,men:apiTrip.men},budget:Number(apiTrip.budget)};
  migrateBudget(mapped);
  mapped.budgetData.baseCurrency = apiTrip.currencyCode;
  mapped.budgetData.totalBudget = Number(apiTrip.budget) || 0;
  mapped.budget = mapped.budgetData.totalBudget;
  return mapped;
};
const syncTripsFromApi = async () => {
  if (!authSession()?.accessToken) return false;
  try {
    const remoteTrips = await apiRequest('trips');
    const activeId = trip()?.serverId || trip()?.id;
    const byServerId = new Map(state.trips.filter(item => item.serverId).map(item => [item.serverId, item]));
    const isLegacyDemoTrip = item => item.id === 'yerevan-demo' || /^(رحلة أرمينيا|armenia trip)$/i.test(String(item.name || '').trim());
    const localOnly = state.trips.filter(item => item.id !== 'new-trip-draft' && !item.serverId && item.name?.trim() && !isLegacyDemoTrip(item));
    const hydrated = remoteTrips.map(apiTrip => apiTripToState(apiTrip, byServerId.get(apiTrip.id)));
    state.trips = [...hydrated, ...localOnly];
    if (!state.trips.length) state.trips = [{id:'new-trip-draft', name:'', country:'', destinations:[], currency:'USD', startDate:'', days:1, travelers:{adults:1,children:0,infants:0,women:0,men:0}, budget:0, ...localTripDefaults}];
    const selected = state.trips.findIndex(item => (item.serverId || item.id) === activeId);
    state.activeTrip = selected >= 0 ? selected : 0;
    state.firstRun = !hydrated.length;
    exportTripIndex = state.activeTrip;
    save(); translate();
    void itinerarySync?.load(state.trips[state.activeTrip]);
    return true;
  } catch { return false; }
};
let itinerarySyncNotice = null; // last status announced, so offline/error toasts are not repeated on every save
const announceItinerarySync = status => {
  const ar = state.language === 'ar';
  if (status === 'synced') { if (itinerarySyncNotice === 'offline' || itinerarySyncNotice === 'error') showToast(ar ? 'تمت مزامنة برنامج الرحلة مع حسابك.' : 'Your itinerary is synced to your account.'); itinerarySyncNotice = null; return; }
  if (status === itinerarySyncNotice) return;
  itinerarySyncNotice = status;
  if (status === 'offline') showToast(ar ? 'تعذر الوصول إلى الخادم؛ حُفظ البرنامج على هذا الجهاز وستتم مزامنته لاحقًا.' : 'Could not reach the server; the itinerary is saved on this device and will sync later.');
  else if (status === 'rejected') showToast(ar ? 'رفض الخادم بعض بيانات البرنامج؛ بقيت محفوظة على هذا الجهاز فقط.' : 'The server rejected part of the itinerary; it remains saved on this device only.');
  else showToast(ar ? 'تعذرت مزامنة البرنامج الآن؛ بقي محفوظًا على هذا الجهاز.' : 'The itinerary could not be synced right now; it remains saved on this device.');
};
const askItineraryConflict = (conflictTrip, currentVersion) => {
  const ar = state.language === 'ar';
  openModal({
    title: ar ? 'تغيّر البرنامج على جهاز آخر' : 'This itinerary was changed on another device',
    description: ar ? `برنامج «${conflictTrip.name}» على الخادم يختلف عن النسخة على هذا الجهاز. اختر النسخة التي تريد الاحتفاظ بها؛ الأخرى ستُستبدل.` : `The server copy of “${conflictTrip.name}” differs from this device. Choose which version to keep; the other will be replaced.`,
    fields: [{name:'choice', label: ar ? 'النسخة' : 'Version', type:'select', value:'server', options:[{value:'server', label: ar ? 'تحميل نسخة الخادم (تُفقد تعديلات هذا الجهاز)' : 'Load the server version (discard this device’s edits)'}, {value:'mine', label: ar ? 'الاحتفاظ بنسختي (استبدال نسخة الخادم)' : 'Keep mine (overwrite the server version)'}]}],
    submitLabel: ar ? 'تطبيق' : 'Apply',
    onSubmit: values => { void itinerarySync.resolveConflict(conflictTrip, values.choice === 'mine' ? 'mine' : 'server', currentVersion); }
  });
};
itinerarySync = new ItinerarySyncService({
  request: async (path, {method, body} = {}) => {
    const response = await apiFetch(path, {method, ...(body ? {body: JSON.stringify(body)} : {})});
    const text = await response.text();
    let parsed = null; try { parsed = text ? JSON.parse(text) : null; } catch { parsed = null; }
    return {status: response.status, body: parsed};
  },
  findTrip: serverId => state.trips.find(item => item.serverId === serverId) || null,
  canSync: () => Boolean(authSession()?.accessToken),
  onStatus: announceItinerarySync,
  onConflict: askItineraryConflict,
  onChange: (changedTrip, {stopsReplaced}) => {
    tripRepository.save(state);
    if (!stopsReplaced || changedTrip !== state.trips[state.activeTrip]) return;
    // The dashboard is drawn by renderTrip(); other itinerary views are rebuilt by showView().
    resetItinerarySelection(); renderTrip();
    if (['planner', 'intelligence'].includes(activeView)) showView(activeView);
  }
});
window.addEventListener('travel-authenticated', event => { void syncProfileFromApi(event.detail?.user?.profileId); void syncTripsFromApi(); void refreshAuthenticatedUser(); });
window.addEventListener('travel-guest', () => { state.profile={...state.profile,name:'',apiProfile:null}; save(); translate(); });
if (authSession()?.user?.profileId) { void syncProfileFromApi(); void syncTripsFromApi(); }
let deferredInstallPrompt = null;
function updateConnectionStatus() {
  const online = navigator.onLine;
  const status = $('#connectionStatus');
  if (status) { status.textContent = state.language === 'ar' ? (online ? '● متصل' : '● دون إنترنت') : (online ? '● Online' : '● Offline'); status.classList.toggle('offline', !online); }
  document.documentElement.dataset.connection = online ? 'online' : 'offline';
  if ($('#routeMapContent')) renderRouteMap();
}
function downloadText(filename, content, type = 'text/plain;charset=utf-8') { const blob = new Blob([content], {type}); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = filename; document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url); }
function exportTrip() { return state.trips[exportTripIndex] || trip(); }
function fileStem(item = trip()) { return (item.name || 'trip').trim().replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, '-').slice(0, 60) || 'trip'; }
function printTrip(item = trip()) { const popup = window.open('', '_blank'); if (!popup) { showToast(state.language === 'ar' ? 'اسمح بالنوافذ المنبثقة لطباعة الملخص.' : 'Allow pop-ups to print the summary.'); return; } popup.opener = null; popup.document.write(printableTripHtml(item, {language:state.language, profile:state.profile})); popup.document.close(); popup.addEventListener('load', () => popup.print(), {once:true}); }
window.addEventListener('online', () => { updateConnectionStatus(); void itinerarySync?.flush(state.trips); showToast(state.language === 'ar' ? 'عاد الاتصال بالإنترنت.' : 'You are back online.'); });
window.addEventListener('offline', () => { updateConnectionStatus(); showToast(state.language === 'ar' ? 'أنت الآن دون إنترنت؛ ستبقى تعديلاتك محفوظة محليًا.' : 'You are offline; your edits remain stored locally.'); });
window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); deferredInstallPrompt = event; const button = $('#installApp'); if (button) button.hidden = false; });
if ('serviceWorker' in navigator) window.addEventListener('load', () => {
  const isLocalDevelopment = ['localhost', '127.0.0.1'].includes(location.hostname);
  if (isLocalDevelopment) navigator.serviceWorker.getRegistrations().then(registrations => registrations.forEach(registration => registration.unregister()));
  else navigator.serviceWorker.register('./service-worker.js').catch(() => {});
});
window.addEventListener('travel-profile-updated', event => { state.profile={...state.profile,...event.detail}; save(); translate(); });
const trip = () => state.trips[state.activeTrip];
async function activateTrip(index) {
  const selected = state.trips[index];
  if (!selected) return;
  if (selected.serverId && authSession()?.accessToken) {
    try { state.trips[index] = apiTripToState(await apiRequest(`trips/${selected.serverId}`), selected); }
    catch { showToast(state.language === 'ar' ? 'تعذر تحديث تفاصيل الرحلة من الخادم؛ فُتحت النسخة المحفوظة.' : 'Could not refresh trip details; opening the saved copy.'); }
  }
  state.activeTrip = index; exportTripIndex = index; resetItinerarySelection(); save(); void itinerarySync?.load(state.trips[index]); activeView = 'home'; translate(); showView('home'); showToast(state.language === 'ar' ? `تم فتح ${trip().name}.` : `Opened ${trip().name}.`);
}
const tripData = () => trip();
const syncMapSelection = selection => { selectedDay = selection.selectedDay; activeMapStop = selection.selectedStopIndex; activeMapDestination = selection.selectedDestinationIndex; return selection; };
const selectItineraryDay = (dayIndex, destinationIndex) => syncMapSelection(itineraryController.selectDay(dayIndex, destinationIndex));
const selectItineraryStop = stopIndex => syncMapSelection(itineraryController.selectDestination(stopIndex));
const selectItineraryDestination = destinationIndex => syncMapSelection(itineraryController.selectMapDestination(destinationIndex));
const resetItinerarySelection = () => selectItineraryDay(0, 0);
const travelerTotal = (item = trip()) => item.travelers.adults + item.travelers.children + item.travelers.infants;
const destinationNames = (item = trip()) => item.destinations.map(destination => destination.city || destination.country).filter(Boolean).join(' → ');
const tripDateAt = (item, offset = 0) => {
  if (!item?.startDate || !/^\d{4}-\d{2}-\d{2}$/.test(item.startDate)) return null;
  const date = new Date(`${item.startDate}T00:00:00`);
  date.setDate(date.getDate() + offset);
  return date;
};
const formatTripDate = (item = trip(), offset = 0, options = {day:'numeric',month:'short',year:'numeric'}) => {
  const date = tripDateAt(item, offset);
  return date ? new Intl.DateTimeFormat(state.language === 'ar' ? 'ar' : 'en', options).format(date) : '';
};
const formatTripDateRange = (item = trip()) => {
  const start = formatTripDate(item);
  if (!start) return state.language === 'ar' ? 'لم يُحدد تاريخ البداية' : 'Start date not set';
  const end = formatTripDate(item, Math.max(0, Number(item.days || 1) - 1));
  return start === end ? start : `${start} — ${end}`;
};
const daysUntilTrip = (item = trip()) => {
  const start = tripDateAt(item);
  if (!start) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((start.getTime() - today.getTime()) / 86400000);
};
const tripPassesAvailable = () => walletSummary(state.wallet).availablePasses;
const guideDestinationForTrip = item => item?.destinations?.[0]?.countryCode || '';
const t = (key) => translations[state.language][key];
const formatMoney = (amount, currency = trip().currency) => new Intl.NumberFormat(state.language === 'ar' ? 'ar' : 'en', { style: 'currency', currency, maximumFractionDigits: currency === 'JPY' ? 0 : 2 }).format(amount);
const formatItineraryTime = value => { const [hours, minutes] = String(value || '').split(':').map(Number); if (state.profile.timeFormat !== '12' || !Number.isFinite(hours) || !Number.isFinite(minutes)) return value; const suffix = state.language === 'ar' ? (hours < 12 ? 'ص' : 'م') : (hours < 12 ? 'AM' : 'PM'); return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${suffix}`; };
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const stopMapAnchor = stop => Number.isFinite(Number(stop?.latitude)) && Number.isFinite(Number(stop?.longitude)) ? `${stop.latitude},${stop.longitude}` : (stop?.mapQuery || `${stop?.name || ''}, ${trip().country}`);
const stopHasPoint = stop => Number.isFinite(Number(stop?.latitude)) && Number.isFinite(Number(stop?.longitude)) && stop.latitude !== null && stop.longitude !== null;
// With coordinates, Google Maps searches around the exact stop; otherwise it falls back to the stop's name.
const nearbyMapsUrl = (query, stop) => stopHasPoint(stop)
  ? `https://www.google.com/maps/search/${encodeURIComponent(query)}/@${Number(stop.latitude)},${Number(stop.longitude)},16z`
  : `https://www.google.com/maps/search/${encodeURIComponent(`${query} near ${stopMapAnchor(stop)}`)}`;
/** The stop itself on Google Maps: a pin at its exact coordinates, else a search by name. */
const stopPlaceUrl = stop => stopHasPoint(stop) ? `https://www.google.com/maps/search/?api=1&query=${Number(stop.latitude)},${Number(stop.longitude)}`
  : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(stopMapAnchor(stop))}`;
const isArmeniaTrip = () => /armenia|أرمينيا|ارمينيا/i.test(`${trip().country} ${trip().name}`) || (trip().destinations || []).some(destination => destination.countryCode === 'AM');
const parseCoordinates = value => { const match=String(value || '').match(/(?:@|q=)?(-?\d{1,2}\.\d+)\s*[,;]\s*(-?\d{1,3}\.\d+)/); return match ? {latitude:Number(match[1]),longitude:Number(match[2])} : {}; };
function defaultEmergencyMessage() { const stop = trip()?.stops?.[selectedDay]?.[activeMapStop === null ? 0 : activeMapStop]; return state.language === 'ar' ? `مرحبًا،\nأنا ${state.profile.name || 'مسافر'} في رحلة ${trip()?.name || ''}.\nأنا حاليًا في اليوم ${selectedDay + 1}${stop ? ` قرب ${stop.name}` : ''}.\nأحتاج أن تتواصل معي للاطمئنان.` : `Hello,\nI am ${state.profile.name || 'a traveler'} on ${trip()?.name || 'my trip'}.\nI am currently on day ${selectedDay + 1}${stop ? ` near ${stop.name}` : ''}.\nPlease contact me to check in.`; }
let toastTimer;
function showToast(message) { const toast = $('#toast'); if (!toast) return; toast.textContent = message; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2800); }
function openModal({title, description='', descriptionHtml='', fields=[], submitLabel, onSubmit, danger=false}) {
  const copy = state.language === 'ar';
  $('#modalTitle').textContent = title; if (descriptionHtml) $('#modalDescription').innerHTML = descriptionHtml; else $('#modalDescription').textContent = description;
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
/** The city a trip day belongs to: consecutive days per city in route order, matching the smart plan. */
const destinationForDay = (day, destinations) => {
  const {blocks} = allocateDays(trip().days, destinations);
  return (blocks.find(block => day >= block.start && day < block.start + block.length) || blocks[blocks.length - 1])?.destination || destinations[0];
};
const placeKey = destination => `${String(destination.countryCode || '').toUpperCase()}|${String(destination.city || '').trim().toLowerCase()}`;
/** Stored places for each destination city; a city that fails or is unknown simply gets generic stops. */
async function fetchPlacesForRoute(route) {
  const result = new Map();
  if (!authSession()?.accessToken) return result;
  await Promise.all(route.filter(destination => destination.countryCode && destination.city).map(async destination => {
    try { result.set(placeKey(destination), await apiRequest(`places?countryCode=${encodeURIComponent(destination.countryCode)}&city=${encodeURIComponent(destination.city)}`)); }
    catch (error) { console.warn('Places unavailable for', destination.city, error); }
  }));
  return result;
}
function requestSmartPlan(button) {
  const hasStops = Object.values(trip()?.stops || {}).some(day => day?.length);
  if (!hasStops) { void generateSmartPlan(button); return; }
  const copy = state.language === 'ar';
  confirmAction({title: copy ? 'استبدال البرنامج الحالي؟' : 'Replace the current itinerary?', description: copy ? 'ستحلّ الخطة الجديدة محل محطات كل الأيام. يمكنك التراجع من «ذكاء الرحلة».' : 'The new plan replaces the stops on every day. You can undo it from Trip intelligence.', onConfirm: () => { void generateSmartPlan(button); }});
}
async function generateSmartPlan(button) {
  const copy = state.language === 'ar';
  const tripId = trip()?.id;
  const label = button?.textContent;
  if (button) { button.disabled = true; button.textContent = copy ? '⏳ نجمع أبرز الأماكن…' : '⏳ Finding the best places…'; }
  try {
    const before = trip();
    const destinations = before.destinations?.filter(destination => destination.city || destination.country) || [];
    const route = destinations.length ? destinations : [{city: before.country, country: before.country}];
    const placeData = await fetchPlacesForRoute(route);
    // The trip object can be replaced while places load (sync, switching trips); write to the current one.
    const current = state.trips.find(item => item.id === tripId);
    if (!current) return;
    const days = Math.max(1, Math.min(30, Number(current.days) || 1));
    const {stops, summary} = buildSmartPlan({
      days, destinations: route, interests: current.interests || [], travelers: current.travelers || {}, language: state.language,
      placesFor: destination => placeData.get(placeKey(destination)) || null,
      fallback: (destination, day) => prototypeStops({...current, country: destination.country || current.country, destinations: [destination]}).map((stop, index) => ({
        ...stop,
        detail: `${destination.city || destination.country} · ${copy ? `اليوم ${day + 1}` : `Day ${day + 1}`}`,
        travelFromPrevious: index === 0 ? (copy ? 'بداية اليوم' : 'Start of day') : (copy ? 'تنقّل قابل للتعديل' : 'Editable transfer')
      }))
    });
    itineraryManager.snapshot(current);
    current.stops = stops;
    resetItinerarySelection();
    save();
    if (current === trip()) { renderStops(); showView('home'); }
    const real = summary.realPlaces;
    const parts = [real
      ? (copy ? `خطة لـ${days} أيام بـ${real} مكانًا حقيقيًا، مرتبة حسب القرب.` : `${days}-day plan with ${real} real places, grouped by distance.`)
      : (copy ? `خطة مبدئية لـ${days} أيام.` : `Starter plan for ${days} days.`)];
    const unchecked = [...placeData.values()].filter(data => data?.verification === 'partial').map(data => data.cityName);
    if (unchecked.length) parts.push(copy ? `تعذّر الآن التحقق من بعض أماكن ${unchecked.join('، ')} على الخريطة؛ سنعيد المحاولة لاحقًا.` : `Some places in ${unchecked.join(', ')} could not be checked on the map yet; we will retry later.`);
    if (summary.fallbackCities.length) parts.push(copy ? `لا تتوفر بيانات أماكن لـ${summary.fallbackCities.join('، ')} بعد، فوضعنا اقتراحات عامة.` : `No place data yet for ${summary.fallbackCities.join(', ')}; generic suggestions were used.`);
    if (!authSession()?.accessToken) parts.push(copy ? 'سجّل الدخول للحصول على أماكن حقيقية.' : 'Sign in to get real places.');
    if (summary.skippedCities.length) parts.push(copy ? `الأيام لا تكفي لـ${summary.skippedCities.join('، ')}.` : `Not enough days for ${summary.skippedCities.join(', ')}.`);
    showToast(parts.join(' '));
  } catch (error) {
    console.error('Smart plan failed', error);
    showToast(copy ? 'تعذّر إنشاء الخطة؛ حاول مرة أخرى.' : 'Could not build the plan; please try again.');
  } finally {
    if (button?.isConnected) { button.disabled = false; button.textContent = label; }
  }
}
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
function stopGuide(stop) {
  if (stop.description) return stop.description;
  const guides = {
    'ساحة الجمهورية':'قلب يريفان وأفضل بداية لفهم المدينة. شاهد مباني التوف الوردي، تمشَّ حول النافورة، والتقط صورًا صباحًا أو عند عرض النافورات المسائي.',
    'سوق فيرنيستاج':'سوق مفتوح للحرف والهدايا المحلية. ابحث عن السجاد الصغير، الفخار والمشغولات اليدوية، وتفاوض بلطف على السعر.',
    'مجمع الكاسكيد':'مدرّج فني ضخم يربط وسط المدينة بالإطلالة العليا. زر المنحوتات، اصعد الدرج أو السلالم المتحركة، ثم شاهد يريفان وجبل أرارات عند صفاء الجو.',
    'ماتناداران':'متحف للمخطوطات الأرمنية القديمة. مناسب لمن يحب التاريخ والثقافة؛ ستشاهد مخطوطات نادرة ومعروضات عن العلم واللغة.',
    'معبد غارني':'المعبد الوثني الأشهر في أرمينيا من القرن الأول. زر الأعمدة الكلاسيكية واستمتع بمنظر الوادي المجاور.',
    'دير غيغارد':'دير تاريخي منحوت جزئيًا داخل الصخر وموقع تراث عالمي. استكشف الكنائس الصخرية والجو الهادئ المحاط بالجبال.',
    'بحيرة سيفان':'واحدة من أعلى البحيرات الكبيرة في العالم. مكان ممتاز للمناظر، النسيم البارد، وصور الطبيعة قرب المياه.',
    'دير سيفانافانك':'دير على تلة تطل على بحيرة سيفان. تستحقه من أجل الإطلالة البانورامية والتصوير وقت الصباح أو الغروب.',
    'دير هاغارتسين':'دير وسط غابات ديليجان. مناسب لنزهة هادئة، التصوير، واستكشاف العمارة الحجرية بين الأشجار.',
    'شارع ديليجان القديم':'شارع تراثي صغير فيه مقاهٍ وحرف محلية. توقف لقهوة أو هدية مصنوعة يدويًا واستمتع بأجواء البلدة الجبلية.',
    'ساحة فاردانانتس':'ساحة غيومري المركزية ومحطة جيدة لمشاهدة العمارة المحلية والمشي إلى المقاهي والمتاحف القريبة.',
    'القلعة السوداء':'حصن حجري من القرن التاسع عشر وإطلالة مميزة على غيومري. زرها للتاريخ والتصوير، ويفضل قبل الغروب.',
  };
  const key = Object.keys(guides).find(name => stop.name.includes(name));
  if (key) return guides[key];
  if (stop.stay) return `مكان إقامتك لهذه الليلة. سجّل الوصول، خذ وقتًا للراحة، وتأكد من تفاصيل الغد قبل النوم.`;
  return `محطة قابلة للتخصيص في رحلتك. أضف ما ترغب في فعله هنا، واحتفظ بوقتٍ مرن للتنقل والاستكشاف.`;
}
function showStopGuide(index) {
  const item = trip().stops[selectedDay]?.[index]; if (!item) return;
  const copy = state.language === 'ar';
  const osmUrl = /^(node|way|relation)\/\d+$/.test(item.osmKey || '') ? `https://www.openstreetmap.org/${item.osmKey}` : null;
  const verified = osmUrl ? `<p class="place-verified">✅ ${copy ? 'تم التحقق من وجود المكان على خريطة OpenStreetMap.' : 'Verified on the OpenStreetMap map.'}</p>` : '';
  const links = [`<a class="feature-action" target="_blank" rel="noopener" href="${escapeHtml(stopPlaceUrl(item))}">📍 ${copy ? 'افتح المكان على Google Maps' : 'Open on Google Maps'}</a>`];
  if (osmUrl) links.push(`<a class="feature-action" target="_blank" rel="noopener" href="${osmUrl}">🗺️ ${copy ? 'المكان على OpenStreetMap' : 'On OpenStreetMap'}</a>`);
  if (/^Q\d+$/.test(item.placeId || '')) links.push(`<a class="feature-action" target="_blank" rel="noopener" href="https://www.wikidata.org/wiki/${item.placeId}">ⓘ ${copy ? 'المصدر على ويكي بيانات' : 'Source on Wikidata'}</a>`);
  openModal({title:copy?`${item.name} — عن المنطقة`:`${item.name} — About the area`,descriptionHtml:`<p>${escapeHtml(stopGuide(item))}</p>${verified}<div class="kids-actions">${links.join('')}</div>`,fields:[],submitLabel:copy?'فهمت':'Got it',onSubmit:()=>{}});
}
const NEARBY_KINDS = {
  food: {icon:'🍽️', ar:'مطاعم قرب', en:'Restaurants near', mapQuery:'restaurants'},
  medical: {icon:'🏥', ar:'رعاية طبية قرب', en:'Medical care near', mapQuery:'hospital clinic pharmacy'},
  exchange: {icon:'💱', ar:'صرافة قرب', en:'Currency exchange near', mapQuery:'currency exchange'},
  kids: {icon:'🧒', ar:'أنشطة أطفال قرب', en:'Kids activities near', mapQuery:'kids playground family entertainment'},
  hotels: {icon:'🏨', ar:'فنادق قرب', en:'Hotels near', mapQuery:'hotels'}
};
const NEARBY_SUBTYPES = {
  restaurant:['مطعم','Restaurant'], cafe:['مقهى','Café'], fast_food:['وجبات سريعة','Fast food'],
  hospital:['مستشفى','Hospital'], clinic:['عيادة','Clinic'], doctors:['طبيب','Doctor'], pharmacy:['صيدلية','Pharmacy'],
  bureau_de_change:['صرافة','Exchange office'], bank:['بنك','Bank'],
  playground:['ملعب أطفال','Playground'], amusement_arcade:['صالة ألعاب','Arcade'], water_park:['حديقة مائية','Water park'], theme_park:['مدينة ملاهٍ','Theme park'], zoo:['حديقة حيوانات','Zoo'], aquarium:['أحواض مائية','Aquarium'],
  hotel:['فندق','Hotel'], hostel:['نُزل','Hostel'], guest_house:['بيت ضيافة','Guest house'], motel:['موتيل','Motel'], apartment:['شقة فندقية','Serviced apartment']
};
function nearbyServiceCard(place, copy) {
  const subtype = (NEARBY_SUBTYPES[place.subtype] || [place.subtype, place.subtype])[copy ? 0 : 1];
  const distance = place.distanceKm < 1 ? `${Math.round(place.distanceKm * 1000)} ${copy ? 'م' : 'm'}` : `${place.distanceKm.toFixed(1)} ${copy ? 'كم' : 'km'}`;
  const details = [subtype, place.cuisine ? place.cuisine.replaceAll(';', '، ').replaceAll('_', ' ') : '', distance].filter(Boolean).join(' · ');
  const stars = place.stars ? `<span class="nearby-stars" aria-label="${place.stars} ${copy?'نجوم':'stars'}">${'★'.repeat(place.stars)}</span>` : '';
  const price = nearbyPriceHtml(place, copy);
  const hours = place.openingHours ? `<small dir="ltr" class="nearby-hours">🕒 ${escapeHtml(place.openingHours)}</small>` : '';
  const phone = place.phone ? `<a class="medical-map-link" href="tel:${escapeHtml(place.phone.split(';')[0].replace(/[^\d+]/g, ''))}">📞 ${copy ? 'اتصال' : 'Call'}</a>` : '';
  const website = place.website ? `<a class="medical-map-link" target="_blank" rel="noopener nofollow" href="${escapeHtml(place.website)}">🌐 ${copy ? 'الموقع' : 'Website'}</a>` : '';
  return `<article class="restaurant-card"><div><strong>${escapeHtml(place.name || subtype)} ${stars}</strong><small>${escapeHtml(details)}</small>${price}${hours}</div><div class="restaurant-meta">${phone}${website}<a class="medical-map-link" target="_blank" rel="noopener" href="${escapeHtml(place.mapsUrl)}">🗺️ ${copy ? 'الخريطة' : 'Map'}</a></div></article>`;
}
const PRICE_UNITS = {meal:['للوجبة','per meal'], drink:['للمشروب','per drink'], night:['لليلة','per night'], visit:['للزيارة','per visit']};
/** An indicative range in the local currency (and USD), or what the map says about entry fees. */
function nearbyPriceHtml(place, copy) {
  const price = place.price;
  if (!price) return place.fee === false ? `<small class="nearby-price">🆓 ${copy?'الدخول مجاني حسب الخريطة':'Free entry, per the map'}</small>` : place.fee ? `<small class="nearby-price">🎟️ ${copy?'الدخول برسوم':'Paid entry'}</small>` : '';
  const number = value => Number(value).toLocaleString(copy ? 'ar' : 'en', {maximumFractionDigits: value < 10 ? 1 : 0});
  const usd = price.currency === 'USD' ? '' : ` <span dir="ltr">(≈ $${price.minUsd}–${price.maxUsd})</span>`;
  const unit = (PRICE_UNITS[price.unit] || ['', ''])[copy ? 0 : 1];
  return `<small class="nearby-price">💲 ${copy?'تقديري':'Estimate'}: <b dir="ltr">${number(price.min)}–${number(price.max)} ${escapeHtml(price.currency)}</b>${usd} ${unit}</small>`;
}
/** Nearby places from OpenStreetMap (stored by the API); falls back to map searches when the API has nothing or the stop has no coordinates. */
async function openNearbyServices(index, kind, fallback) {
  const item = trip().stops[selectedDay]?.[index]; if (!item) return;
  if (!stopHasPoint(item) || !authSession()?.accessToken) { fallback(index); return; }
  const copy = state.language === 'ar', info = NEARBY_KINDS[kind];
  const title = `${info.icon} ${copy ? info.ar : info.en} ${item.name}`;
  openModal({title, descriptionHtml:`<p class="nearby-loading">⏳ ${copy ? 'نبحث في الخريطة حول المحطة…' : 'Searching the map around this stop…'}</p>`, fields:[], submitLabel:copy?'إغلاق':'Close', onSubmit:()=>{}});
  let result = null;
  try { result = await apiRequest(`places/nearby?latitude=${Number(item.latitude)}&longitude=${Number(item.longitude)}&kind=${kind}&language=${copy ? 'ar' : 'en'}`); }
  catch (error) { console.warn('Nearby search failed', error); }
  if ($('#modalTitle')?.textContent !== title || $('#modalBackdrop')?.hidden) return;
  if (!result?.available) { fallback(index); return; }
  const cards = result.places.length ? `<div class="restaurant-list">${result.places.map(place => nearbyServiceCard(place, copy)).join('')}</div>` : `<p>${copy ? 'لا توجد أماكن مسجلة على الخريطة على بعد 1.2 كم؛ جرّب البحث في Google Maps.' : 'Nothing is mapped within 1.2 km; try searching Google Maps.'}</p>`;
  const notice = kind === 'medical'
    ? (copy ? 'في حالة طارئة اتصل بالإسعاف المحلي فورًا. تأكد من ساعات العمل والتغطية قبل الذهاب.' : 'In an emergency call local emergency services. Confirm hours and coverage before going.')
    : (copy ? 'بيانات مجتمعية من OpenStreetMap وقد لا تكون محدّثة؛ افتح الخريطة لرؤية التقييمات وتأكد من ساعات العمل.' : 'Community data from OpenStreetMap that may be out of date; open the map for ratings and confirm hours.');
  const priceNote = result.places.some(place => place.price) ? `<p class="restaurant-notice">💲 ${copy ? 'الأسعار تقديرية: سعر نموذجي لهذا النوع من الأماكن معدّل حسب مستوى الأسعار في البلد (البنك الدولي)، وليست سعر المكان نفسه. تحقق من السعر الفعلي قبل الحجز.' : 'Prices are estimates: a typical price for this kind of place scaled to the country’s price level (World Bank), not this place’s own price. Check the actual price before booking.'}</p>` : '';
  $('#modalDescription').innerHTML = `${cards}<div class="kids-actions"><a class="feature-action" target="_blank" rel="noopener" href="${escapeHtml(nearbyMapsUrl(info.mapQuery, item))}">🗺️ ${copy ? 'شاهد الكل على Google Maps' : 'See all on Google Maps'}</a></div><p class="restaurant-notice">ⓘ ${notice}</p>${priceNote}<p class="map-attribution">© <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a></p>`;
}
function stopKidsGuide(stop) { const guides = {'ساحة الجمهورية':'نافورات الساحة والمشي القصير حولها مناسبان للعائلة. اختر وقتًا هادئًا، واجعل نقطة الالتقاء واضحة قبل بدء الاستكشاف.','سوق فيرنيستاج':'يمكن للأطفال مشاهدة الحرف والهدايا، مع إبقائهم قريبين منك في الممرات المزدحمة.','مجمع الكاسكيد':'مساحة مفتوحة ومنحوتات ممتعة للمشاهدة؛ اصعدوا تدريجيًا وخذوا استراحة في المقهى القريب.','بحيرة سيفان':'نزهة قصيرة وتصوير بجانب البحيرة مع مراقبة الأطفال قرب الماء والالتزام بالطقس المناسب.','شارع ديليجان القديم':'جولة خفيفة بين الحرف والمقاهي؛ يمكن تحويلها إلى لعبة بحث عن تذكار صغير.'}; const key=Object.keys(guides).find(name=>stop.name.includes(name)); return key ? guides[key] : 'اقتراح ديمو: اختر نشاطًا قصيرًا مناسبًا للعائلة قرب هذه المحطة، وتحقق من ساعات العمل والملاءمة العمرية قبل الذهاب.'; }
function kidsPlaces(stop) { const yerevan=/يريفان|الجمهورية|فيرنيستاج|الكاسكيد|ماتناداران|Republica/.test(`${stop.name} ${stop.detail}`); if (!yerevan) return [{kind:'activity',name:'أنشطة أطفال قرب المحطة',note:'نتائج مخصّصة للمكان الذي اخترته.',price:'السعر يظهر قبل الحجز',query:'kids activities'},{kind:'activity',name:'مركز ألعاب داخلي قريب',note:'خيار مناسب للطقس البارد أو الماطر.',price:'تحقق من السعر',query:'indoor play center'},{kind:'park',name:'حديقة عائلية قريبة',note:'مساحة مفتوحة للعب والاستراحة.',price:'غالبًا مجانًا',query:'family park'},{kind:'park',name:'ملعب أطفال قريب',note:'قارن الصور والتقييمات قبل الذهاب.',price:'غالبًا مجانًا',query:'playground'}]; return [{kind:'activity',name:'Yerevan Park',note:'مدينة ألعاب عائلية كبيرة.',price:'≈ $28–40 للفرد',query:'Yerevan Park Armenia'},{kind:'activity',name:'Yeraz Park',note:'ألعاب وأنشطة قصيرة للأطفال.',price:'≈ $7–15 للنشاط',query:'Yeraz Park Yerevan'},{kind:'activity',name:'PlayLab — Dalma Garden Mall',note:'مركز ألعاب داخلي للأطفال.',price:'≈ $6–15 للفرد',query:'PlayLab Dalma Garden Mall Yerevan'},{kind:'activity',name:'Port88 Play Zone',note:'ألعاب تفاعلية ومنطقة ترفيه.',price:'≈ $17–22 للفرد',query:'Port88 Yerevan play zone'},{kind:'park',name:'Republic Square Dancing Fountains',note:'نافورات مسائية مناسبة للمشي العائلي.',price:'مجانًا',query:'Republic Square Dancing Fountains Yerevan'},{kind:'park',name:'Victory Park',note:'حديقة واسعة مع ألعاب وإطلالة.',price:'الدخول مجانًا · الألعاب منفصلة',query:'Victory Park Yerevan'},{kind:'park',name:'Yerevan 2800th Anniversary Park',note:'حديقة هادئة ومساحات مفتوحة.',price:'مجانًا',query:'Yerevan 2800th Anniversary Park'},{kind:'park',name:'Circular Park Playground',note:'ملعب ومساحة خضراء للعائلة.',price:'مجانًا',query:'Circular Park playground Yerevan'}]; }
function showStopKidsGuide(index, expanded=false) { const item = trip().stops[selectedDay]?.[index]; if (!item) return; const copy=state.language==='ar', all=kidsPlaces(item), shown=expanded?all:all.slice(0,4), title=copy?`🧒 ألعاب أطفال قرب ${item.name}`:`🧒 Kids activities near ${item.name}`; const cards=shown.map(option=>`<article class="restaurant-card kids-card"><div><span class="kids-kind">${option.kind==='activity'?(copy?'نشاط':'Activity'):(copy?'حديقة':'Park')}</span><strong>${escapeHtml(option.name)}</strong><small>${escapeHtml(option.note)}</small></div><div class="restaurant-meta"><b>${escapeHtml(option.price)}</b><a class="medical-map-link" target="_blank" rel="noopener" href="${nearbyMapsUrl(option.query,item)}">🗺️ ${copy?'الخريطة':'Map'}</a></div></article>`).join(''); const mapUrl=nearbyMapsUrl('kids activities family parks',item); const actions=`<div class="kids-actions">${!expanded&&all.length>shown.length?`<button type="button" class="feature-action" id="kidsLoadMore">${copy?'عرض المزيد':'Load more'}</button>`:''}<a class="feature-action" target="_blank" rel="noopener" href="${mapUrl}">🗺️ ${copy?'شاهد الكل على Maps':'View all on Maps'}</a></div>`; const notice=copy?'الأسعار تقديرية وقد تتغير حسب العمر، اليوم، والباقة. تحقق من السعر وساعات العمل قبل الذهاب.':'Prices are estimates and can vary by age, day, and package. Verify price and opening hours before visiting.'; openModal({title,descriptionHtml:`<div class="restaurant-list">${cards}</div>${actions}<p class="restaurant-notice">ⓘ ${notice}</p>`,fields:[],submitLabel:copy?'فهمت':'Got it',onSubmit:()=>{}}); $('#kidsLoadMore')?.addEventListener('click',()=>showStopKidsGuide(index,true)); }
function medicalOptions(stop) { const yerevan=/يريفان|الجمهورية|فيرنيستاج|الكاسكيد|ماتناداران|Republica/.test(`${stop.name} ${stop.detail}`); const options=yerevan ? [{name:'Erebuni Medical Center',note:'مركز متعدد التخصصات في يريفان',price:'≈ 10,000–25,000 ֏ للاستشارة'},{name:'Izmirlian Medical Center',note:'مركز طبي مع قائمة أسعار منشورة',price:'≈ 10,000–25,000 ֏ للاستشارة'}] : [{name:'مستشفيات قريبة',note:'اختر الأقرب والمفتوح الآن، وتأكد من قسم الطوارئ',price:'تحقق من السعر',query:'hospital'},{name:'صيدليات قريبة',note:'للأدوية والاستشارات البسيطة',price:'تحقق من السعر',query:'pharmacy'}]; return options.map(option=>({...option,mapUrl:nearbyMapsUrl(option.query||option.name,stop)})); }
function openMedicalCenters(index) { const item=trip().stops[selectedDay]?.[index]; if (!item) return; const copy=state.language==='ar'; const cards=medicalOptions(item).map(option=>`<article class="restaurant-card medical-card"><div><strong>${escapeHtml(option.name)}</strong><small>${escapeHtml(option.note)}</small></div><div class="restaurant-meta"><b>${escapeHtml(option.price)}</b><a class="medical-map-link" target="_blank" rel="noopener" href="${escapeHtml(option.mapUrl)}">🗺️ ${copy?'افتح الخريطة':'Open map'}</a></div></article>`).join(''); const notice=isArmeniaTrip()?(copy?'الأسعار نطاق تقريبي لاستشارة فقط وليست عرضًا طبيًا أو سعرًا مؤكدًا؛ أكّد التكلفة والتغطية والتوفر مباشرةً قبل الذهاب.':'Prices are consultation-only estimates, not a medical quote; confirm cost, coverage, and availability directly before going.'):(copy?'في حالة طارئة اتصل بالإسعاف المحلي فورًا. تأكد من ساعات العمل والتغطية قبل الذهاب.':'In an emergency call local emergency services. Confirm hours and coverage before going.'); openModal({title:copy?`🏥 أفضل خيارين طبيين قرب ${item.name}`:`🏥 Two medical options near ${item.name}`,descriptionHtml:`<div class="restaurant-list">${cards}</div><p class="restaurant-notice">ⓘ ${notice}</p>`,fields:[],submitLabel:copy?'فهمت':'Got it',onSubmit:()=>{}}); }
function openExchangePlaces(index) { const item=trip().stops[selectedDay]?.[index]; if (!item) return; const copy=state.language==='ar'; const options=[{name:copy?'محلات صرافة قريبة':'Nearby exchange offices',note:copy?'ابحث عن الأسعار وساعات العمل قرب محطتك.':'Compare displayed rates and opening hours near this stop.',query:'currency exchange'},{name:copy?'بنك مع خدمة صرافة':'Bank branch with exchange',note:copy?'خيار ثانٍ للمقارنة قبل تبديل العملة.':'A second option to compare before exchanging.',query:'bank currency exchange'}]; const cards=options.map(option=>`<article class="restaurant-card exchange-card"><div><strong>${escapeHtml(option.name)}</strong><small>${escapeHtml(option.note)}</small></div><div class="restaurant-meta"><a class="medical-map-link" target="_blank" rel="noopener" href="${nearbyMapsUrl(option.query,item)}">🗺️ ${copy?'افتح الخريطة':'Open map'}</a></div></article>`).join(''); const notice=copy?'لا يعرض النموذج أسعار صرف مباشرة. قارن سعر الشراء والبيع والعمولة في المكان قبل إتمام العملية.':'This prototype does not show live exchange rates. Compare buy/sell rates and fees at the venue before exchanging.'; openModal({title:copy?`💱 صرافة قرب ${item.name}`:`💱 Currency exchange near ${item.name}`,descriptionHtml:`<div class="restaurant-list">${cards}</div><p class="restaurant-notice">ⓘ ${notice}</p>`,fields:[],submitLabel:copy?'فهمت':'Got it',onSubmit:()=>{}}); }
/** Trip alerts: official FCDO advice for each country of the trip, summarised in the UI language with the full sections behind it. */
async function openTripSafety() {
  const copy = state.language === 'ar', current = trip();
  const isArmenia = /armenia|أرمينيا|ارمينيا/i.test(`${current.country} ${current.name}`) || tripCountryCodes(current).includes('AM');
  const title = copy ? `⚠️ تنبيهات رحلة ${current.name}` : `⚠️ Safety notes for ${current.name}`;
  openModal({title, descriptionHtml:`<p class="nearby-loading">⏳ ${copy?'نجلب النصائح الرسمية لكل دولة في رحلتك…':'Fetching official advice for each country on your trip…'}</p>`, fields:[], submitLabel:copy?'فهمت':'I understand', onSubmit:()=>{}});
  const codes = tripCountryCodes(current);
  const advisories = await Promise.all(codes.map(async code => ({code, advisory: await loadAdvisory(code)})));
  if ($('#modalTitle')?.textContent !== title || $('#modalBackdrop')?.hidden) return;
  const armeniaRules = isArmenia
    ? (copy ? [
      '<strong>المناطق التي تُتجنب:</strong> لا تقترب من مسافة ٥ كم من كامل الحدود الشرقية مع أذربيجان، ولا تسلك طريق M16/H26 بين إيجيڤان ونويمبيريان؛ تأكد من المسار قبل الانطلاق.',
      '<strong>الحدود والمشي:</strong> لا تمشِ أو تقُد خارج الطرق قرب الحدود؛ قد لا تُظهر الخرائط أو GPS الحدود بدقة، وقد توجد مناطق مقيّدة أو مخلفات حرب.',
      '<strong>أشياء ممنوعة:</strong> لا تصوّر قواعد أو معدات أو منشآت عسكرية. المخدرات ومنتجات القنّب/CBD/THC غير قانونية، حتى لو كانت موصوفة طبيًا في بلد آخر.',
      '<strong>داخل المدن والطرق:</strong> تجنب التجمعات والاحتجاجات، واحذر من النشل. لا تقُد ليلًا خارج المدن إن أمكن؛ الطرق والإنارة قد تكونان ضعيفتين، والجبال تحتاج متابعة طقس ومسار.'
    ] : [
      '<strong>Areas to avoid:</strong> Do not go within 5 km of Armenia’s eastern border with Azerbaijan, and avoid the M16/H26 road between Ijevan and Noyemberyan. Verify the route before departing.',
      '<strong>Borders and hiking:</strong> Do not hike or drive off-road near borders. Maps and GPS may not accurately show boundaries, and restricted areas or remnants of conflict may exist.',
      '<strong>Prohibited conduct:</strong> Do not photograph military bases, equipment, or installations. Illegal drugs and cannabis/CBD/THC products are prohibited, including products prescribed elsewhere.',
      '<strong>In cities and on roads:</strong> Avoid demonstrations and watch valuables. Avoid driving outside towns after dark where possible; road conditions and lighting can be poor, and mountain travel needs weather and route checks.'
    ])
    : [];
  const countryCards = advisories.map(({code, advisory}) => {
    const name = escapeHtml(countryName(code) || code);
    if (!advisory || advisory.missing) return `<article class="restaurant-card"><div><strong>🌍 ${name}</strong><small>${advisory?.missing ? (copy?'لا تنشر الخارجية البريطانية نصيحة لهذا البلد؛ راجع سفارة بلدك.':'The UK FCDO publishes no advice for this country; check with your embassy.') : (copy?'تعذر تحميل النصيحة الرسمية الآن؛ افتح المصدر الرسمي.':'Official advice could not be loaded now; open the official source.')}</small></div></article>`;
    const level = ADVISORY_LEVELS[advisory.level] || ADVISORY_LEVELS.none;
    const areas = advisoryAreas(advisory);
    const sections = advisory.sections.map(section => `<details class="advisory-section"><summary>${(ADVISORY_SECTIONS[section.slug] || [section.title, section.title])[copy ? 0 : 1]}</summary><div dir="ltr" class="advisory-text">${escapeHtml(section.text).replaceAll('\n', '<br>')}</div></details>`).join('');
    const updated = advisory.publishedAtUtc ? new Intl.DateTimeFormat(copy?'ar':'en', {dateStyle:'medium'}).format(new Date(advisory.publishedAtUtc)) : '';
    return `<article class="restaurant-card ${level.tone === 'critical' || level.tone === 'warning' ? 'medical-card' : ''}"><div><strong>${level.tone === 'ok' ? '✅' : level.tone === 'caution' ? '⚠️' : '⛔'} ${name}</strong><p class="advisory-level" data-tone="${level.tone}">${copy ? level.ar : level.en}</p>${areas.length ? `<details class="advisory-areas"><summary>${copy ? `المناطق المذكورة (${areas.length})` : `Areas named (${areas.length})`}</summary><ul dir="ltr">${areas.map(area => `<li>${escapeHtml(area)}</li>`).join('')}</ul></details>` : ''}${sections}<small>${copy?'آخر تحديث رسمي':'Last official update'}: ${escapeHtml(updated)} · <a href="${escapeHtml(advisory.sourceUrl)}" target="_blank" rel="noopener">${copy?'المصدر الرسمي':'Official source'} ↗</a></small></div></article>`;
  }).join('');
  const armeniaHtml = armeniaRules.length ? `<article class="restaurant-card"><div><strong>📝 ${copy?'ملخص بالعربية لأرمينيا':'Armenia summary'}</strong>${armeniaRules.map(rule => `<small>${rule}</small>`).join('')}</div></article>` : '';
  const notice = copy ? 'النصائح من وزارة الخارجية البريطانية (FCDO) وتُحدَّث تلقائيًا كل 12 ساعة؛ النص الكامل بالإنجليزية كما نشره المصدر. هي ليست بديلًا عن تعليمات السلطات المحلية، فراجعها يوم السفر أيضًا.' : 'Advice from the UK Foreign, Commonwealth & Development Office (FCDO), refreshed automatically every 12 hours. It does not replace local authority instructions; check again on your travel day.';
  $('#modalDescription').innerHTML = `<div class="restaurant-list">${countryCards}${armeniaHtml}</div><p class="restaurant-notice">ⓘ ${notice}</p><p class="map-attribution">${copy?'يحتوي على معلومات قطاع عام مرخّصة بموجب رخصة الحكومة المفتوحة 3.0':'Contains public sector information licensed under the Open Government Licence v3.0'}</p>`;
}
function stopFoodGuide(stop) {
  if (stop.foodGuide) return stop.foodGuide;
  const guides = {
    'ساحة الجمهورية':'حول الساحة وشارع أميريان ستجد مطاعم أرمنية ومقاهي. جرّب طبق الخوروفاتس أو الدولما أو الجاتا، واختر جلسة قريبة من النافورة إذا أردت إطلالة.',
    'سوق فيرنيستاج':'خيار مناسب لوجبة خفيفة أو قهوة بعد التسوق. ابحث عن مقهى محلي قريب، وجرّب خبز اللافاش مع الجبن أو حلوى الجاتا.',
    'مجمع الكاسكيد':'يوجد حول الكاسكيد مقاهٍ وجلسات هادئة. مناسب للقهوة والحلوى أو غداء خفيف قبل متابعة المشي.',
    'ماتناداران':'يفضّل الأكل قبل الزيارة أو بعدها في منطقة بَغراميان والكاسكيد؛ اختر مطعمًا هادئًا لأن محيط المتحف ثقافي أكثر من كونه منطقة طعام.',
    'معبد غارني':'بعد الزيارة اختر مطعمًا ريفيًا في غارني. الأطباق المحلية المشوية والخبز التقليدي مناسبة قبل الانتقال إلى غيغارد.',
    'دير غيغارد':'خيارات الطعام قرب الدير محدودة؛ خطّط لوجبة في غارني أو خذ ماء ووجبة خفيفة معك قبل الزيارة.',
    'بحيرة سيفان':'جرّب السمك من بحيرة سيفان في مطعم بإطلالة على الماء، أو اختر طبقًا أرمنيًا بسيطًا إذا كنت لا تفضل المأكولات البحرية.',
    'دير سيفانافانك':'أفضل خيار هو تناول الغداء في سيفان بعد النزول من الدير، مع اختيار مطعم قريب من البحيرة لإطلالة مريحة.',
    'دير هاغارتسين':'تناول وجبة قبل الدخول إلى الغابة أو بعدها في ديليجان. ابحث عن مأكولات أرمنية منزلية وشوربة دافئة في الأجواء الباردة.',
    'شارع ديليجان القديم':'مناسب للقهوة والحلوى أو عشاء هادئ في مقهى محلي. جرّب المربى المحلي، القهوة، أو طبقًا أرمنيًا بسيطًا.',
    'ساحة فاردانانتس':'في وسط غيومري ستجد مطاعم ومقاهي محلية. جرّب أطباقًا أرمنية تقليدية أو وجبة خفيفة قبل متابعة الجولة.',
    'القلعة السوداء':'لا تعتمد على الطعام داخل موقع القلعة؛ تناول وجبتك في مركز غيومري قبل الزيارة أو بعدها، ثم استمتع بالقلعة عند الغروب.',
  };
  const key = Object.keys(guides).find(name => stop.name.includes(name));
  const dietary = state.profile.dietaryPreferences?.length ? ` تفضيلاتك المحفوظة: ${state.profile.dietaryPreferences.join('، ')}؛ راجع المكونات مع المطعم قبل الطلب.` : '';
  return (key ? guides[key] : stop.stay ? 'اسأل الاستقبال عن مطاعم قريبة أو خدمة الغرف، واختر وجبة خفيفة إذا كان لديك انطلاق مبكر غدًا.' : 'ابحث عن خيار قريب من هذه المحطة، وراجع ساعات العمل والمكونات قبل الذهاب.') + dietary;
}
function stopFoodOptions(stop) {
  if (Array.isArray(stop.foodRecommendations) && stop.foodRecommendations.length) return stop.foodRecommendations;
  const byPlace = [
    {match:/ساحة الجمهورية|سوق فيرنيستاج|مجمع الكاسكيد|ماتناداران|Republica Hotel/, options:[
      {name:'Sherep Restaurant',rating:'4.6 ★',price:'≈ 9,500 ֏ لشخصين',note:'أرميني وعالمي · شارع أميريان'},
      {name:'Tavern Yerevan',rating:'4.7 ★',price:'≈ 9,500 ֏ لشخصين',note:'أرميني تقليدي · مناسب للعشاء'}]},
    {match:/معبد غارني|دير غيغارد/, options:[
      {name:'Armenian Cuisine — Garni',rating:'3.4 ★',price:'≈ 3,000 ֏ لشخصين',note:'أكل أرمني محلي · قرب المعبد'},
      {name:'Macrame Restaurant Garni',rating:'تحقق قبل الزيارة',price:'السعر عند الطلب',note:'إطلالة على معبد غارني'}]},
    {match:/بحيرة سيفان|دير سيفانافانك|Bohemian Resort/, options:[
      {name:'Ashot Yerkat Restaurant',rating:'تحقق قبل الزيارة',price:'≈ 2,000–3,000 ֏',note:'سمك مشوي وإطلالة على بحيرة سيفان'},
      {name:'مطاعم بحيرة سيفان',rating:'اختر عبر الخريطة',price:'≈ 3,000–7,000 ֏',note:'اطلب سمك الإشخان أو أكلًا أرمنيًا محليًا'}]},
    {match:/هاغارتسين|ديليجان|Dilijan/, options:[
      {name:'The Spot DLJN',rating:'4.6 ★',price:'≈ 5,500 ֏ لشخصين',note:'خوروفاتس ومشاوي · ديليجان'},
      {name:'Kchuch Restaurant',rating:'4.2 ★',price:'≈ 4,500 ֏ لشخصين',note:'أكل أرمني منزلي · مناسب للعائلات'}]},
    {match:/فاردانانتس|القلعة السوداء|غيومري|Gyumri/, options:[
      {name:'Red Velvet Bakery',rating:'4.8 ★',price:'≈ 1,200 ֏',note:'مخبوزات وحلويات · وجبة خفيفة'},
      {name:'Victoria Wedding Hall',rating:'4.7 ★',price:'≈ 4,500 ֏ لشخصين',note:'مطبخ أرمني · مناسب لعشاء هادئ'}]},
  ];
  return byPlace.find(group => group.match.test(stop.name))?.options || [{name:state.language==='ar'?'مطاعم قريبة من المحطة':'Restaurants near this stop',rating:state.language==='ar'?'افتح الخريطة':'Open the map',price:state.language==='ar'?'تحقق من الأسعار':'Check prices',note:stopFoodGuide(stop),query:'restaurants',generic:true}];
}
/** Religious sites get the icon of their kind: 🛐 renders as a sun-like glyph on Windows and says nothing about the place. */
function stopIcon(stop) {
  const icon = stop?.icon || '📍';
  if (icon !== '🛐') return icon;
  const name = `${stop.name || ''} ${stop.detail || ''} ${stop.mapQuery || ''}`;
  if (/جامع|مسجد|mosque|masjid|cami/i.test(name)) return '🕌';
  if (/كنيس[ةه]|كاتدرائي|(^|\s)دير(\s|$)|church|cathedral|monastery|chapel|basilica/i.test(name)) return '⛪';
  if (/(^|\s)كنيس(\s|$)|synagogue/i.test(name)) return '🕍';
  return '🕌';
}
function showStopHotelsFallback(index) {
  const item = trip().stops[selectedDay]?.[index]; if (!item) return;
  const copy = state.language === 'ar';
  openModal({title:`🏨 ${copy?'فنادق قرب':'Hotels near'} ${item.name}`, descriptionHtml:`<p>${copy?'لا تتوفر بيانات الفنادق لهذه المحطة الآن. افتح الخريطة لرؤية الفنادق القريبة مع أسعارها وتقييماتها.':'Hotel data is not available for this stop right now. Open the map to see nearby hotels with prices and ratings.'}</p><div class="kids-actions"><a class="feature-action" target="_blank" rel="noopener" href="${escapeHtml(nearbyMapsUrl('hotels', item))}">🗺️ ${copy?'فنادق قريبة على Google Maps':'Nearby hotels on Google Maps'}</a></div>`, fields:[], submitLabel:copy?'إغلاق':'Close', onSubmit:()=>{}});
}
function showStopFoodGuide(index) { const item = trip().stops[selectedDay]?.[index]; if (!item) return; const copy = state.language === 'ar'; const options = stopFoodOptions(item); const dietary = state.profile.dietaryPreferences?.length ? `<p class="food-preferences">🌿 ${copy?'تفضيلاتك:':'Your preferences:'} ${escapeHtml(state.profile.dietaryPreferences.join('، '))}</p>` : ''; const cards = options.map(option => `<article class="restaurant-card"><div><strong>${escapeHtml(option.name)}</strong><small>${escapeHtml(option.note)}</small></div><div class="restaurant-meta"><b>${escapeHtml(option.rating)}</b><span>${escapeHtml(option.price)}</span><a class="medical-map-link" target="_blank" rel="noopener" href="${nearbyMapsUrl(option.query||option.name,item)}">🗺️ ${copy?'الخريطة':'Map'}</a></div></article>`).join(''); const allMapUrl=nearbyMapsUrl('restaurants',item); const actions=`<div class="kids-actions"><a class="feature-action" target="_blank" rel="noopener" href="${allMapUrl}">🗺️ ${copy?'شاهد المطاعم القريبة على Maps':'View nearby restaurants on Maps'}</a></div>`; const notice = options.some(option => option.generic) ? (copy ? 'افتح الخريطة لرؤية المطاعم حول هذه المحطة مع تقييماتها وساعات عملها.' : 'Open the map to see restaurants around this stop with their ratings and hours.') : (copy ? 'بيانات ديمو مستندة إلى لقطات قوائم حديثة؛ راجع ساعات العمل والقائمة والتقييم قبل الذهاب.' : 'Prototype data based on recent listing snapshots; verify hours, menu, and rating before visiting.'); openModal({title:copy?`🍽️ أين آكل قرب ${item.name}؟`:`🍽️ Where to eat near ${item.name}?`,descriptionHtml:`${dietary}<div class="restaurant-list">${cards}</div>${actions}<p class="restaurant-notice">ⓘ ${notice}</p>`,fields:[],submitLabel:copy?'فهمت':'Got it',onSubmit:()=>{}}); }

function renderStops() {
  const items = trip().stops[selectedDay] || [];
  $('#route').innerHTML = items.length ? items.map((item,index) => `<div class="stop"><span class="time">${escapeHtml(formatItineraryTime(item.time))}</span><button type="button" class="place place-button ${index===activeMapStop?'selected-stop':''}" data-map-stop="${index}">${item.photo ? `<img class="place-photo" src="${escapeHtml(item.photo)}" alt="${escapeHtml(item.name)}">` : ''}<strong>${escapeHtml(item.name)}${item.stay ? ` <b class="stay-badge">${state.language==='ar'?'إقامة':'Stay'}</b>` : ''}</strong><small>${escapeHtml(item.detail || '')}</small>${index ? `<em class="travel-time">↔ ${escapeHtml(item.travelFromPrevious || (state.language==='ar'?'١٠ دقائق تقريبًا':'About 10 min'))}</em>` : `<em class="travel-time start">● ${escapeHtml(item.travelFromPrevious || (state.language==='ar'?'بداية اليوم':'Day start'))}</em>`}<span class="tag">${escapeHtml(item.length || t('addDetail'))}</span></button><span class="place-icon">${escapeHtml(stopIcon(item))}</span><div class="stop-actions"><button type="button" class="stop-details" data-stop-details="${index}">ⓘ ${state.language==='ar'?'عن المنطقة':'About area'}</button><button type="button" class="stop-details food-details" data-stop-food="${index}">🍽️ ${state.language==='ar'?'أين آكل؟':'Where to eat?'}</button><button type="button" class="stop-details kids-details" data-stop-kids="${index}">🧒 ${state.language==='ar'?'ألعاب أطفال':'Kids'}</button><button type="button" class="stop-details medical-details" data-stop-medical="${index}">🏥 ${state.language==='ar'?'مراكز طبية':'Medical'}</button><button type="button" class="stop-details exchange-details" data-stop-exchange="${index}">💱 ${state.language==='ar'?'صرافة':'Exchange'}</button><button type="button" class="stop-details hotel-details" data-stop-hotels="${index}">🏨 ${state.language==='ar'?'فنادق':'Hotels'}</button><button type="button" class="stop-details" data-stop-edit="${index}">✎ ${state.language==='ar'?'تعديل':'Edit'}</button><button type="button" class="stop-details" data-stop-duplicate="${index}">⧉</button><button type="button" class="stop-details" data-stop-up="${index}" ${index?'':'disabled'}>↑</button><button type="button" class="stop-details" data-stop-down="${index}" ${index<items.length-1?'':'disabled'}>↓</button><button type="button" class="stop-details delete-stop" data-stop-delete="${index}">×</button></div></div>`).join('') : `<p style="color:var(--muted);font-size:13px;padding:10px 0">${t('empty')}</p>`;
  document.querySelectorAll('[data-map-stop]').forEach(button => button.addEventListener('click', () => focusMapStop(Number(button.dataset.mapStop))));
  document.querySelectorAll('[data-stop-details]').forEach(button => button.addEventListener('click', () => showStopGuide(Number(button.dataset.stopDetails))));
  document.querySelectorAll('[data-stop-food]').forEach(button => button.addEventListener('click', () => openNearbyServices(Number(button.dataset.stopFood), 'food', showStopFoodGuide)));
  document.querySelectorAll('[data-stop-kids]').forEach(button => button.addEventListener('click', () => openNearbyServices(Number(button.dataset.stopKids), 'kids', index => showStopKidsGuide(index))));
  document.querySelectorAll('[data-stop-medical]').forEach(button => button.addEventListener('click', () => openNearbyServices(Number(button.dataset.stopMedical), 'medical', openMedicalCenters)));
  document.querySelectorAll('[data-stop-exchange]').forEach(button => button.addEventListener('click', () => openNearbyServices(Number(button.dataset.stopExchange), 'exchange', openExchangePlaces)));
  document.querySelectorAll('[data-stop-hotels]').forEach(button => button.addEventListener('click', () => openNearbyServices(Number(button.dataset.stopHotels), 'hotels', showStopHotelsFallback)));
  const updateStops=()=>{save();renderTrip();if(activeView==='intelligence')showView('intelligence');};
  document.querySelectorAll('[data-stop-duplicate]').forEach(button=>button.addEventListener('click',()=>{itineraryManager.duplicate(trip(),selectedDay,Number(button.dataset.stopDuplicate));updateStops();}));
  document.querySelectorAll('[data-stop-up],[data-stop-down]').forEach(button=>button.addEventListener('click',()=>{const from=Number(button.dataset.stopUp ?? button.dataset.stopDown),to=button.dataset.stopUp!==undefined?from-1:from+1;itineraryManager.move(trip(),selectedDay,from,selectedDay,to);updateStops();}));
  document.querySelectorAll('[data-stop-delete]').forEach(button=>button.addEventListener('click',()=>{const index=Number(button.dataset.stopDelete);confirmAction({title:state.language==='ar'?'حذف المحطة؟':'Delete stop?',description:state.language==='ar'?'يمكنك استعادتها بزر التراجع من ذكاء الرحلة.':'You can restore it with Undo in Trip Intelligence.',onConfirm:()=>{itineraryManager.remove(trip(),selectedDay,index);updateStops();}});}));
  document.querySelectorAll('[data-stop-edit]').forEach(button=>button.addEventListener('click',()=>{const index=Number(button.dataset.stopEdit), stop=trip().stops[selectedDay]?.[index];if(!stop)return;openModal({title:state.language==='ar'?'تعديل المحطة':'Edit stop',description:state.language==='ar'?'أي تعديل يحدّث الخريطة وتحليل الرحلة.':'Changes update the map and trip analysis.',fields:[{name:'name',label:state.language==='ar'?'الاسم':'Name',value:stop.name,required:true},{name:'time',label:state.language==='ar'?'الوقت':'Time',type:'time',value:stop.time,required:true},{name:'length',label:state.language==='ar'?'مدة الزيارة':'Visit duration',value:stop.length||''},{name:'cost',label:state.language==='ar'?'تكلفة تقديرية':'Estimated cost',type:'number',value:stop.cost||'',min:0}],submitLabel:state.language==='ar'?'حفظ التعديل':'Save changes',onSubmit:values=>{if(!values.name.trim())return false;itineraryManager.snapshot(trip());Object.assign(stop,{name:values.name.trim(),time:values.time,length:values.length.trim()||stop.length,cost:values.cost===''?undefined:Number(values.cost)});updateStops();}});}));
  const count = items.length;
  const mapCaption = $('.mapcaption');
  if (mapCaption) mapCaption.textContent = `📍 ${count} ${t('places')}`;
}
function renderDays() {
  const row = $('.days');
  const hasDestinations = Boolean(trip().destinations?.some(destination => destination.city || destination.country) || trip().country);
  if (!hasDestinations) { row.innerHTML = ''; return; }
  const destinations = trip().destinations?.length ? trip().destinations : [{city:trip().country || (state.language === 'ar' ? 'الوجهة' : 'Destination')}];
  row.innerHTML = Array.from({ length: Math.min(trip().days, 14) }, (_, i) => { const destination = destinationForDay(i, destinations); const city = destination.city || destination.country; const dateLabel = formatTripDate(trip(), i, {day:'numeric',month:'short'}) || (state.language === 'ar' ? 'التاريخ غير محدد' : 'Date not set'); return `<button class="day ${i === selectedDay ? 'active' : ''}" data-day="${i}" data-map-destination="${Math.max(0, destinations.indexOf(destination))}"><b>${state.language === 'ar' ? `اليوم ${i + 1}` : `Day ${i + 1}`}</b><small>${escapeHtml(dateLabel)} · ${escapeHtml(city)}</small></button>`; }).join('');
  row.querySelectorAll('.day').forEach(button => button.addEventListener('click', () => { selectItineraryDay(Number(button.dataset.day), Number(button.dataset.mapDestination)); focusMapDestination(Number(button.dataset.mapDestination), true); renderDays(); renderStops(); }));
}
function focusMapDestination(index, scrollToMap = false) { selectItineraryDestination(index); renderRouteMap(); const map = document.querySelector('.mapcard'); map?.classList.remove('map-focused'); requestAnimationFrame(() => map?.classList.add('map-focused')); if (scrollToMap) map?.scrollIntoView({behavior:'smooth',block:'center'}); }
function focusMapStop(index) { selectItineraryStop(index); renderRouteMap(); renderStops(); const map = document.querySelector('.mapcard'); map?.classList.remove('map-focused'); requestAnimationFrame(() => map?.classList.add('map-focused')); map?.scrollIntoView({behavior:'smooth',block:'center'}); }
function renderBudget() {
  const current = trip();
  const summary = getBudgetSummary(current), percentage = Math.min(100, Math.round(summary.utilization));
  $('.ring').style.background = `conic-gradient(#2F7D70 0 ${percentage}%,#E9EFEB ${percentage}%)`;
  $('.ring').dataset.progress = `${percentage}%`;
  $('.ring').setAttribute('aria-label', `${percentage}%`);
  $('.amount').innerHTML = `${formatMoney(summary.actual, summary.baseCurrency)} <small>${state.language === 'ar' ? 'من' : 'of'} ${formatMoney(summary.total, summary.baseCurrency)}</small>`;
  $('.progress i').style.width = `${percentage}%`;
  $('.budgetrow small').textContent = `${t('left')} ${formatMoney(Math.max(0, summary.remaining), summary.baseCurrency)}`;
}
function renderRouteMap() {
  const container = $('#routeMapContent');
  if (!container) return;
  const copy = state.language === 'ar';
  const hasDestination = Boolean(trip().destinations?.some(destination => destination.city || destination.country) || trip().country);
  if (!hasDestination) {
    container.innerHTML = `<div class="empty-map"><span>🌍</span><strong>${copy?'اختر وجهة لعرض الخريطة':'Choose a destination to view the map'}</strong><p>${copy?'ستظهر خريطة رحلتك بعد اختيار الدولة والمدينة.':'Your trip map will appear after choosing a country and city.'}</p></div>`;
    const mapCopy = document.querySelector('.route-map-copy');
    if (mapCopy) { mapCopy.querySelector('small').textContent = copy ? 'MAP PREVIEW' : 'MAP PREVIEW'; mapCopy.querySelector('h3').textContent = copy ? 'خريطة رحلتك' : 'Your trip map'; mapCopy.querySelector('p').textContent = copy ? 'أضف وجهة لبدء التخطيط.' : 'Add a destination to start planning.'; }
    $('.mapbadge').textContent = copy ? '🗺️　مسار الرحلة' : '🗺️　Trip route';
    return;
  }
  const destinations = Array.isArray(trip().destinations) && trip().destinations.length ? trip().destinations : [{city:trip().country,country:trip().country || ''}];
  const dayStops = trip().stops[selectedDay] || [];
  const selectedStop = activeMapStop === null ? null : dayStops[activeMapStop];
  const selectedDestination = destinations[activeMapDestination] || destinations[0];
  if (!navigator.onLine) {
    container.innerHTML = `<div class="offline-map"><strong>${copy ? 'الخريطة غير متاحة دون إنترنت' : 'Map unavailable offline'}</strong><p>${copy ? 'تبقى محطاتك محفوظة ويمكنك اختيارها لمراجعة تفاصيلها. Google Maps والخدمات الخارجية تحتاج اتصالًا.' : 'Your saved stops remain available. Google Maps and external services need a connection.'}</p><div class="offline-stops">${dayStops.map((stop,index) => `<button type="button" data-offline-map-stop="${index}">📍 ${escapeHtml(stop.name)}</button>`).join('') || `<span>${copy ? 'لا توجد محطات لهذا اليوم.' : 'No stops for this day.'}</span>`}</div></div>`;
    container.querySelectorAll('[data-offline-map-stop]').forEach(button => button.addEventListener('click', () => focusMapStop(Number(button.dataset.offlineMapStop))));
    $('.mapbadge').textContent = copy ? '🗺️　مسار الرحلة · دون إنترنت' : '🗺️　Trip route · Offline';
    return;
  }
  const mapCountry = selectedDestination.country || trip().country || '';
  const previousStop = selectedStop && activeMapStop > 0 ? dayStops[activeMapStop - 1] : null;
  const mapData = geographicMapProvider.getMapData({destination:selectedDestination, stops:dayStops, selectedStop, previousStop, country:mapCountry});
  const activeLabel = selectedStop ? `${previousStop ? `${previousStop.name} ← ` : ''}${selectedStop.name}` : mapData.target;
  const mapTitle = selectedDestination.city || selectedDestination.country || trip().country || (copy ? 'وجهة الرحلة' : 'Trip destination');
  container.innerHTML = `<iframe class="google-map-frame" title="${copy?'خريطة Google لموقع الرحلة':'Google map for the trip location'}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${mapData.embedUrl}"></iframe><div class="google-map-status"><strong>${copy?'خريطة Google التفاعلية':'Interactive Google Map'}</strong><span>${escapeHtml(activeLabel)}</span>${selectedStop ? `<small>${escapeHtml(selectedStop.travelFromPrevious || (copy?'وقت تقديري':'Estimated time'))}</small>` : ''}${mapData.directionsUrl ? `<a class="map-directions" href="${escapeHtml(mapData.directionsUrl)}" target="_blank" rel="noopener">🧭 ${copy?'الاتجاهات في Google Maps':'Directions in Google Maps'}</a>` : ''}</div>`;
  const mapCopy = document.querySelector('.route-map-copy');
  if (mapCopy) {
    mapCopy.querySelector('small').textContent = copy ? 'GOOGLE MAPS · الرحلة الحالية' : 'GOOGLE MAPS · CURRENT TRIP';
    mapCopy.querySelector('h3').textContent = copy ? `محطات ${mapTitle}` : `${mapTitle} stops`;
    mapCopy.querySelector('p').textContent = copy ? 'اختر يومًا أو محطة من البرنامج لعرض موقعها.' : 'Choose a day or stop from the itinerary to view its location.';
  }
  $('.mapbadge').textContent = copy ? `🗺️　مسار الرحلة · ${destinations.length} ${destinations.length === 1 ? 'مدينة' : 'مدن'}` : `🗺️　Trip route · ${destinations.length} ${destinations.length === 1 ? 'city' : 'cities'}`;
}
function exportTreasureMapLegacy() {
  const copy = state.language === 'ar';
  const days = Array.from({length: trip().days}, (_, day) => ({day, stops: trip().stops[day] || []})).filter(item => item.stops.length);
  if (!days.length) { showToast(copy ? 'أضف محطة واحدة على الأقل لتصدير الخريطة.' : 'Add at least one stop to export a map.'); return; }
  const destinations = trip().destinations?.length ? trip().destinations : [{city:trip().country || ''}];
  const width = 1200, height = Math.max(900, 330 + days.length * 245), footerY = height - 92;
  let dayRoutes = days.map(({day, stops}, dayIndex) => {
    const city = destinationForDay(day, destinations)?.city || trip().country;
    const previousCity = dayIndex ? (destinationForDay(days[dayIndex - 1].day, destinations)?.city || trip().country) : '';
    const baseY = 250 + dayIndex * 225, routeWidth = 860, startX = 170;
    const positions = stops.map((stop, index) => ({x:startX + (stops.length === 1 ? routeWidth / 2 : index * routeWidth / (stops.length - 1)),y:baseY + (index % 2 ? 38 : -38)}));
    const cityDirection = previousCity ? (copy ? `من ${previousCity} إلى ${city} · ${stops[0].travelFromPrevious || 'وقت الانتقال قابل للتعديل'}` : `${previousCity} → ${city} · ${stops[0].travelFromPrevious || 'Transfer time editable'}`) : (copy ? `بداية الرحلة · ${city}` : `Trip start · ${city}`);
    const lines = positions.slice(1).map((position, index) => { const from=positions[index], time=escapeHtml(stops[index + 1].travelFromPrevious || (copy?'وقت الانتقال':'Transfer time')); return `<line x1="${from.x + 35}" y1="${from.y}" x2="${position.x - 35}" y2="${position.y}" stroke="#D69753" stroke-width="5" stroke-dasharray="10 10" marker-end="url(#arrow)"/><rect x="${(from.x + position.x) / 2 - 62}" y="${(from.y + position.y) / 2 - 16}" width="124" height="27" rx="13" fill="#FFF7E4" stroke="#DECBA4"/><text x="${(from.x + position.x) / 2}" y="${(from.y + position.y) / 2 + 3}" fill="#9A5C20" font-family="Arial, sans-serif" font-size="11" font-weight="700" text-anchor="middle">${time}</text>`; }).join('');
    const markers = stops.map((stop, index) => { const position=positions[index], words=stop.name.split(' '), split=Math.ceil(words.length / 2), lineOne=escapeHtml(words.slice(0, split).join(' ')), lineTwo=escapeHtml(words.slice(split).join(' ')); const marker=stop.stay?'⌂':/معبد|دير|كنيسة/.test(stop.name)?'✣':/بحيرة|سيفان/.test(stop.name)?'≈':/سوق|شارع/.test(stop.name)?'⚑':/قلعة/.test(stop.name)?'♜':'✦'; return `<g><circle cx="${position.x}" cy="${position.y}" r="31" fill="${stop.stay?'#F2A65A':'#123B39'}" stroke="#FFF9E9" stroke-width="7"/><text x="${position.x}" y="${position.y + 7}" fill="#FFFFFF" font-family="Georgia, serif" font-size="21" font-weight="700" text-anchor="middle">${marker}</text><text x="${position.x}" y="${position.y + 58}" fill="#123B39" font-family="Georgia, serif" font-size="12" font-weight="700" text-anchor="middle">${lineOne}</text>${lineTwo ? `<text x="${position.x}" y="${position.y + 75}" fill="#123B39" font-family="Georgia, serif" font-size="12" font-weight="700" text-anchor="middle">${lineTwo}</text>` : ''}</g>`; }).join('');
    return `<g><rect x="70" y="${baseY - 95}" width="1060" height="190" rx="20" fill="#FFF9EB" stroke="#DECBA4"/><text x="103" y="${baseY - 61}" fill="#123B39" font-family="Arial, sans-serif" font-size="20" font-weight="700">${copy?`اليوم ${day + 1}`:`DAY ${day + 1}`} · ${escapeHtml(city)}</text><text x="103" y="${baseY - 35}" fill="#9A5C20" font-family="Arial, sans-serif" font-size="13" font-weight="700">${escapeHtml(cityDirection)}</text>${lines}${markers}</g>`;
  }).join('');
  const cartoonScenery = `<g opacity=".92"><path d="M70 205 L185 145 L285 205 L400 110 L530 205" fill="none" stroke="#8DB8B0" stroke-width="11" stroke-linecap="round"/><path d="M70 205 L185 145 L285 205 L400 110 L530 205" fill="none" stroke="#E9F3EE" stroke-width="4" stroke-linecap="round"/><path d="M740 205 L845 125 L950 205 L1040 150 L1130 205" fill="#B9D7CF" stroke="#79AA9F" stroke-width="4" stroke-linejoin="round"/><path d="M70 ${footerY - 26} C190 ${footerY - 145}, 320 ${footerY + 16}, 455 ${footerY - 74} S735 ${footerY - 114}, 875 ${footerY - 35} S1030 ${footerY - 120}, 1130 ${footerY - 48} L1130 ${footerY + 2} L70 ${footerY + 2} Z" fill="#BFE0B7"/><path d="M80 ${footerY - 7} C250 ${footerY - 78}, 372 ${footerY + 28}, 520 ${footerY - 22} S820 ${footerY - 88}, 1115 ${footerY - 12}" fill="none" stroke="#F2D18D" stroke-width="13" stroke-linecap="round"/><g fill="#FFFFFF" stroke="#C6DDD8" stroke-width="2"><path d="M125 172 C125 157 144 153 153 164 C160 145 190 150 190 171 C210 169 215 189 194 191 L145 191 C123 191 112 180 125 172Z"/><path d="M930 98 C930 83 949 79 958 90 C965 71 995 76 995 97 C1015 95 1020 115 999 117 L950 117 C928 117 917 106 930 98Z"/></g><g transform="translate(1040 ${footerY - 145})"><circle cx="0" cy="0" r="25" fill="#FCE4A0"/><path d="M0-39V-56M0 39V56M-39 0H-56M39 0H56M-28-28L-40-40M28 28L40 40M28-28L40-40M-28 28L-40 40" stroke="#F2A65A" stroke-width="5" stroke-linecap="round"/></g></g>`;
  const antiqueParchment = `<g><path d="M45 46 Q95 24 165 46 Q230 60 292 38 Q368 21 438 47 Q515 62 586 39 Q660 20 740 47 Q817 62 885 38 Q965 17 1041 47 Q1110 31 1154 67 L1138 154 Q1168 235 1142 309 Q1164 383 1139 462 Q1165 542 1138 620 Q1161 706 1136 ${height - 62} Q1061 ${height - 27} 991 ${height - 50} Q922 ${height - 26} 850 ${height - 49} Q770 ${height - 24} 699 ${height - 48} Q618 ${height - 26} 541 ${height - 50} Q464 ${height - 25} 391 ${height - 49} Q318 ${height - 25} 247 ${height - 48} Q166 ${height - 25} 96 ${height - 53} L60 ${height - 141} Q29 ${height - 76} 57 ${height - 16} Q26 ${height - 84} 58 ${height - 230} Q32 ${height - 309} 59 ${height - 388} Q30 ${height - 468} 59 ${height - 547} Q28 ${height - 625} 60 ${height - 704} Q27 106 45 46Z" fill="#D9A553" stroke="#69391E" stroke-width="11"/><path d="M61 62 Q110 46 168 63 Q230 77 294 56 Q368 42 438 64 Q514 80 584 57 Q662 39 738 65 Q816 79 884 57 Q962 37 1039 66 Q1101 51 1135 82 L1122 158 Q1145 232 1124 306 Q1148 382 1123 457 Q1147 534 1121 610 Q1142 687 1121 ${height - 75} Q1055 ${height - 47} 991 ${height - 65} Q921 ${height - 43} 851 ${height - 65} Q771 ${height - 42} 699 ${height - 64} Q619 ${height - 43} 542 ${height - 66} Q464 ${height - 42} 392 ${height - 65} Q318 ${height - 43} 248 ${height - 64} Q175 ${height - 42} 105 ${height - 68} L76 ${height - 145} Q49 ${height - 83} 75 ${height - 18} Q48 ${height - 89} 75 ${height - 230} Q49 ${height - 311} 76 ${height - 389} Q49 ${height - 469} 76 ${height - 547} Q47 ${height - 626} 75 ${height - 704} Q45 112 61 62Z" fill="#EBC57B" opacity=".8"/><g fill="none" stroke="#61391F" stroke-width="4" stroke-linecap="round" opacity=".7"><path d="M99 178 q12-12 24 0 q12 12 24 0 q12-12 24 0 M975 177 q12-12 24 0 q12 12 24 0 q12-12 24 0 M92 ${footerY - 35} q12-12 24 0 q12 12 24 0 q12-12 24 0 M1000 ${footerY - 38} q12-12 24 0 q12 12 24 0 q12-12 24 0"/><path d="M120 220 l23-38 l22 38 l20-26 l21 26 M960 216 l23-37 l22 37 l20-25 l21 25"/><path d="M135 ${footerY - 170} q24-32 48 0 M1010 ${footerY - 170} q24-32 48 0"/></g><g transform="translate(1035 114)" fill="none" stroke="#61391F" stroke-width="5"><circle r="55"/><circle r="14"/><path d="M0-73V73M-73 0H73M-47-47L47 47M47-47L-47 47"/><path d="M0-49L12 0L0 49L-12 0Z" fill="#9C3321"/><text x="0" y="-82" fill="#61391F" stroke="none" font-family="Georgia" font-size="18" text-anchor="middle">N</text></g><g transform="translate(135 ${footerY - 125})" fill="none" stroke="#61391F" stroke-width="5" stroke-linecap="round"><path d="M0 52 Q40 6 80 52 Q40 72 0 52Z"/><path d="M39 49 V-55 M39-49 L-10 23 L39 23 M39-49 L86 23 L39 23"/><path d="M39 4 L76 38"/></g><g transform="translate(101 ${footerY - 308})" stroke="#61391F" stroke-width="5" fill="none"><path d="M0 86 Q25 15 50 86 M25 55 V120 M25 48 Q-10 22 -26 38 M25 42 Q60 16 76 33"/></g><text x="600" y="103" fill="#61391F" font-family="Georgia, serif" font-size="43" font-weight="700" text-anchor="middle">${escapeHtml(trip().name)}</text><text x="600" y="139" fill="#8D321E" font-family="Georgia, serif" font-size="18" letter-spacing="4" text-anchor="middle">${copy?'خريطة كنز الرحلة':'TRAVEL TREASURE MAP'}</text></g>`;
  dayRoutes = `${antiqueParchment}${cartoonScenery}${dayRoutes}`;
  dayRoutes = dayRoutes.replaceAll('fill="#FFF9EB"', 'fill="#EBC57B" fill-opacity=".78"').replaceAll('stroke="#DECBA4"', 'stroke="#6B3C20"').replaceAll('stroke="#D69753"', 'stroke="#A63122"');
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#D69753"/></marker><pattern id="grain" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#B38B4C" opacity=".12"/></pattern></defs><rect width="${width}" height="${height}" fill="#F6E8C9"/><rect x="26" y="26" width="1148" height="${height - 52}" rx="24" fill="#FFF7E4" stroke="#B99055" stroke-width="3"/><rect x="26" y="26" width="1148" height="${height - 52}" rx="24" fill="url(#grain)"/><text x="600" y="92" fill="#123B39" font-family="Georgia, serif" font-size="40" font-weight="700" text-anchor="middle">${escapeHtml(trip().name)}</text><text x="600" y="129" fill="#9A5C20" font-family="Arial, sans-serif" font-size="17" letter-spacing="3" text-anchor="middle">${copy?'خريطة المغامرة · كل الأيام':'ADVENTURE MAP · FULL ITINERARY'}</text><g transform="translate(1060 100)"><circle cx="0" cy="0" r="43" fill="#FFFDF6" stroke="#B99055" stroke-width="3"/><path d="M0-33 L10 0 L0 33 L-10 0 Z" fill="#123B39"/><path d="M-33 0 L0 10 L33 0 L0-10 Z" fill="#F2A65A"/><text x="0" y="-50" font-family="Arial" font-size="14" text-anchor="middle">N</text></g>${dayRoutes}<rect x="72" y="${footerY}" width="1056" height="56" rx="16" fill="#123B39"/><text x="600" y="${footerY + 36}" fill="#FFF7E4" font-family="Arial, sans-serif" font-size="17" text-anchor="middle">${copy?'✦ الأسهم تبيّن اتجاه التنقل، والوسم فوق كل خط يبيّن وقت الانتقال':'✦ Arrows show travel direction; each route label shows transfer time'}</text></svg>`;
  svg = svg.replaceAll('#123B39', '#61391F').replaceAll('#F2A65A', '#A63122').replaceAll('#D69753', '#A63122');
  const blob = new Blob([svg], {type:'image/svg+xml;charset=utf-8'});
  const url = URL.createObjectURL(blob), link = document.createElement('a');
  link.href = url; link.download = 'treasure-map-full-itinerary.svg'; document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  showToast(copy ? 'تم تنزيل خريطة الرحلة الكاملة.' : 'Full itinerary map downloaded.');
}
function exportTreasureMap() {
  const routeLocations=Array.from({length:trip().days},(_,day)=>(trip().stops[day]||[]).map((stop,index)=>{const location=geographicMapProvider.getDestinationCoordinates({...stop,id:`export-${day}-${index}`});return location?{...location,stop,day,index}:null;})).flat().filter(Boolean);
  const exported = treasureMapExporter.export({trip:trip(), language:state.language, routeLocations});
  if (exported) showToast(state.language === 'ar' ? 'تم تنزيل خريطة الرحلة الكاملة.' : 'Full itinerary map downloaded.');
}
function translate() {
  const en = state.language === 'en';
  itineraryController.loadItinerary(trip());
  document.documentElement.lang = state.language;
  document.documentElement.dir = en ? 'ltr' : 'rtl';
  $('#langBtn').innerHTML = en
    ? '<svg class="language-flag" viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" rx="2" fill="#fff"/><rect width="8" height="20" rx="2" fill="#EF3340"/><rect x="8" width="22" height="6.67" fill="#009A49"/><rect x="8" y="13.33" width="22" height="6.67" fill="#000"/></svg>'
    : '<svg class="language-flag" viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" rx="2" fill="#012169"/><path d="M0 0 30 20M30 0 0 20" stroke="#fff" stroke-width="5"/><path d="M0 0 30 20M30 0 0 20" stroke="#C8102E" stroke-width="2"/><path d="M15 0v20M0 10h30" stroke="#fff" stroke-width="6"/><path d="M15 0v20M0 10h30" stroke="#C8102E" stroke-width="3"/></svg>';
  $('#langBtn').setAttribute('aria-label', en ? 'Switch to Arabic' : 'Switch to English');
  $('#langBtn').title = en ? 'العربية' : 'English';
  $('#appVersion').textContent = en ? `v${APP_VERSION} · Published` : `الإصدار v${APP_VERSION} · منشور`;
  $('.user-greeting').textContent = state.language === 'ar' ? `أهلًا، ${state.profile.name || 'صديقنا'}` : `Hi, ${state.profile.name || 'traveler'}`;
  $('.headingrow h1').textContent = t('heading');
  $('.headingrow p').textContent = t('subheading');
  const labelWithIcon = (target, iconName, label, size=16) => { const element=$(target); if(element) element.innerHTML=`${icon(iconName,{size})}<span>${label}</span>`; };
  document.querySelectorAll('[data-icon]').forEach(element=>applyIcon(element,element.dataset.icon,Number(element.dataset.iconSize)||20));
  labelWithIcon('#newTrip','plus',t('newTrip'));
  labelWithIcon('#tripSafety','shield',en ? 'Trip safety' : 'تنبيهات الرحلة',15);
  $('#tripSafetyTitle').textContent = en ? 'Important safety notes before your trip' : 'تنبيهات مهمة قبل الرحلة';
  $('#tripSafetyNote').textContent = en ? 'Review restricted areas and local rules before you leave.' : 'راجع المناطق المقيّدة والقوانين المحلية قبل الانطلاق.';
  labelWithIcon('#localGuideDashboard','compass',en ? 'Local Guide' : 'الدليل المحلي');
  labelWithIcon('#intelligenceDashboard','chart',en ? 'Trip intelligence' : 'ذكاء الرحلة');
  labelWithIcon('#exportDashboard','download',en ? 'Export trip' : 'تصدير الرحلة');
  labelWithIcon('#installApp','download',en ? 'Install app' : 'تثبيت التطبيق');
  labelWithIcon('#exportTreasureMap','fileDown',en ? 'Save adventure map' : 'احفظ خريطة المغامرة',15);
  $('.it-head h3').textContent = t('itinerary');
  $('#addStop').textContent = t('addStop');
  $('.budget .cardtitle h3').textContent = t('budget');
  $('#editBudget').textContent = t('edit');
  const tipTitle = $('.tip .cardtitle h3');
  if (tipTitle) tipTitle.textContent = t('tip');
  $('.stats .pill:nth-child(1)').textContent = `📍　${tripData().saved.length} ${t('saved')}`;
  $('.stats .pill:nth-child(2)').textContent = `☀️　${state.profile.weatherPreferences.length ? state.profile.weatherPreferences.join(' · ') : t('weather')}`;
  const remainingDays = daysUntilTrip();
  $('.stats .pill:nth-child(3)').textContent = remainingDays === null
    ? (en ? '✈️　Choose a start date' : '✈️　اختر تاريخ البداية')
    : remainingDays < 0
      ? (en ? '✈️　Trip has started' : '✈️　بدأت الرحلة')
      : (en ? `✈️　${remainingDays} days remaining` : `✈️　باقي ${new Intl.NumberFormat('ar').format(remainingDays)} يوم`);
  $('#headerSignOut').textContent = en ? 'Sign out' : 'تسجيل الخروج';
  $('#headerSignOut').hidden = !authSession()?.accessToken;
  $('.crumb').textContent = en ? 'Workspace / My trips' : 'مساحة العمل / رحلاتي';
  $('.trip-switcher-label').textContent = en ? 'Current trip' : 'الرحلة الحالية';
  const tripSwitcher = $('#topTripSelect').closest('.trip-switcher');
  const isCreatedTrip = item => item.id !== 'new-trip-draft' && Boolean(item.name?.trim()) && Boolean(item.destinations?.some(destination => destination.city && destination.country)) && !/^(untitled trip|رحلة بلا اسم)$/i.test(item.name.trim());
  const hasCreatedTrip = state.trips.some(isCreatedTrip);
  tripSwitcher.hidden = !hasCreatedTrip;
  const topTripSelect = $('#topTripSelect');
  topTripSelect.setAttribute('aria-label', en ? 'Current trip' : 'الرحلة الحالية');
  topTripSelect.innerHTML = state.trips.map((item,index) => ({item,index})).filter(({item}) => isCreatedTrip(item)).map(({item,index}) => {
    const title = item.name?.trim() || (en ? 'Untitled trip' : 'رحلة بلا اسم');
    const destination = destinationNames(item) || item.country;
    return `<option value="${index}" ${index === state.activeTrip ? 'selected' : ''}>${escapeHtml(destination ? `${title} · ${destination}` : title)}</option>`;
  }).join('');
  topTripSelect.onchange = event => activateTrip(Number(event.target.value));
  $('#tripTitle').textContent = trip().name;
  $('#tripMeta').textContent = `${destinationNames()} · ${formatTripDateRange()} · ${trip().days} ${en ? 'days' : 'أيام'} · ${travelerTotal()} ${en ? 'travelers' : 'مسافرين'}`;
  $('.dates').textContent = formatTripDateRange();
  renderRouteMap();
  updateConnectionStatus();
  renderDays(); renderStops(); renderBudget();
  renderBorderAlerts();
  if (borderAssessmentTripId !== borderKey(trip())) void loadBorderAssessment();
  if (activeView !== 'home') showView(activeView);
}
function renderTrip() {
  itineraryController.loadItinerary(trip());
  $('#tripTitle').textContent = trip().name;
  $('#tripMeta').textContent = `${destinationNames()} · ${formatTripDateRange()} · ${trip().days} ${state.language === 'ar' ? 'أيام' : 'days'} · ${travelerTotal()} ${state.language === 'ar' ? 'مسافرين' : 'travelers'}`;
  $('.dates').textContent = formatTripDateRange();
  renderRouteMap(); renderDays(); renderStops(); renderBudget();
  renderBorderAlerts();
  if (borderAssessmentTripId !== borderKey(trip())) void loadBorderAssessment();
}
function intelligenceSnapshot() { const analysis=analyzeTrip(trip()), score=scoreTrip(trip(),analysis); return {analysis,score}; }
function intelligenceLabel(score, copy) { const labels={Excellent:copy?'ممتاز':'Excellent',Good:copy?'جيد':'Good','Needs Improvement':copy?'يحتاج تحسين':'Needs Improvement','Needs Attention':copy?'يحتاج اهتمام':'Needs Attention'}; return labels[score.classification]; }
function intelligenceHtml(copy) { const {analysis,score}=intelligenceSnapshot(), names=copy?{geographic:'كفاءة المسار',schedule:'واقعية الوقت',daily:'توازن الأيام',budget:'الميزانية',preparation:'التحضير'}:{geographic:'Route efficiency',schedule:'Schedule feasibility',daily:'Daily balance',budget:'Budget planning',preparation:'Preparation'}; const issueText=analysis.issues.length?analysis.issues.slice(0,6).map(item=>`<article class="intel-issue ${item.level}"><span>${item.level==='critical'?'⛔':item.level==='warning'?'⚠️':'✦'}</span><div><b>${escapeHtml(item.title)}</b><small>${escapeHtml(item.description)}</small></div>${item.action?`<button class="feature-action" data-intel-action="${item.action}" data-intel-day="${item.day??''}">${copy?'راجع':'Review'}</button>`:''}</article>`).join(''):`<div class="intel-empty">✓ ${copy?'لا توجد مشاكل زمنية حرجة في البيانات المتاحة.':'No critical schedule issues in the available data.'}</div>`; return `<section class="intelligence-view"><div class="intel-summary feature-card"><div class="intel-score"><b>${score.overall}</b><span>/100</span></div><div><span class="guide-eyebrow">TRIP INTELLIGENCE · RULE-BASED</span><h3>${copy?'جودة رحلتك:':'Trip quality:'} ${intelligenceLabel(score,copy)}</h3><p>${copy?'تقييم تجريبي يعتمد على البرنامج والميزانية والتحضير المتاحين؛ ليس ضمانًا للسلامة أو لإمكانية التنفيذ.':'A prototype score based on available itinerary, budget, and preparation data; not a safety or feasibility guarantee.'}</p></div><button class="primary" data-review-trip>${copy?'راجع رحلتي':'Review My Trip'}</button></div><div class="intel-dimensions">${Object.entries(score.dimensions).map(([key,value])=>`<article class="feature-card"><small>${names[key]}</small><b>${value}%</b><i><span style="width:${value}%"></span></i></article>`).join('')}</div><section class="feature-card"><div class="cardtitle"><h3>${copy?'نتائج قابلية الرحلة':'Feasibility findings'}</h3><span>${analysis.issues.filter(item=>item.level==='critical').length} ${copy?'حرج':'critical'} · ${analysis.issues.filter(item=>item.level==='warning').length} ${copy?'تنبيه':'warnings'}</span></div>${issueText}<p class="intel-note">${copy?`بيانات غير كافية: ${analysis.information.missingCosts} محطات بلا تكلفة، و${analysis.information.coordinatesAvailable} محطات فقط بإحداثيات.`:`Insufficient data: ${analysis.information.missingCosts} stops have no cost, and only ${analysis.information.coordinatesAvailable} stops have coordinates.`}</p></section>${replanningHtml(copy)}<section class="feature-card"><div class="cardtitle"><h3>${copy?'تعديل البرنامج':'Smart itinerary editor'}</h3><div><button class="feature-action" data-intel-undo ${itineraryManager.undoStack.length?'':'disabled'}>${copy?'تراجع':'Undo'}</button><button class="feature-action" data-intel-redo ${itineraryManager.redoStack.length?'':'disabled'}>${copy?'إعادة':'Redo'}</button></div></div><p>${copy?'استخدم أزرار التعديل بجانب كل محطة لتعديلها أو نقلها أو نسخها أو حذفها. أي تغيير يعيد حساب الجودة والخريطة تلقائيًا.':'Use the edit controls beside each stop to edit, move, duplicate, or delete it. Every change refreshes quality and map data automatically.'}</p></section></section>`; }
/* Trip creation keeps what was typed: a draft is saved while typing, restored when the form opens again,
   and a missing trip pass is bought in place at the end, so nothing has to be entered twice. */
const CREATE_DRAFT_FIELDS = ['newTripName','newTripStartDate','newTripDays','newTripCurrency','newTripBudget','newTripAdults','newTripChildren','newTripInfants','newTripWomen','newTripMen','aiBrief'];
function readCreateDraft() {
  const fields = Object.fromEntries(CREATE_DRAFT_FIELDS.map(id => [id, document.getElementById(id)?.value ?? '']));
  const destinations = [...document.querySelectorAll('[data-destination-row]')].map(row => ({
    country: row.querySelector('[data-destination-country]')?.value || row.querySelector('[data-destination-country-inherited]')?.value || '',
    ownCountry: Boolean(row.querySelector('[data-destination-country]')),
    city: row.querySelector('[data-destination-city]')?.value || row.dataset.selectedCity || ''
  }));
  return {fields, destinations, savedAt: Date.now()};
}
const createDraftHasContent = draft => Boolean(draft && (draft.destinations?.some(item => item.country || item.city) || draft.fields?.newTripName || draft.fields?.aiBrief || draft.fields?.newTripBudget));
const createDraftLabel = draft => draft?.fields?.newTripName || (draft?.destinations || []).map(item => item.city).filter(Boolean).join(' · ') || (state.language === 'ar' ? 'رحلتك الجديدة' : 'your new trip');
function restoreCreateDraft(draft) {
  if (!createDraftHasContent(draft)) return false;
  const rows = (draft.destinations || []).filter(item => item.country || item.city);
  if (rows.length) $('#newTripDestinations').innerHTML = rows.map((item, index) => destinationRowHtml(item.city, item.country, index > 0, index === 0 || item.ownCountry)).join('');
  for (const [id, value] of Object.entries(draft.fields || {})) { const input = document.getElementById(id); if (input && value !== '' && value != null) input.value = value; }
  if (draft.fields?.newTripName) $('#newTripName').dataset.suggestedName = '';
  return true;
}
function watchCreateDraft() {
  const form = $('#createTripForm'); if (!form) return;
  let timer = null;
  const store = () => { clearTimeout(timer); timer = setTimeout(() => { if (!$('#createTripForm')) return; state.createDraft = readCreateDraft(); save(); }, 300); };
  form.addEventListener('input', store);
  form.addEventListener('change', store);
}
function createPassBannerHtml(copy, restored) {
  const passes = tripPassesAvailable(), cheapest = Math.min(...PRICING_PACKAGES.map(pack => pack.price));
  const status = passes
    ? `✅ ${copy ? `لديك ${passes} ${passes === 1 ? 'تصريح رحلة' : 'تصاريح رحلات'}؛ سيُستخدم واحد لتفعيل هذه الرحلة.` : `You have ${passes} trip pass${passes === 1 ? '' : 'es'}; one will activate this trip.`}`
    : `💳 ${copy ? `إنشاء الرحلة يحتاج تصريحًا (من $${cheapest.toFixed(2)}). املأ البيانات بهدوء: تختار الباقة في الخطوة الأخيرة ولن تفقد ما أدخلته.` : `Creating a trip needs a pass (from $${cheapest.toFixed(2)}). Fill everything in first: you pick a package at the last step and nothing you typed is lost.`}`;
  const draft = restored ? `<span class="create-draft-note">↺ ${copy ? 'استعدنا ما أدخلته سابقًا.' : 'We restored what you entered before.'} <button type="button" class="link-button" data-clear-create-draft>${copy ? 'ابدأ من جديد' : 'Start over'}</button></span>` : '';
  return `<div class="create-pass-banner ${passes ? 'has-pass' : ''}"><span>${status}</span>${draft}</div>`;
}
/** Buys a pass without leaving the form, then calls onPaid (which submits the form again). */
function openTripCheckout(onPaid) {
  const copy = state.language === 'ar', draft = state.createDraft;
  const labels = {single: copy ? 'رحلة واحدة' : 'Single trip', 'bundle-3': copy ? 'باقة 3 رحلات' : '3 trip bundle', 'bundle-5': copy ? 'باقة 5 رحلات' : '5 trip bundle'};
  const recommended = PRICING_PACKAGES.find(pack => pack.recommended) || PRICING_PACKAGES[0];
  const summary = draft ? `<p class="checkout-summary">🧳 <b>${escapeHtml(createDraftLabel(draft))}</b>${draft.fields?.newTripDays ? ` · ${escapeHtml(draft.fields.newTripDays)} ${copy ? 'أيام' : 'days'}` : ''}</p>` : '';
  openModal({
    title: copy ? 'خطوة أخيرة: فعّل رحلتك' : 'Last step: activate your trip',
    descriptionHtml: `${summary}<p>${copy ? 'بياناتك محفوظة. اختر باقة، وستُنشأ الرحلة مباشرة بعد الدفع.' : 'Your details are saved. Pick a package and the trip is created right after payment.'}</p><p class="restaurant-notice">ⓘ ${copy ? 'هذه محاكاة شراء للعرض فقط؛ لا يُخصم أي مبلغ.' : 'This is a demo purchase; no money is charged.'}</p>`,
    fields: [{name: 'package', label: copy ? 'الباقة' : 'Package', type: 'select', value: recommended.id, options: PRICING_PACKAGES.map(pack => ({value: pack.id, label: `${labels[pack.id] || pack.id} · $${pack.price.toFixed(2)}${pack.passes > 1 ? (copy ? ` (${(pack.price / pack.passes).toFixed(2)}$ للرحلة)` : ` ($${(pack.price / pack.passes).toFixed(2)} per trip)`) : ''}${pack.recommended ? (copy ? ' · الأوفر' : ' · best value') : ''}`}))}],
    submitLabel: copy ? 'ادفع وأنشئ الرحلة' : 'Pay & create trip',
    onSubmit: values => {
      try { state.wallet = purchaseDemo(state.wallet, values.package || recommended.id); } catch { showToast(copy ? 'تعذر إتمام الشراء التجريبي.' : 'The demo purchase could not be completed.'); return false; }
      save();
      showToast(copy ? 'تم الدفع التجريبي؛ نُنشئ رحلتك الآن…' : 'Demo payment done; creating your trip…');
      setTimeout(onPaid, 0);
    }
  });
}
function destinationRowHtml(city = '', country = '', removable = false, showCountry = true) {
  const copy = state.language === 'ar';
  const countryField = showCountry
    ? `<label>${copy?'الدولة':'Country'}<select data-destination-country data-field="destinations" required>${countryOptions(country)}</select></label>`
    : `<span class="same-country">${copy?'ضمن الدولة أعلاه':'Same country as above'}<input type="hidden" data-destination-country-inherited value="${escapeHtml(country)}"></span>`;
  const cityField = `<label>${copy?'المدينة':'City'}<select data-destination-city data-field="destinations" required ${country?'':'disabled'}><option value="">${copy?(country?'اختر المدينة':'اختر الدولة أولًا'):(country?'Select city':'Choose country first')}</option></select></label>`;
  return `<div class="destination-row" data-destination-row data-country-required="${showCountry}" data-selected-city="${escapeHtml(city)}">${countryField}${cityField}${removable ? `<button type="button" class="remove-destination" data-remove-destination aria-label="${copy?'حذف الوجهة':'Remove destination'}">×</button>` : `<span></span>`}</div>`;
}
function suggestTripNameFromDestinations() {
  const input = $('#newTripName');
  if (!input) return;
  const cities = [...new Set([...document.querySelectorAll('[data-destination-city]')].map(select => select.value.trim()).filter(Boolean))];
  if (!cities.length) return;
  const suggested = state.language === 'ar' ? `رحلة إلى ${cities.join(' و')}` : `Visit ${cities.join(' & ')}`;
  if (!input.value || input.dataset.suggestedName === input.value) { input.value = suggested; input.dataset.suggestedName = suggested; }
}
async function populateDestinationCities(row, countryCode, selectedCity = '') {
  const select = row?.querySelector('[data-destination-city]');
  if (!select) return;
  const copy = state.language === 'ar';
  if (!countryCode) { select.disabled = true; select.innerHTML = `<option value="">${copy?'اختر الدولة أولًا':'Choose country first'}</option>`; return; }
  select.disabled = true; select.innerHTML = `<option value="">${copy?'جارٍ تحميل المدن…':'Loading cities…'}</option>`;
  try {
    const cities = await publicApiRequest(`reference/countries/${encodeURIComponent(countryCode)}/cities?language=${copy?'ar':'en'}`);
    select.innerHTML = `<option value="">${copy?'اختر المدينة':'Select city'}</option>${cities.map(city => `<option value="${escapeHtml(city.name)}" ${city.name===selectedCity?'selected':''}>${escapeHtml(city.name)}</option>`).join('')}`;
    select.disabled = false;
    select.onchange = suggestTripNameFromDestinations;
    if (!cities.length) select.innerHTML = `<option value="">${copy?'لا توجد مدن متاحة لهذه الدولة بعد':'No cities are available for this country yet'}</option>`;
  } catch {
    select.innerHTML = `<option value="">${copy?'تعذر تحميل المدن، حاول مجددًا':'Could not load cities. Try again.'}</option>`;
  }
}
function wireDestinationRemoval() {
  document.querySelectorAll('[data-remove-destination]').forEach(button => { button.onclick = () => { button.closest('[data-destination-row]')?.remove(); }; });
  document.querySelectorAll('[data-destination-row]').forEach(row => {
    const countrySelect = row.querySelector('[data-destination-country]');
    const inheritedCode = row.querySelector('[data-destination-country-inherited]')?.value || '';
    const selectedCity = row.dataset.selectedCity || row.querySelector('[data-destination-city]')?.value || '';
    if (countrySelect) countrySelect.onchange = () => populateDestinationCities(row, countrySelect.value);
    void populateDestinationCities(row, countrySelect?.value || inheritedCode, selectedCity);
  });
}

let activeView = 'home';
function budgetEstimateHtml(copy) {
  const current=trip(), summary=getBudgetSummary(current), estimate=state.budgetEstimates[current.id];
  const demo=estimate?.mode==='mock-demo', message=estimate ? (estimate.mode==='backend' ? (copy?'تم استلام تقدير من الـBackend؛ راجع المصادر والافتراضات قبل اعتماده.':'A backend estimate was received; review sources and assumptions before using it.') : (demo ? (copy?`هذه محاكاة للواجهة وليست أسعار Google أو أسعار سوق. غطّت ${estimate.items?.length||0} فئات، وما زال ${estimate.missingStops?.length||0} محطة بلا تكلفة مؤكدة.`:`This is UI mock data, not Google or market pricing. It covered ${estimate.items?.length||0} categories and ${estimate.missingStops?.length||0} stops still have no confirmed cost.`) : (copy?`لا يوجد Backend متصل: تم تحليل ${estimate.items?.length||0} تكلفة أدخلتها أنت.`:`No backend is connected: ${estimate.items?.length||0} user-entered costs were analyzed.`))) : (copy?'اضغط الزر لرؤية محاكاة كاملة الآن؛ لاحقًا يستبدلها Backendك بنتيجة Google/AI.':'Press the button to see a full mock now; your backend will later replace it with a Google/AI result.');
  const currency=estimate?.baseCurrency||summary.baseCurrency, projected=estimate?.projectedFinal??summary.projectedFinal, travelers=Math.max(1,summary.travelerUnits||1), days=Math.max(1,Number(current.days)||1);
  const itemList=estimate?.items?.length?`<div class="mock-estimate-items" aria-label="${copy?'فئات التقدير':'Estimate categories'}">${estimate.items.map(item=>`<span>${escapeHtml(item.category)} · ${formatMoney(item.amount,currency)}</span>`).join('')}</div>`:'';
  const metrics=estimate?`<div class="budget-estimate-card__content"><div class="estimate-total"><small>${copy?'إجمالي التوقع':'Projected total'}</small><strong>${formatMoney(projected,currency)}</strong><span>${copy?'ثقة التقدير':'Estimate confidence'}: ${escapeHtml(estimate.confidence||'unknown')}</span></div><div class="estimate-metrics"><div class="estimate-metric"><small>${copy?'متوسط يومي متوقع':'Estimated per day'}</small><b>${formatMoney(projected/days,currency)}</b><span>${copy?`${days} أيام`:`${days} days`}</span></div><div class="estimate-metric"><small>${copy?'لكل مسافر مكافئ':'Per adult-equivalent'}</small><b>${formatMoney(projected/travelers,currency)}</b><span>${copy?`${travelers.toFixed(1)} مسافر مكافئ`:`${travelers.toFixed(1)} traveler units`}</span></div></div>${itemList}</div>`:'';
  return `<section class="feature-card budget-estimate-card"><div class="budget-estimate-card__intro"><span class="guide-eyebrow">${estimate?.mode==='backend'?'GOOGLE / AI · BACKEND RESULT':demo?'MOCK DEMO · SAMPLE ONLY':'GOOGLE / AI READY · NO BACKEND CONNECTED'}</span><h3>${copy?'تقدير ذكي حسب البرنامج':'Smart estimate from itinerary'}</h3><p class="budget-estimate-card__description">${message}</p></div><button class="primary" data-request-budget-estimate>${icon('sparkles',{size:16})}<span>${copy?'تشغيل المحاكاة':'Run mock estimate'}</span></button>${metrics}</section>`;
}
function budgetHtml(copy) {
  const current=trip(), summary=getBudgetSummary(current), categories=getCategoryBreakdown(current), daily=getDailyBudget(current), alerts=getBudgetAlerts(current);
  const estimate=state.budgetEstimates[current.id];
  const categoryOptions=categories.map(item=>`<option value="${item.id}">${item.icon} ${copy?item.ar:item.en}</option>`).join('');
  const expenseRows=current.budgetData.expenses.slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))).map(expense=>{const categoryItem=categories.find(item=>item.id===expense.categoryId)||categories.at(-1);return `<article class="budget-expense"><div><b>${escapeHtml(expense.description)}</b><small>${categoryItem.icon} ${copy?categoryItem.ar:categoryItem.en} · ${expense.dayId===null||expense.dayId===undefined?(copy?'بدون يوم':'No day'):(copy?`اليوم ${Number(expense.dayId)+1}`:`Day ${Number(expense.dayId)+1}`)} · ${expense.status==='actual'?(copy?'مدفوع فعليًا':'Actual paid'):expense.status==='planned'?(copy?'مخطط':'Planned'):(copy?'تقدير':'Estimate')}</small></div><div class="budget-expense-actions"><strong>${formatMoney(expense.amount,expense.currency)}</strong><button class="feature-action" data-duplicate-expense="${expense.expenseId}">${copy?'نسخ':'Duplicate'}</button><button class="feature-action danger" data-remove-expense-id="${expense.expenseId}">${copy?'حذف':'Delete'}</button></div></article>`;}).join('') || `<p>${copy?'لا توجد مصروفات مسجلة بعد.':'No expenses recorded yet.'}</p>`;
  return `<section class="budget-smart"><section class="budget-overview"><article class="feature-card budget-hero"><div><span class="guide-eyebrow">SMART BUDGET · LOCAL DATA</span><h3>${copy?'صورة الميزانية':'Budget overview'}</h3><p>${copy?'التقديرات والمخطط لا تعني دفعة فعلية. الحسابات مبنية فقط على ما أدخلته أنت.':'Estimates and plans are not actual payments. Calculations use only your entered data.'}</p></div><button class="primary" data-edit-total-budget>${copy?'تعديل إجمالي الميزانية':'Edit total budget'}</button></article><article class="feature-card"><small>${copy?'الميزانية الكلية':'Total budget'}</small><b>${formatMoney(summary.total,summary.baseCurrency)}</b><i><span style="width:${Math.min(100,summary.utilization)}%"></span></i><small>${Math.round(summary.utilization)}% ${copy?'مصروف فعليًا':'actual spending'}</small></article><article class="feature-card"><small>${copy?'المصروف الفعلي':'Actual spending'}</small><b>${formatMoney(summary.actual,summary.baseCurrency)}</b><small>${copy?'لا يشمل المخطط أو التقديرات.':'Excludes plans and estimates.'}</small></article><article class="feature-card"><small>${copy?'التوقع النهائي':'Projected final cost'}</small><b>${formatMoney(summary.projectedFinal,summary.baseCurrency)}</b><small class="${summary.projectedDelta<0?'budget-negative':''}">${summary.projectedDelta<0?(copy?'تجاوز متوقع ':'Projected over ') + formatMoney(Math.abs(summary.projectedDelta),summary.baseCurrency):(copy?'فائض متوقع ':'Projected surplus ') + formatMoney(summary.projectedDelta,summary.baseCurrency)}</small></article><article class="feature-card"><small>${copy?'المتبقي بعد المصروف':'Remaining after actual'}</small><b>${formatMoney(summary.remaining,summary.baseCurrency)}</b><small>${copy?'المتاح بعد الاحتياطي ':'Available after reserve '}${formatMoney(summary.available,summary.baseCurrency)}</small></article><article class="feature-card"><small>${copy?'متوسط يومي / لكل مسافر':'Daily / per traveler'}</small><b>${formatMoney(summary.averageDaily,summary.baseCurrency)}</b><small>${copy?'يوميًا · ':'daily · '}${formatMoney(summary.costPerTraveler,summary.baseCurrency)} ${copy?'لكل مسافر مكافئ':'per adult-equivalent'}</small></article></section><section class="feature-card reserve-card"><div><h3>${copy?'احتياطي الطوارئ':'Emergency reserve'}</h3><p>${copy?'مبلغ محجوز للحالات غير المتوقعة؛ ليس مصروفًا فعليًا.':'Money allocated for unexpected situations; it is not an actual expense.'}</p></div><div><b>${formatMoney(summary.reserve,summary.baseCurrency)}</b><button class="feature-action" data-edit-reserve>${copy?'تعديل الاحتياطي':'Edit reserve'}</button><button class="feature-action" data-edit-exchange-rate>${copy?'سعر صرف يدوي':'Manual exchange rate'}</button></div></section><section class="feature-card"><div class="cardtitle"><h3>${copy?'توزيع الفئات':'Category breakdown'}</h3><small>${copy?'خطّط لكل فئة ثم سجل ما دفعته.':'Plan each category, then record actual payments.'}</small></div><div class="budget-categories">${categories.map(item=>`<article><span>${item.icon}</span><div><b>${copy?item.ar:item.en}</b><small>${copy?'مخطط':'Planned'} ${formatMoney(item.planned,summary.baseCurrency)} · ${copy?'فعلي':'Actual'} ${formatMoney(item.actual,summary.baseCurrency)}</small><i><span style="width:${Math.min(100,item.planned?item.actual/item.planned*100:0)}%"></span></i></div><button class="feature-action" data-edit-category="${item.id}">${copy?'تعديل':'Edit'}</button></article>`).join('')}</div></section><section class="feature-card"><div class="cardtitle"><h3>${copy?'الميزانية اليومية':'Daily budget'}</h3><small>${copy?'الهدف متساوٍ حتى تخصصه لاحقًا.':'Equal target until you customize it.'}</small></div><div class="daily-budget">${daily.map(item=>`<article class="${item.actual>item.allocation?'over':''}"><b>${copy?`اليوم ${item.day+1}`:`Day ${item.day+1}`}</b><span>${formatMoney(item.actual,summary.baseCurrency)} / ${formatMoney(item.allocation,summary.baseCurrency)}</span><i><span style="width:${Math.min(100,item.utilization)}%"></span></i></article>`).join('')}</div></section><section class="budget-columns"><section class="feature-card"><div class="cardtitle"><h3>${copy?'المصروفات':'Expenses'}</h3><button class="primary" data-add-budget-expense>${copy?'＋ أضف مصروفًا':'＋ Add expense'}</button></div>${expenseRows}</section><section class="feature-card"><div class="cardtitle"><h3>${copy?'تنبيهات وتوصيات':'Alerts & recommendations'}</h3><span>${alerts.length}</span></div>${alerts.length?alerts.map(alert=>`<article class="budget-alert ${alert.level}"><b>${alert.level==='critical'?'⛔':alert.level==='warning'?'⚠️':'✦'} ${escapeHtml(alert.title)}</b><p>${escapeHtml(alert.description)}</p>${alert.impact?`<small>${copy?'الأثر التقديري':'Estimated impact'}: ${formatMoney(alert.impact,summary.baseCurrency)}</small>`:''}</article>`).join(''):`<p class="intel-empty">✓ ${copy?'لا توجد تنبيهات مالية حرجة في البيانات الحالية.':'No critical financial alerts in current data.'}</p>`}<p class="intel-note">${copy?'المبالغ بعملات أخرى تحتاج سعر صرف يدوي كي تدخل الإجمالي.':'Amounts in another currency need a manual rate before they affect totals.'}</p></section></section></section>`;
}
function organizerHtml(copy){const current=trip(), summary=organizerSummary(current,state.profile), suggestions=organizerSuggestions(current,state.profile), categories=TASK_CATEGORIES;const tasks=summary.tasks.map(task=>{const cat=categories.find(item=>item.id===task.category)||categories.at(-1);return `<article class="organizer-task ${task.status}"><button class="task-toggle" data-organizer-toggle="${task.taskId}" aria-label="${copy?'تبديل حالة المهمة':'Toggle task'}">${task.status==='completed'?'✓':'○'}</button><div><b>${escapeHtml(task.title)}</b><small>${cat.icon} ${copy?cat.ar:cat.en} · ${task.priority==='critical'?(copy?'حرج':'Critical'):task.priority==='high'?(copy?'عالٍ':'High'):(copy?'متوسط':'Medium')}${task.dueDate?` · ${escapeHtml(task.dueDate)}`:''}</small></div><button class="feature-action danger" data-organizer-delete="${task.taskId}">${copy?'حذف':'Delete'}</button></article>`;}).join('')||`<p>${copy?'لا توجد مهام بعد.':'No tasks yet.'}</p>`;return `<section class="organizer-smart"><section class="organizer-hero feature-card"><div><span class="guide-eyebrow">TRIP PREPARATION · LOCAL</span><h3>${copy?'جاهزية الرحلة':'Trip readiness'} ${summary.readiness}%</h3><p>${copy?'مؤشر إرشادي يعتمد على مهامك ووثائقك وحجوزاتك ومعلومات الطوارئ، ولا يضمن جاهزية أو سلامة الرحلة.':'A guidance score based on your tasks, documents, bookings, and emergency details; it does not guarantee readiness or safety.'}</p></div><div class="organizer-progress"><b>${summary.readiness}%</b><i><span style="width:${summary.readiness}%"></span></i></div></section><section class="organizer-stats"><article class="feature-card"><small>${copy?'مهام مكتملة':'Completed tasks'}</small><b>${summary.complete}</b></article><article class="feature-card"><small>${copy?'مهام معلقة':'Pending tasks'}</small><b>${summary.pending}</b></article><article class="feature-card"><small>${copy?'وثائق مسجلة':'Documents'}</small><b>${summary.docs}</b></article><article class="feature-card"><small>${copy?'حجوزات مسجلة':'Bookings'}</small><b>${summary.bookings}</b></article><article class="feature-card"><small>${copy?'تجهيز الحقائب':'Packing'}</small><b>${summary.packing.complete}/${summary.packing.total}</b></article></section><section class="organizer-columns"><article class="feature-card"><div class="cardtitle"><h3>${copy?'مهام التحضير':'Preparation tasks'}</h3><button class="primary" data-organizer-add>${copy?'＋ أضف مهمة':'＋ Add task'}</button></div>${tasks}</article><article class="feature-card"><div class="cardtitle"><h3>${copy?'اقتراحات ذكية':'Smart suggestions'}</h3><span>${suggestions.length}</span></div>${suggestions.length?suggestions.map(item=>`<article class="organizer-suggestion"><b>${escapeHtml(item.title)}</b><p>${escapeHtml(item.description)}</p><button class="feature-action" data-organizer-accept="${item.id}">${copy?'أضف للمهمات':'Add task'}</button><button class="feature-action" data-organizer-dismiss="${item.id}">${copy?'إخفاء':'Dismiss'}</button></article>`).join(''):`<p class="intel-empty">✓ ${copy?'لا توجد اقتراحات جديدة.':'No new suggestions.'}</p>`}<button class="feature-action" data-bookings-view>${copy?'الحجوزات والوثائق ←':'Bookings & documents →'}</button><button class="feature-action" data-profile-view>${copy?'معلومات الطوارئ ←':'Emergency information →'}</button></article></section><section class="feature-card"><div class="cardtitle"><h3>${copy?'ملاحظات الرحلة':'Trip notes'}</h3><small>${copy?'محفوظة محليًا وتعمل دون إنترنت.':'Stored locally and available offline.'}</small></div><textarea id="tripNotes" rows="6" style="width:100%;border:1px solid var(--line);border-radius:10px;padding:10px">${escapeHtml(current.notes||'')}</textarea></section></section>`;}
function paymentInfoHtml(copy){const info=trip().organizer.paymentInfo;const methods={cash:copy?'كاش':'Cash',card:copy?'بطاقة محلية':'Local card',international:copy?'بطاقة دولية':'International card'};return `<section class="feature-card payment-info"><div><span class="guide-eyebrow">TRAVEL ESSENTIALS</span><h3>${copy?'العملة والدفع':'Currency & payments'}</h3><p>${info.acceptedCurrencies.length?`${copy?'العملات المقبولة':'Accepted currencies'}: ${escapeHtml(info.acceptedCurrencies.join(' · '))}`:(copy?'لم تضف العملات المقبولة بعد.':'No accepted currencies added yet.')}</p><p>${info.methods.length?info.methods.map(item=>methods[item]||item).join(' · '):(copy?'لم تحدد وسائل الدفع بعد.':'No payment methods selected yet.')}</p>${info.notes?`<small>${escapeHtml(info.notes)}</small>`:''}</div><button class="primary" data-edit-payment-info>${copy?'تعديل المعلومات':'Edit details'}</button></section>`;}
function pricingResumeHtml(copy){return createDraftHasContent(state.createDraft)?`<section class="feature-card pricing-resume"><div><h3>🧳 ${copy?'رحلتك بانتظارك':'Your trip is waiting'}</h3><p>${copy?`بيانات «${escapeHtml(createDraftLabel(state.createDraft))}» محفوظة. أكمل إنشاءها من حيث توقفت.`:`The details of “${escapeHtml(createDraftLabel(state.createDraft))}” are saved. Continue where you left off.`}</p></div><button class="primary" data-create-view>${copy?'أكمل إنشاء الرحلة':'Continue creating the trip'} →</button></section>`:'';}
function pricingHtml(copy){const wallet=walletSummary(state.wallet), current=trip(), labels={single:copy?'رحلة واحدة':'Single trip','bundle-3':copy?'باقة 3 رحلات':'3 trip bundle','bundle-5':copy?'باقة 5 رحلات':'5 trip bundle'};return `<section class="pricing-view">${pricingResumeHtml(copy)}<section class="pricing-hero feature-card"><div><span class="guide-eyebrow">PREMIUM · DEMO ONLY</span><h3>${copy?'افتح قدرات متقدمة لرحلتك':'Unlock advanced trip tools'}</h3><p>${copy?'دفع لمرة واحدة لكل رحلة، بدون اشتراك. هذه محاكاة شراء محلية فقط ولا تتم أي عملية دفع حقيقية.':'A one-time unlock per trip, never a subscription. This is a local purchase simulation; no real payment is processed.'}</p></div><div class="wallet-count"><b>${wallet.availablePasses}</b><span>${copy?'تصاريح متاحة':'passes available'}</span></div></section><section class="pricing-packages">${PRICING_PACKAGES.map(pack=>`<article class="feature-card pricing-package ${pack.recommended?'recommended':''}">${pack.recommended?`<span class="pricing-recommended">${copy?'الخيار الأنسب':'Recommended'}</span>`:''}<h3>${labels[pack.id]}</h3><b class="pricing-price">$${pack.price.toFixed(2)}</b><small>${copy?`${pack.passes} تصريح ${pack.passes>1?'رحلات':'رحلة'}`:`${pack.passes} trip pass${pack.passes>1?'es':''}`}</small><p>${copy?'تفعيل دائم لرحلة واحدة لكل تصريح.':'Each pass permanently activates one trip.'}</p><button class="primary" data-buy-package="${pack.id}">${copy?'تجربة شراء':'Simulate purchase'}</button></article>`).join('')}</section><section class="feature-card wallet-card"><div class="cardtitle"><h3>${copy?'محفظة تصاريح الرحلات':'Trip pass wallet'}</h3><small>${copy?`${wallet.totalPurchasedPasses} تم شراؤها · ${wallet.totalUsedPasses} مستخدمة`:`${wallet.totalPurchasedPasses} purchased · ${wallet.totalUsedPasses} used`}</small></div>${wallet.availablePasses?`<div class="wallet-passes">${current.plan==='premium'||current.id==='new-trip-draft'?`<p>${copy?'الرحلة الحالية مفعّلة؛ التصاريح المتبقية تُستخدم تلقائيًا عند إنشاء رحلة جديدة.':'The current trip is active; remaining passes are used automatically when you create a new trip.'}</p>`:`<button class="feature-action" data-assign-pass="${wallet.passes.find(pass=>pass.status==='available').passId}">${copy?`فعّل للرحلة الحالية (${wallet.availablePasses} متاح)`:`Activate current trip (${wallet.availablePasses} available)`}</button>`}</div>`:`<p>${copy?'لا توجد تصاريح متاحة. اختر باقة تجريبية أعلاه.':'No available passes. Choose a demo package above.'}</p>`}<small>${current.plan==='premium'?(copy?`تم تفعيل Premium بشكل دائم لرحلة «${escapeHtml(current.name)}».`:`Premium is permanently active for “${escapeHtml(current.name)}”.`):(copy?`الرحلة الحالية «${escapeHtml(current.name)||'بدون اسم'}» مجانية.`:`Current trip “${escapeHtml(current.name)||'Untitled'}” is Free.`)}</small></section></section>`;}
function showView(view) {
  const blankDraft = state.firstRun || trip()?.id === 'new-trip-draft';
  document.querySelectorAll('[data-view="export"]').forEach(button=>{button.disabled=blankDraft;button.setAttribute('aria-disabled',String(blankDraft));});
  $('#exportDashboard')?.toggleAttribute('disabled',blankDraft);
  if (blankDraft && !['create','profile','settings','pricing'].includes(view)) view = 'create';
  activeView = view;
  const home = view === 'home';
  document.querySelectorAll('.home-section').forEach(section => { section.hidden = !home; });
  $('#featureView').hidden = home;
  document.querySelectorAll('[data-view]').forEach(button => button.classList.toggle('active', button.dataset.view === view));
  if (home) return;
  const copy = state.language === 'ar';
  const titles = { trips: copy ? 'رحلاتي' : 'My trips', create: copy ? 'أنشئ رحلتك' : 'Create a trip', planner: copy ? 'مخطط الرحلة الذكي' : 'Smart trip planner', explore: copy ? 'اكتشف وجهتك' : 'Explore destinations', saved: copy ? 'أماكنك المحفوظة' : 'Saved places', budget: t('budget'), organizer: copy ? 'منظّم الرحلة' : 'Trip organizer', bookings: copy ? 'الحجوزات والوثائق' : 'Bookings & documents', suggestions: copy ? 'اقتراحات لرحلتك' : 'Suggestions for your trip', profile: copy ? 'ملفك الشخصي' : 'Your profile', assistant: copy ? 'مساعد الرحلة' : 'Trip assistant', localGuide: copy ? 'الدليل المحلي' : 'Local Travel Guide', intelligence: copy ? 'ذكاء الرحلة' : 'Trip Intelligence', export: copy ? 'تصدير واستيراد الرحلة' : 'Trip export & import', pricing: copy ? 'Premium وتصاريح الرحلات' : 'Premium & trip passes', settings: copy ? 'التفضيلات' : 'Preferences', admin: copy ? 'إدارة البيانات المرجعية' : 'Reference data administration' };
  const descriptions = { trips: copy ? 'ابدأ رحلة جديدة أو افتح رحلة محفوظة.' : 'Start a new trip or open a saved trip.', create: copy ? 'أخبرنا عن رحلتك لنحضّر لك نقطة بداية.' : 'Tell us about the trip and we will prepare a starting point.', planner: copy ? 'اختَر اهتماماتك، ثم أنشئ خطة مبدئية قابلة للتعديل.' : 'Choose interests, then generate an editable starting plan.', explore: copy ? 'أفكار أولية تساعدك تبدأ تخطيطك.' : 'A few ideas to start planning.', saved: copy ? 'أماكن جمعتها لرحلتك.' : 'Places you have saved for this trip.', budget: copy ? 'نظرة على المبلغ المخطط والمصروف.' : 'A quick view of planned and spent costs.', organizer: copy ? 'قائمة تجهيزات وملاحظاتك.' : 'Your packing checklist and notes.', bookings: copy ? 'اجمع معلومات الحجز والوثائق في مكان واحد.' : 'Keep booking details and travel documents together.', suggestions: copy ? 'اقتراحات تجريبية مبنية على وجهتك واهتماماتك.' : 'Prototype suggestions based on your destination and interests.', profile: copy ? 'تُستخدم هذه البيانات لتخصيص الاقتراحات لاحقًا.' : 'These details can personalize future suggestions.', assistant: copy ? 'اسأل عن تنظيم اليوم أو اقتراح محطات.' : 'Ask for itinerary ideas and suggestions.', localGuide: copy ? 'معلومات محلية عملية لوجهتك قبل وأثناء الرحلة.' : 'Practical local information before and during your trip.', intelligence: copy ? 'تحليل قواعدي للوقت والتوازن والميزانية والتحضير.' : 'Rule-based analysis of timing, balance, budget, and preparation.', export: copy ? 'احفظ نسخة قابلة للنقل أو للطباعة من بيانات الرحلة الموجودة على هذا الجهاز.' : 'Save a portable or printable copy of trip data stored on this device.', settings: copy ? 'إعدادات التجربة المحفوظة على هذا الجهاز.' : 'Prototype preferences stored on this device.' };
  const head = `<div class="feature-head"><div><h2>${titles[view]}</h2><p>${descriptions[view] || (copy?'بيانات مباشرة من الـAPI، متاحة للمشرفين فقط.':'Live API data, available to administrators only.')}</p></div><button type="button" class="feature-back" data-back-home>${copy ? '← لوحة الرحلة' : '← Trip dashboard'}</button></div>`;
  let body = '';
  if (view === 'admin') {
    body = `<section id="adminDashboardContent" class="feature-card"><p>${copy?'جارٍ تحميل بيانات الإدارة…':'Loading administration data…'}</p></section>`;
  } else if (view === 'pricing') {
    body = pricingHtml(copy);
  } else if (view === 'intelligence') {
    body = intelligenceHtml(copy);
  } else if (view === 'export') {
    if (!state.trips[exportTripIndex]) exportTripIndex = state.activeTrip;
    const selectedExportTrip = exportTrip();
    body = `<section class="feature-card export-picker"><label for="exportTripSelect">${copy ? 'اختر الرحلة التي تريد تصديرها' : 'Choose the trip to export'}<select id="exportTripSelect">${state.trips.map((item,index)=>`<option value="${index}" ${index===exportTripIndex?'selected':''}>${escapeHtml(item.name)} · ${escapeHtml(destinationNames(item) || item.country || '')}</option>`).join('')}</select></label><p>${copy ? `ستُصدّر الآن: ${escapeHtml(selectedExportTrip.name)}. يمكنك اختيار رحلة أخرى دون تغيير الرحلة المفتوحة في لوحة التحكم.` : `Now exporting: ${escapeHtml(selectedExportTrip.name)}. You can choose another trip without changing the dashboard's active trip.`}</p></section><div class="export-note">${copy ? 'التصدير لا يرفع أي بيانات إلى خادم. الاستيراد ينشئ رحلة جديدة ولا يستبدل رحلتك الحالية. تحقق من بيانات الحجوزات قبل السفر.' : 'Export does not upload data to a server. Import creates a new trip and never replaces your current one. Verify booking details before travel.'}</div><div class="export-grid"><article class="feature-card export-card"><h3>🖨️ ${copy ? 'ملخص للطباعة / PDF' : 'Print / PDF summary'}</h3><p>${copy ? 'يفتح ملخصًا منظمًا؛ من نافذة الطباعة اختر “حفظ كـ PDF”.' : 'Opens a clean summary; choose “Save as PDF” in the print dialog.'}</p><button class="primary" id="printTrip">${copy ? 'فتح للطباعة' : 'Open to print'}</button></article><article class="feature-card export-card"><h3>JSON</h3><p>${copy ? 'نسخة كاملة من بيانات الرحلة قابلة للاستيراد لاحقًا.' : 'A full trip backup that can be imported later.'}</p><button class="feature-action" id="exportJson">${copy ? 'تنزيل JSON' : 'Download JSON'}</button></article><article class="feature-card export-card"><h3>CSV · ${copy ? 'البرنامج اليومي' : 'Daily itinerary'}</h3><p>${copy ? 'ملف جدولي للمحطات وأوقات الانتقال ومعلومات الخريطة المتاحة.' : 'Spreadsheet-ready stops, transfers, and available map details.'}</p><button class="feature-action" id="exportItineraryCsv">${copy ? 'تنزيل CSV' : 'Download CSV'}</button></article><article class="feature-card export-card"><h3>CSV · ${copy ? 'المصروفات' : 'Expenses'}</h3><p>${copy ? 'قائمة المصروفات المخططة أو المسجلة بعملة الرحلة.' : 'Planned or logged expenses in the trip currency.'}</p><button class="feature-action" id="exportExpensesCsv">${copy ? 'تنزيل CSV' : 'Download CSV'}</button></article><article class="feature-card export-card"><h3>↥ ${copy ? 'استيراد رحلة' : 'Import a trip'}</h3><p>${copy ? 'اختر ملف JSON صُدّر من Travel Companion بإصدار متوافق.' : 'Choose a JSON file exported from a compatible Travel Companion version.'}</p><input id="tripImportFile" type="file" accept="application/json,.json"><small id="tripImportStatus"></small></article></div>`;
  } else if (view === 'localGuide') {
    if (state.localGuide.tripId !== trip().id) { state.localGuide.tripId=trip().id; state.localGuide.destination=guideDestinationForTrip(trip()); save(); }
    body = localGuideHtml({language:state.language,destinations:trip().destinations || [],guides:travelGuides,preferredCurrency:trip().currency});
    void loadTravelGuides();
  } else if (view === 'trips') {
    const savedTrips = state.trips.filter(item => item.id !== 'new-trip-draft' && item.name?.trim());
    const storageNote = authSession()?.accessToken ? (copy?'رحلات حسابك محفوظة في قاعدة البيانات. اضغط تحديث لجلب آخر التغييرات.':'Your account trips are stored in the database. Refresh to fetch the latest changes.') : (copy?'سجّل الدخول لحفظ رحلاتك ومزامنتها بين الأجهزة.':'Sign in to save and sync your trips across devices.');
    const availablePasses = tripPassesAvailable();
    body = `<section class="feature-card"><div class="cardtitle"><div><h3>${copy?'رحلاتك المحفوظة':'Your saved trips'}</h3><p>${storageNote}</p></div>${authSession()?.accessToken?`<button class="feature-action" data-refresh-trips>${copy?'تحديث الرحلات':'Refresh trips'}</button>`:''}</div></section><div class="feature-grid trip-grid">${savedTrips.map(item=>{const index=state.trips.indexOf(item);return `<article class="feature-card trip-card"><div class="trip-card-top"><span class="trip-flag">✈</span><span class="trip-plan ${item.plan==='premium'?'premium':''}">${item.serverId?(copy?'محفوظة':'Saved'):(copy?'محلية':'Local')}</span></div><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(destinationNames(item) || (copy?'الوجهة لم تُحدد':'Destination not set'))} · ${item.days} ${copy?'أيام':'days'}</p><small>${formatMoney(item.budget,item.currency)} · ${item.currency}</small><div class="trip-card-actions"><button class="feature-action" data-open-trip="${index}">${copy?'افتح الرحلة':'Open trip'}</button><button class="trip-delete" type="button" data-delete-trip="${index}" aria-label="${copy?'حذف الرحلة':'Delete trip'}">×</button></div></article>`;}).join('')}<article class="feature-card create-card"><span class="create-plus">＋</span><h3>${copy?'خطّط لرحلة جديدة':'Plan a new trip'}</h3><p>${availablePasses ? (copy?`لديك ${availablePasses} تصريح رحلة متاح.`:`You have ${availablePasses} available trip pass${availablePasses===1?'':'es'}.`) : (copy?'لا يوجد تصريح متاح؛ يمكنك تعبئة الرحلة الآن واختيار الباقة في الخطوة الأخيرة.':'No pass available; fill in the trip now and pick a package at the last step.')}</p><button class="primary" data-create-view>${copy?'إنشاء رحلة':'Create trip'}</button>${availablePasses?'':`<button class="feature-action" data-pricing-view>${copy?'عرض التصاريح':'View passes'}</button>`}</article></div>`;
  } else if (view === 'create') {
    const options = currencyOptions();
    body = `<form id="createTripForm" class="create-form" novalidate><div id="createPassBanner">${createPassBannerHtml(copy, false)}</div><section class="feature-card ai-brief"><div class="step-label">AI</div><h3>${copy?'احكِ للمساعد عن رحلتك':'Tell AI about your trip'}</h3><p>${copy?'مثال: بدي رحلة عائلية 7 أيام بين روما وفلورنسا بميزانية 2500 دولار.':'Example: A 7-day family trip between Rome and Florence with a $2500 budget.'}</p><textarea id="aiBrief" placeholder="${copy?'اكتب خطتك كما تحبها…':'Describe the trip in your own words…'}"></textarea><button type="button" class="primary" id="aiFillTrip">✨ ${copy?'حضّر لي الخطة':'Prepare my plan'}</button><div id="aiReview" class="ai-review" hidden></div></section><section class="feature-card"><div class="step-label">01</div><h3>${copy?'مسار الوجهات':'Destination route'}</h3><p class="form-help">${copy?'اختر الدولة أولًا، ثم اختر المدن التابعة لها.':'Choose a country first, then choose its cities.'}</p><div id="newTripDestinations" class="destinations-list">${destinationRowHtml('', '', false, true)}</div><div class="destination-actions"><button type="button" class="feature-action" id="addDestination">＋ ${copy?'مدينة في نفس الدولة':'City in same country'}</button><button type="button" class="feature-action" id="addCountryDestination">＋ ${copy?'دولة أخرى':'Another country'}</button><button type="button" class="feature-action" disabled title="${copy?'قريبًا':'Coming soon'}">✦ ${copy?'مدن سياحية مقترحة — قريبًا':'Suggested tourist cities — soon'}</button></div><small class="form-field-error" data-error="destinations"></small><label class="trip-name-field">${copy?'اسم الرحلة':'Trip name'}<input id="newTripName" data-field="name" placeholder="${copy?'سيُقترح بعد اختيار الوجهة':'Suggested after you choose destinations'}"><small class="form-field-error" data-error="name"></small></label></section><section class="feature-card"><div class="step-label">02</div><h3>${copy?'من المسافر؟':'Who is traveling?'}</h3><div class="traveler-grid"><label>${copy?'بالغون':'Adults'}<input id="newTripAdults" data-field="adults" type="number" min="1" max="20" value="1"><small class="form-field-error" data-error="adults"></small></label><label>${copy?'أطفال':'Children'}<input id="newTripChildren" data-field="children" type="number" min="0" max="20" value="0"><small class="form-field-error" data-error="children"></small></label><label>${copy?'رضع':'Infants'}<input id="newTripInfants" data-field="infants" type="number" min="0" max="10" value="0"><small class="form-field-error" data-error="infants"></small></label></div><p class="traveler-note">${copy?'تفاصيل البالغين تساعد النموذج على تحسين الاقتراحات، وهي اختيارية.':'Adult details help personalize prototype suggestions and are optional.'}</p><div class="form-split"><label>${copy?'نساء بالغات':'Adult women'}<input id="newTripWomen" data-field="gender" type="number" min="0" max="20" value="0"></label><label>${copy?'رجال بالغون':'Adult men'}<input id="newTripMen" data-field="gender" type="number" min="0" max="20" value="0"></label></div><small class="form-field-error" data-error="gender"></small></section><section class="feature-card trip-details-card"><div class="step-label">03</div><h3>${copy?'تفاصيل الرحلة':'Trip details'}</h3><div class="trip-details-grid"><label>${copy?'عدد الأيام':'Days'}<input id="newTripDays" data-field="days" type="number" min="1" max="30" value="5"><small class="form-field-error" data-error="days"></small></label><label>${copy?'العملة':'Currency'}<select id="newTripCurrency">${options}</select>${referenceCurrencies.length?`<small class="rate-credit"><a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">${copy?'أسعار الصرف من Exchange Rate API':'Rates By Exchange Rate API'}</a></small>`:''}</label><label>${copy?'الميزانية':'Budget'}<input id="newTripBudget" data-field="budget" type="number" min="0" placeholder="1500"><small class="form-field-error" data-error="budget"></small></label></div><p class="form-help">${copy?'يمكنك تعديل الميزانية وإضافة المصروفات لاحقًا.':'You can edit the budget and add expenses later.'}</p></section><div class="form-actions"><button type="button" class="feature-action" data-cancel-create>${copy?'إلغاء':'Cancel'}</button><button class="primary" id="createTripSubmit" type="submit">${copy?'أنشئ خطتي':'Create my plan'} →</button></div><div id="createError" class="form-error" role="alert"></div></form>`;
  } else if (view === 'planner') {
    body = `<div class="feature-card planner-card"><h3>${copy?'ما الذي يهمك في هذه الرحلة؟':'What matters on this trip?'}</h3><p>${copy?'اختر اهتماماتك، وسنبني لكل يوم برنامجًا من أبرز الأماكن الحقيقية في وجهتك، مرتبًا حسب القرب ومناسبًا لمن يسافر معك.':'Choose your interests and we build every day from real notable places at your destination, grouped by distance and paced for your group.'}</p><div class="interest-list">${interests.map(item=>`<button class="interest ${tripData().interests.includes(item.id)?'chosen':''}" data-interest="${item.id}" aria-pressed="${tripData().interests.includes(item.id)}">${copy?item.ar:item.en}</button>`).join('')}</div><button class="primary" data-generate-plan>${copy?'✨ أنشئ خطة مبدئية':'✨ Generate a starter plan'}</button></div><div class="feature-grid"><article class="feature-card"><small>${copy?'الوجهات':'Destinations'}</small><h3>${escapeHtml(destinationNames())}</h3></article><article class="feature-card"><small>${copy?'مدة الرحلة':'Trip length'}</small><h3>${trip().days} ${copy?'أيام':'days'}</h3></article><article class="feature-card"><small>${copy?'الميزانية':'Budget'}</small><h3>${formatMoney(trip().budget)}</h3></article></div>`;
  } else if (view === 'explore') {
    const places = prototypeStops(trip()).map(stop => [stop.icon, stop.name, stop.detail]);
    body = `<div class="feature-grid">${places.map(([icon,name,desc])=>`<article class="feature-card"><span>${icon}</span><h3>${name}</h3><p>${desc}</p><button class="feature-action" data-save-place="${escapeHtml(name)}">${copy?'♡　احفظ المكان':'♡　Save place'}</button></article>`).join('')}</div>`;
  } else if (view === 'saved') {
    body = `<div class="feature-card">${tripData().saved.length ? tripData().saved.map((name,i)=>`<div class="feature-row"><span>📍　${escapeHtml(name)}</span><button class="feature-action" aria-label="${copy?'إزالة ':'Remove '}${escapeHtml(name)}" data-remove-saved="${i}">${copy?'إزالة':'Remove'}</button></div>`).join('') : `<p>${copy?'لا توجد أماكن محفوظة بعد. استكشف الوجهة وأضف ما يعجبك.':'No saved places yet. Explore and save a few.'}</p>`}</div>`;
  } else if (view === 'budget') {
    body = budgetEstimateHtml(copy) + budgetHtml(copy);
  } else if (view === 'organizer') {
    body = organizerHtml(copy) + paymentInfoHtml(copy);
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
    const emailActions = state.profile.emergencyEmail ? `<button type="button" class="feature-action" id="sendEmergencyWithLocation">📍 ${copy?'إرسال عبر الإيميل مع موقعي':'Email with my location'}</button><button type="button" class="feature-action" id="openPreparedEmergencyEmail">✉ ${copy?'فتح الإيميل بدون موقع':'Open email without location'}</button>` : '';
    const whatsappAction = state.profile.emergencyPhone ? `<button type="button" class="primary" id="sendEmergencyWhatsApp">🟢 ${copy?'فتح واتساب مع موقعي الحالي':'Open WhatsApp with my location'}</button>` : '';
    const emergencyActions = emailActions || whatsappAction ? `<div class="emergency-actions">${whatsappAction}${emailActions}</div><p id="emergencyLocationStatus" class="form-help">${copy?'سيطلب المتصفح إذن الموقع عند الضغط، ولا تُحفظ الإحداثيات داخل التطبيق. واتساب أو الإيميل سيفتحان لتراجع الرسالة وترسلها بنفسك.':'Your browser will ask for location permission. WhatsApp or email will open so you can review and send the message yourself.'}</p>` : `<p class="form-help">${copy?'أضف رقم واتساب أو إيميلًا ثم احفظ الملف لتفعيل رسالة الطوارئ.':'Add a WhatsApp number or email and save the profile to enable emergency messaging.'}</p>`;
    const timeFormatCard = `<section class="feature-card"><div class="step-label">04</div><h3>${copy?'نظام الساعة':'Time format'}</h3><label>${copy?'كيف تريد عرض أوقات البرنامج؟':'How should itinerary times appear?'}<select id="timeFormat"><option value="24" ${state.profile.timeFormat==='24'?'selected':''}>${copy?'24 ساعة — 13:30':'24 hour — 13:30'}</option><option value="12" ${state.profile.timeFormat==='12'?'selected':''}>${copy?'12 ساعة — 1:30 م':'12 hour — 1:30 PM'}</option></select></label><p class="form-help">${copy?'يُطبّق على أوقات برنامج الرحلة فقط.':'Applies to itinerary times only.'}</p></section>`;
    const whatsappLogo = `<span class="whatsapp-logo" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12.04 2A9.86 9.86 0 0 0 3.67 17.08L2 22l5.06-1.62A9.96 9.96 0 1 0 12.04 2Zm5.79 14.04c-.24.68-1.38 1.24-1.92 1.32-.5.08-1.14.11-1.84-.12-.42-.14-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.15-.2-1.19-1.58-1.19-3.01 0-1.43.75-2.13 1.02-2.42.27-.3.59-.37.78-.37h.56c.18 0 .42-.07.65.48.24.57.81 1.97.88 2.11.07.14.12.3.02.49-.09.2-.14.31-.28.48-.14.16-.29.36-.42.48-.14.14-.28.29-.12.56.16.27.72 1.18 1.55 1.91 1.06.94 1.96 1.23 2.23 1.37.27.14.43.12.59-.07.17-.2.7-.82.89-1.1.19-.29.37-.24.62-.14.26.09 1.64.77 1.92.91.28.14.47.21.54.33.07.12.07.7-.17 1.38Z"/></svg></span>`;
    const extraPreferences = `${timeFormatCard}<section class="feature-card"><div class="step-label">05</div><h3>${copy?'تفضيلات الأكل':'Food preferences'}</h3><p class="form-help">${copy?'اختياري — اختر ما يناسبك.':'Optional — choose what suits you.'}</p>${preferenceChips('dietaryPreference', dietaryOptions, state.profile.dietaryPreferences)}<p class="form-help">${copy?'تساعدنا في اقتراح المطاعم المناسبة.':'Helps us suggest suitable restaurants.'}</p></section><section class="feature-card"><div class="step-label">06</div><h3>${copy?'طريقة المواصلات':'Getting around'}</h3><p class="form-help">${copy?'اختياري — اختر وسائل التنقل التي تفضّلها.':'Optional — choose your preferred ways to travel.'}</p>${preferenceChips('transportPreference', transportOptions, state.profile.transportPreferences)}<p class="form-help">${copy?'تؤثر لاحقًا على اقتراحات البرنامج والتنقل.':'Will shape future itinerary and transit suggestions.'}</p></section><section class="feature-card"><div class="step-label">07</div><h3>${copy?'نوع الرحلات المفضّل':'Favorite trip styles'}</h3><p class="form-help">${copy?'اختياري — اختر أكثر من نوع.':'Optional — choose more than one style.'}</p>${preferenceChips('tripType', tripTypeOptions, state.profile.tripTypes)}<p class="form-help">${copy?'يساعد لاحقًا في تخصيص المدن والأنشطة المقترحة.':'Helps personalize future cities and activities.'}</p></section><section class="feature-card emergency-card"><div class="step-label">08</div><h3>${copy?'جهة اتصال للطوارئ':'Emergency contact'}</h3><label><span class="whatsapp-field-label">${whatsappLogo}${copy?'رقم واتساب للطوارئ':'Emergency WhatsApp number'}</span><input id="emergencyPhone" type="tel" inputmode="tel" value="${escapeHtml(state.profile.emergencyPhone)}" placeholder="+971 50 000 0000"></label><p class="form-help">${copy?'أدخل الرقم مع رمز البلد، مثال: +971.':'Enter the number with country code, for example: +971.'}</p><label>${copy?'إيميل الطوارئ (اختياري)':'Emergency email (optional)'}<input id="emergencyEmail" type="email" value="${escapeHtml(state.profile.emergencyEmail)}" placeholder="contact@example.com"></label><label>${copy?'نص رسالة الطوارئ الجاهز':'Prepared emergency message'}<textarea id="emergencyMessage" rows="6">${escapeHtml(emergencyMessage)}</textarea></label>${emergencyActions}</section>`;
    body = body.replace('<div class="form-actions">', `${extraPreferences}<div class="form-actions">`);
    if (authSession()?.accessToken) body += `<div class="form-actions"><button type="button" class="feature-action" id="signOut">${copy?'تسجيل الخروج':'Sign out'}</button></div>`;
  } else if (view === 'bookings') {
    body = `<div class="feature-grid"><article class="feature-card"><h3>${copy?'حجوزات الرحلة':'Trip bookings'}</h3>${tripData().bookings.length ? tripData().bookings.map((b,i)=>`<div class="feature-row"><span>${b.icon}　<strong>${escapeHtml(b.name)}</strong><br><small>${escapeHtml(b.type)} · ${escapeHtml(b.date)}</small></span><button class="feature-action" data-remove-booking="${i}">${copy?'حذف':'Remove'}</button></div>`).join('') : `<p>${copy?'لا توجد حجوزات مضافة.':'No bookings added yet.'}</p>`}<div class="feature-form"><input id="bookingName" placeholder="${copy?'اسم الحجز':'Booking name'}"><button id="addBooking">＋</button></div></article><article class="feature-card"><h3>${copy?'وثائق الرحلة':'Travel documents'}</h3>${tripData().documents.map((d,i)=>`<div class="feature-row"><span>📄　${escapeHtml(d.name)}<br><small>${escapeHtml(d.type)}</small></span><button class="feature-action" data-remove-document="${i}">${copy?'حذف':'Remove'}</button></div>`).join('')}<div class="feature-form"><input id="documentName" placeholder="${copy?'مثال: تذكرة الطيران.pdf':'Example: flight-ticket.pdf'}"><button id="addDocument">＋</button></div><small>${copy?'يحفظ النموذج اسم الوثيقة فقط.':'Prototype saves document names only.'}</small></article></div>`;
  } else if (view === 'settings') {
    const hasFirstRunBackup=Boolean(localStorage.getItem(FIRST_RUN_BACKUP_KEY));
    body = `<div class="feature-grid"><article class="feature-card"><h3>${copy?'اللغة والمظهر':'Language & appearance'}</h3><div class="feature-row"><span>${copy?'لغة الواجهة':'Interface language'}</span><button class="feature-action" data-language-toggle>${copy?'تغيير اللغة':'Switch language'}</button></div><div class="feature-row"><span>${copy?'المظهر الداكن':'Dark appearance'}</span><button class="feature-action" data-theme-toggle>${copy?'تبديل المظهر':'Toggle theme'}</button></div></article><article class="feature-card"><h3>${copy?'تجربة دخول أول مرة':'First-time sign-in preview'}</h3><p>${copy?'افتح تجربة فارغة وأنشئ أول رحلة بنفسك. بياناتك الحالية تبقى محفوظة محليًا ويمكنك إعادتها لاحقًا.':'Open a blank first-trip experience. Your current data stays in a local backup and can be restored later.'}</p><button class="feature-action danger" data-reset-prototype>${copy?'جرّب دخولًا جديدًا':'Try first-time sign-in'}</button>${hasFirstRunBackup?`<button class="feature-action" data-restore-prototype>${copy?'استعادة بياناتي السابقة':'Restore my previous data'}</button>`:''}</article></div>`;
  } else {
    body = `<div class="feature-card"><div class="chat-log" id="chatLog" aria-live="polite">${tripData().chat.map(message=>`<div class="chat-bubble ${message.role==='user'?'user':''}">${escapeHtml(message.text)}</div>`).join('') || `<div class="chat-bubble">${copy?'أقدر أساعدك بأفكار للبرنامج وترتيب المحطات. الاقتراحات هنا تجريبية ولا تعتمد على بيانات مباشرة.':'I can help brainstorm an itinerary. Suggestions here are examples and do not use live travel data.'}</div>`}</div><form class="feature-form" id="chatForm"><input id="chatInput" aria-label="${copy?'سؤال لمساعد الرحلة':'Question for trip assistant'}" placeholder="${copy?'اكتب سؤالك عن الرحلة…':'Ask about your trip…'}"><button>${copy?'إرسال':'Send'}</button></form></div>`;
  }
  $('#featureView').innerHTML = head + body;
  if (view === 'create') {
    const detailsGrid = document.querySelector('.trip-details-grid');
    const today = new Date();
    const minDate = today.toISOString().slice(0, 10);
    today.setDate(today.getDate() + 10);
    const defaultDate = today.toISOString().slice(0, 10);
    detailsGrid?.insertAdjacentHTML('afterbegin', `<label class="trip-start-date-field">${copy?'تاريخ البداية':'Start date'}<input id="newTripStartDate" data-field="startDate" type="date" min="${minDate}" value="${defaultDate}" required><small class="form-field-error" data-error="startDate"></small></label>`);
    if (state.createDraft?.fields?.newTripStartDate && state.createDraft.fields.newTripStartDate < minDate) state.createDraft.fields.newTripStartDate = defaultDate;
    const restored = restoreCreateDraft(state.createDraft);
    $('#createPassBanner').innerHTML = createPassBannerHtml(copy, restored);
    $('[data-clear-create-draft]')?.addEventListener('click', () => { state.createDraft = null; save(); showView('create'); });
    watchCreateDraft();
  }
  if (view === 'localGuide') wireLocalGuide({container:$('#featureView'),language:state.language,trip:trip(),profile:state.profile,guideState:state.localGuide,save,toast:showToast,refresh:()=>showView('localGuide')});
  if (view === 'admin') void loadAdminDashboard();
  wireFeatureActions();
}
function wireFeatureActions() {
  $('[data-back-home]')?.addEventListener('click', () => showView('home'));
  $('[data-refresh-trips]')?.addEventListener('click', async event => { const button=event.currentTarget; button.disabled=true; const synced=await syncTripsFromApi(); showView('trips'); showToast(synced ? (state.language==='ar'?'تم تحديث رحلاتك من قاعدة البيانات.':'Trips were refreshed from the database.') : (state.language==='ar'?'تعذر تحديث الرحلات الآن.':'Could not refresh trips now.')); });
  $('#exportTripSelect')?.addEventListener('change', event => { exportTripIndex = Number(event.target.value); showView('export'); });
  $('#printTrip')?.addEventListener('click', () => printTrip(exportTrip()));
  $('#exportJson')?.addEventListener('click', () => { const item=exportTrip(); downloadText(`${fileStem(item)}.travel-companion.json`, JSON.stringify(createTripExport(item), null, 2), 'application/json;charset=utf-8'); showToast(state.language === 'ar' ? `تم تنزيل نسخة ${item.name}.` : `${item.name} JSON backup downloaded.`); });
  $('#exportItineraryCsv')?.addEventListener('click', () => { const item=exportTrip(); downloadText(`${fileStem(item)}-itinerary.csv`, itineraryCsv(item), 'text/csv;charset=utf-8'); showToast(state.language === 'ar' ? `تم تنزيل برنامج ${item.name}.` : `${item.name} itinerary CSV downloaded.`); });
  $('#exportExpensesCsv')?.addEventListener('click', () => { const item=exportTrip(); downloadText(`${fileStem(item)}-expenses.csv`, expensesCsv(item), 'text/csv;charset=utf-8'); showToast(state.language === 'ar' ? `تم تنزيل مصروفات ${item.name}.` : `${item.name} expenses CSV downloaded.`); });
  $('#tripImportFile')?.addEventListener('change', async event => {
    const input = event.currentTarget, status = $('#tripImportStatus'), file = input.files?.[0];
    if (!file) return;
    try {
      const imported = validateTripImport(JSON.parse(await file.text()));
      const copy = state.language === 'ar';
      confirmAction({title:copy?'استيراد رحلة جديدة؟':'Import as a new trip?',description:copy?'لن تُستبدل الرحلة الحالية. ستُضاف نسخة جديدة إلى هذا الجهاز فقط. امتياز Premium لا ينتقل عبر الاستيراد.':'Your current trip will not be replaced. A new local copy will be added. Premium entitlement is not transferred through import.',onConfirm:()=>{ const uniqueId=`trip-import-${Date.now()}`; state.trips.push({...imported,serverId:null,itineraryVersion:undefined,itinerarySyncedFingerprint:undefined,itineraryDirty:false,id:uniqueId,name:`${imported.name}${copy?' (مستوردة)':' (Imported)'}`,plan:'free',premiumStatus:'free',premiumActivatedAt:null,purchaseReference:null,packageId:null}); state.activeTrip=state.trips.length-1; resetItinerarySelection(); save(); translate(); showView('home'); showToast(copy?'تم استيراد الرحلة كنسخة مجانية جديدة.':'Trip imported as a new Free copy.'); }});
      status.textContent = copy ? 'تم التحقق من الملف. أكّد الاستيراد من النافذة.' : 'File validated. Confirm import in the dialog.';
    } catch (error) { status.textContent = state.language === 'ar' ? 'لا يمكن قراءة الملف: تأكد أنه JSON متوافق وصادر من التطبيق.' : 'The file cannot be read: use a compatible JSON export from the app.'; input.value = ''; }
  });
  const refreshIntelligence = () => { save(); renderTrip(); activeView==='intelligence' ? showView('intelligence') : showToast(state.language==='ar'?'تم تحديث البرنامج والتحليل.':'Itinerary and analysis updated.'); };
  document.querySelectorAll('[data-review-trip]').forEach(button=>button.addEventListener('click',()=>showView('intelligence')));
  document.querySelectorAll('[data-intel-undo]').forEach(button=>button.addEventListener('click',()=>{if(itineraryManager.undo(trip())) refreshIntelligence();}));
  document.querySelectorAll('[data-intel-redo]').forEach(button=>button.addEventListener('click',()=>{if(itineraryManager.redo(trip())) refreshIntelligence();}));
  document.querySelectorAll('[data-intel-action]').forEach(button=>button.addEventListener('click',()=>{const action=button.dataset.intelAction, day=Number(button.dataset.intelDay);if(action==='openOrganizer')return showView('organizer');if(action==='setBudget')return showView('budget');if(action==='addStop')return $('#addStop').click();if(Number.isFinite(day)){selectedDay=day;showView('home');renderDays();renderStops();}else showView('home');}));
  $('#replanProfile')?.addEventListener('change',event=>{state.replanning.profile=event.target.value;save();showView('intelligence');});
  const replanItem=id=>generateReplanSuggestions(trip(),{profile:state.replanning.profile,language:state.language,dismissed:state.replanning.dismissed}).suggestions.find(item=>item.id===id);
  document.querySelectorAll('[data-replan-preview]').forEach(button=>button.addEventListener('click',()=>{const item=replanItem(button.dataset.replanPreview);if(!item)return;openModal({title:state.language==='ar'?'معاينة إعادة التخطيط':'Replanning preview',descriptionHtml:`<p><strong>${state.language==='ar'?'الحالي:':'Current:'}</strong> ${escapeHtml(item.current)}</p><p><strong>${state.language==='ar'?'بعد التغيير:':'After:'}</strong> ${escapeHtml(item.proposed)}</p><p><strong>${state.language==='ar'?'الجودة:':'Quality:'}</strong> ${item.beforeScore} → ${item.afterScore}</p><p>${escapeHtml(item.benefit)}</p>`,fields:[],submitLabel:state.language==='ar'?'فهمت':'Got it',onSubmit:()=>{}});}));
  document.querySelectorAll('[data-replan-dismiss]').forEach(button=>button.addEventListener('click',()=>{state.replanning.dismissed.push(button.dataset.replanDismiss);save();showView('intelligence');}));
  document.querySelectorAll('[data-replan-apply]').forEach(button=>button.addEventListener('click',()=>{const item=replanItem(button.dataset.replanApply);if(!item)return;confirmAction({title:state.language==='ar'?'تطبيق إعادة التخطيط؟':'Apply replanning?',description:state.language==='ar'?`${item.proposed}\nسيتم تحديث البرنامج والخريطة ويمكنك التراجع بعد ذلك.`:`${item.proposed}\nThe itinerary and map will update; you can undo afterward.`,onConfirm:()=>{itineraryManager.snapshot(trip());if(applyReplanSuggestion(trip(),item)){save();renderTrip();showView('intelligence');showToast(state.language==='ar'?'تم تطبيق التحسين.':'Optimization applied.');}}});}));
  $('#addDestination')?.addEventListener('click', () => { const rows=[...document.querySelectorAll('[data-destination-row]')]; const lastRow=rows.at(-1); const countryCode=lastRow?.querySelector('[data-destination-country]')?.value || lastRow?.querySelector('[data-destination-country-inherited]')?.value || ''; if(!countryCode){showToast(state.language==='ar'?'اختر الدولة أولًا، ثم أضف مدينة أخرى.':'Choose a country first, then add another city.');return;} $('#newTripDestinations').insertAdjacentHTML('beforeend', destinationRowHtml('', countryCode, true, false)); wireDestinationRemoval(); });
  $('#addCountryDestination')?.addEventListener('click', () => { $('#newTripDestinations').insertAdjacentHTML('beforeend', destinationRowHtml('', '', true, true)); wireDestinationRemoval(); });
  wireDestinationRemoval();
  $('#aiFillTrip')?.addEventListener('click', () => {
    const brief = $('#aiBrief').value.trim(); if (!brief) { $('#aiReview').textContent = state.language === 'ar' ? 'اكتب وصفًا قصيرًا لرحلتك أولًا.' : 'Write a short trip description first.'; $('#aiReview').hidden = false; return; }
    const copy = state.language === 'ar'; const days = brief.match(/(\d+)\s*(?:أيام|يوم|days?|day)/i); const budget = brief.match(/(?:ميزانية|budget)[^\d]*(\d+)/i) || brief.match(/(\d+)\s*(?:\$|دولار|usd)/i);
    const cityMatches = [{city:'روما',country:'IT',keys:['روما','rome']},{city:'فلورنسا',country:'IT',keys:['فلورنسا','florence']},{city:'طوكيو',country:'JP',keys:['طوكيو','tokyo']},{city:'دبي',country:'AE',keys:['دبي','dubai']},{city:'باريس',country:'FR',keys:['باريس','paris']},{city:'إسطنبول',country:'TR',keys:['اسطنبول','إسطنبول','istanbul']}].filter(item => item.keys.some(key => brief.toLowerCase().includes(key)));
    if (days) $('#newTripDays').value = Math.min(30, Number(days[1])); if (budget) $('#newTripBudget').value = budget[1];
    if (/عائل|family/i.test(brief)) { $('#newTripAdults').value = '2'; $('#newTripChildren').value = '1'; }
    if (cityMatches.length) { $('#newTripDestinations').innerHTML = cityMatches.map((item,index) => destinationRowHtml(item.city,item.country,index>0,index===0 || item.country !== cityMatches[index - 1].country)).join(''); wireDestinationRemoval(); if (!$('#newTripName').value) $('#newTripName').value = copy ? `رحلة ${cityMatches.map(item=>item.city).join(' و')}` : `${cityMatches.map(item=>item.city).join(' & ')} trip`; }
    const review = $('#aiReview'); review.textContent = copy ? 'المساعد ملأ البيانات المبدئية. عدّل أي حقل إن أردت، ثم اضغط «موافق وأنشئ الرحلة».' : 'AI filled a starter plan. Edit any field if needed, then approve and create the trip.'; review.hidden = false;
    $('#createTripSubmit').textContent = copy ? 'موافق وأنشئ الرحلة' : 'Approve & create trip';
  });
  $('#profileForm')?.addEventListener('submit', async event => { event.preventDefault(); const name=$('#profileName').value.trim(), nationality=$('#profileNationality').value, timeFormat=$('#timeFormat').value, weatherPreferences=[...document.querySelectorAll('input[name="weatherPreference"]:checked')].map(input=>input.value), dietaryPreferences=[...document.querySelectorAll('input[name="dietaryPreference"]:checked')].map(input=>input.value), transportPreferences=[...document.querySelectorAll('input[name="transportPreference"]:checked')].map(input=>input.value), tripTypes=[...document.querySelectorAll('input[name="tripType"]:checked')].map(input=>input.value), emergencyPhone=$('#emergencyPhone').value.trim(), emergencyEmail=$('#emergencyEmail').value.trim(), emergencyMessage=$('#emergencyMessage').value.trim(); const error=$('#profileError'); if(!name || !nationality){error.textContent=state.language==='ar'?'أدخل الاسم واختر الجنسية.':'Enter your name and choose a nationality.';return;} state.profile={...state.profile,name,nationality,timeFormat,weatherPreferences,dietaryPreferences,transportPreferences,tripTypes,emergencyPhone,emergencyEmail,emergencyMessage};save(); try { const synced=await syncProfileToApi(); translate();showView('profile');showToast(synced?(state.language==='ar'?'تم حفظ الملف ومزامنته.':'Profile saved and synced.'): (state.language==='ar'?'تم الحفظ على هذا الجهاز. سجّل الدخول للمزامنة.':'Saved on this device. Sign in to sync.')); } catch { translate();showView('profile');showToast(state.language==='ar'?'تم الحفظ محليًا؛ تعذرت المزامنة الآن.':'Saved locally; sync is currently unavailable.'); } });
  $('#signOut')?.addEventListener('click', () => window.travelCompanionAuth?.logout());
  $('#headerSignOut')?.addEventListener('click', () => window.travelCompanionAuth?.logout());
  const openEmergencyMail = (message) => { const subject = state.language==='ar'?'رسالة طوارئ من Travel Companion':'Emergency message from Travel Companion'; window.location.href = `mailto:${encodeURIComponent(state.profile.emergencyEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`; };
  const openEmergencyWhatsApp = (message) => { const number = state.profile.emergencyPhone.replace(/\D/g, ''); if (!number) return; window.location.href = `https://wa.me/${number}?text=${encodeURIComponent(message)}`; };
  $('#openPreparedEmergencyEmail')?.addEventListener('click', () => openEmergencyMail($('#emergencyMessage').value.trim() || defaultEmergencyMessage()));
  $('#sendEmergencyWithLocation')?.addEventListener('click', () => { const status=$('#emergencyLocationStatus'), baseMessage=$('#emergencyMessage').value.trim() || defaultEmergencyMessage(); if (!navigator.geolocation) { status.textContent=state.language==='ar'?'المتصفح لا يدعم تحديد الموقع.':'Your browser does not support location.'; return; } status.textContent=state.language==='ar'?'جارٍ الحصول على موقعك الحالي…':'Getting your current location…'; navigator.geolocation.getCurrentPosition(position => { const {latitude,longitude,accuracy}=position.coords; const locationLink=`https://www.google.com/maps?q=${latitude},${longitude}`; const locationLine=state.language==='ar'?`\n\nموقعي الحالي على الخريطة: ${locationLink}\nدقة الموقع التقريبية: ${Math.round(accuracy)} متر.`:`\n\nMy current map location: ${locationLink}\nApproximate accuracy: ${Math.round(accuracy)} m.`; status.textContent=state.language==='ar'?'تمت إضافة الموقع إلى الرسالة وفتح تطبيق البريد.':'Location was added and your mail app is opening.'; openEmergencyMail(`${baseMessage}${locationLine}`); }, () => { status.textContent=state.language==='ar'?'لم يتم السماح بالموقع أو تعذر الوصول إليه. يمكنك فتح الرسالة بدون موقع.':'Location was unavailable or not permitted. You can open the email without it.'; }, {enableHighAccuracy:true,timeout:12000,maximumAge:60000}); });
  $('#sendEmergencyWhatsApp')?.addEventListener('click', () => { const status=$('#emergencyLocationStatus'), baseMessage=$('#emergencyMessage').value.trim() || defaultEmergencyMessage(); if (!navigator.geolocation) { status.textContent=state.language==='ar'?'المتصفح لا يدعم تحديد الموقع.':'Your browser does not support location.'; return; } status.textContent=state.language==='ar'?'جارٍ الحصول على موقعك الحالي…':'Getting your current location…'; navigator.geolocation.getCurrentPosition(position => { const {latitude,longitude,accuracy}=position.coords; const locationLink=`https://www.google.com/maps?q=${latitude},${longitude}`; const locationLine=state.language==='ar'?`\n\nموقعي الحالي على الخريطة: ${locationLink}\nدقة الموقع التقريبية: ${Math.round(accuracy)} متر.`:`\n\nMy current map location: ${locationLink}\nApproximate accuracy: ${Math.round(accuracy)} m.`; status.textContent=state.language==='ar'?'تمت إضافة الموقع وفتح واتساب.':'Location was added and WhatsApp is opening.'; openEmergencyWhatsApp(`${baseMessage}${locationLine}`); }, () => { status.textContent=state.language==='ar'?'لم يتم السماح بالموقع أو تعذر الوصول إليه.':'Location was unavailable or not permitted.'; }, {enableHighAccuracy:true,timeout:12000,maximumAge:60000}); });
  document.querySelectorAll('[data-apply-suggestion]').forEach(button => button.addEventListener('click', () => { const index=Number(button.dataset.applySuggestion); const ideas=prototypeStops(trip()); const stop=index===0?ideas[0]:{time:'13:00',name:state.language==='ar'?`تجربة طعام محلي في ${trip().country}`:`Local food in ${trip().country}`,detail:state.language==='ar'?'اقتراح تجريبي':'Prototype suggestion',length:state.language==='ar'?'ساعة':'1 hour',icon:'🍽️'}; trip().stops[0] ||= []; if(!trip().stops[0].some(item=>item.name===stop.name)) trip().stops[0].push(stop); save();showToast(state.language==='ar'?'تمت إضافة الاقتراح لليوم الأول.':'Suggestion added to day one.');showView('home');renderStops(); }));
  document.querySelectorAll('[data-adjust-budget]').forEach(button => button.addEventListener('click', () => { const reserve=Math.round(trip().budget*.15); showToast(state.language==='ar'?`احجز ${formatMoney(reserve)} كاحتياطي.`:`Keep ${formatMoney(reserve)} as a buffer.`); }));
  document.querySelectorAll('[data-bookings-view]').forEach(button => button.addEventListener('click', () => showView('bookings')));
  document.querySelectorAll('[data-interest]').forEach(button => button.addEventListener('click', () => { const value = button.dataset.interest; const selected = tripData().interests; const index = selected.indexOf(value); index === -1 ? selected.push(value) : selected.splice(index, 1); save(); showView('planner'); }));
  document.querySelectorAll('[data-generate-plan]').forEach(button => button.addEventListener('click', () => requestSmartPlan(button)));
  $('#addBooking')?.addEventListener('click', () => { const name = $('#bookingName').value.trim(); if (!name) return; tripData().bookings.push({type:state.language==='ar'?'حجز':'Booking',name,date:state.language==='ar'?'قيد التأكيد':'To confirm',icon:'✦'}); save(); showView('bookings'); });
  $('#addDocument')?.addEventListener('click', () => { const name = $('#documentName').value.trim(); if (!name) return; tripData().documents.push({name,type:name.includes('.') ? name.split('.').pop().toUpperCase() : 'DOC'}); save(); showView('bookings'); });
  document.querySelectorAll('[data-remove-booking]').forEach(button => button.addEventListener('click', () => { const index=Number(button.dataset.removeBooking); confirmAction({title:state.language==='ar'?'حذف الحجز؟':'Remove booking?',description:state.language==='ar'?'يمكنك إضافته مجددًا لاحقًا.':'You can add it again later.',onConfirm:()=>{tripData().bookings.splice(index,1);save();showView('bookings');}}); }));
  document.querySelectorAll('[data-remove-document]').forEach(button => button.addEventListener('click', () => { const index=Number(button.dataset.removeDocument); confirmAction({title:state.language==='ar'?'حذف الوثيقة؟':'Remove document?',description:state.language==='ar'?'سيُحذف اسم الوثيقة من هذه الرحلة.':'The document name will be removed from this trip.',onConfirm:()=>{tripData().documents.splice(index,1);save();showView('bookings');}}); }));
  document.querySelectorAll('[data-language-toggle]').forEach(button => button.addEventListener('click', () => { state.language = state.language === 'ar' ? 'en' : 'ar'; save(); translate(); }));
  document.querySelectorAll('[data-theme-toggle]').forEach(button => button.addEventListener('click', () => { state.preferences.theme = state.preferences.theme === 'dark' ? 'system' : 'dark'; document.documentElement.dataset.theme = state.preferences.theme; save(); showView('settings'); }));
  document.querySelectorAll('[data-reset-prototype]').forEach(button => button.addEventListener('click', () => { confirmAction({title:state.language==='ar'?'تجربة دخول أول مرة؟':'Try first-time sign-in?',description:state.language==='ar'?'سنفتح تجربة فارغة لإنشاء رحلتك الأولى. بياناتك الحالية ستبقى محفوظة محليًا ويمكنك استعادتها من الإعدادات.':'A blank first-trip experience will open. Your current data stays in a local backup and can be restored from Settings.',onConfirm:()=>{const backup=localStorage.getItem(STORAGE_KEY);if(backup&&!localStorage.getItem(FIRST_RUN_BACKUP_KEY))localStorage.setItem(FIRST_RUN_BACKUP_KEY,backup);localStorage.removeItem(STORAGE_KEY);location.reload();}}); }));
  document.querySelectorAll('[data-restore-prototype]').forEach(button=>button.addEventListener('click',()=>{const copy=state.language==='ar';confirmAction({title:copy?'استعادة بياناتك السابقة؟':'Restore previous data?',description:copy?'ستعود بياناتك المحفوظة قبل تجربة الدخول الجديد.':'Your data from before the fresh-start preview will return.',onConfirm:()=>{const backup=localStorage.getItem(FIRST_RUN_BACKUP_KEY);if(!backup)return;localStorage.setItem(`${STORAGE_KEY}.fresh-preview`,JSON.stringify(state));localStorage.setItem(STORAGE_KEY,backup);location.reload();}});}));
  document.querySelectorAll('[data-buy-package]').forEach(button=>button.addEventListener('click',()=>{const copy=state.language==='ar',pack=PRICING_PACKAGES.find(item=>item.id===button.dataset.buyPackage);if(!pack)return;confirmAction({title:copy?'تأكيد محاكاة الشراء':'Confirm demo purchase',description:copy?`ستضيف ${pack.passes} تصريح ${pack.passes>1?'رحلات':'رحلة'} مقابل $${pack.price.toFixed(2)}. هذه محاكاة محلية وليست دفعة حقيقية.`:`This adds ${pack.passes} trip pass${pack.passes>1?'es':''} for $${pack.price.toFixed(2)}. It is a local demo, not a real payment.`,onConfirm:()=>{state.wallet=purchaseDemo(state.wallet,pack.id);save();if(createDraftHasContent(state.createDraft)){showView('create');showToast(copy?'تمت إضافة التصاريح؛ أكمل رحلتك واضغط «أنشئ خطتي».':'Passes added; finish your trip and press “Create my plan”.');return;}showView('pricing');showToast(copy?'تمت إضافة التصاريح التجريبية إلى محفظتك.':'Demo passes were added to your wallet.');}}); }));
  document.querySelectorAll('[data-assign-pass]').forEach(button=>button.addEventListener('click',()=>{const copy=state.language==='ar',passId=button.dataset.assignPass;confirmAction({title:copy?'تفعيل Premium لهذه الرحلة؟':'Activate Premium for this trip?',description:copy?`سيُستخدم تصريح واحد لتفعيل «${trip().name}» بشكل دائم. لا يمكن استرجاعه عند حذف الرحلة.`:`One pass permanently activates “${trip().name}”. It is not restored if the trip is deleted.`,onConfirm:()=>{try{state.wallet=activateTripWithPass(state.wallet,trip(),passId);save();showView('pricing');showToast(copy?'تم تفعيل Premium للرحلة.':'Premium was activated for this trip.');}catch{showToast(copy?'تعذر استخدام هذا التصريح.':'This pass could not be used.');}}});}));
  document.querySelectorAll('[data-open-trip]').forEach(button => button.addEventListener('click', () => activateTrip(Number(button.dataset.openTrip))));
  document.querySelectorAll('[data-delete-trip]').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.deleteTrip), selected = state.trips[index];
    if (!selected) return;
    const copy = state.language === 'ar';
    confirmAction({title:copy?'حذف الرحلة؟':'Delete trip?',description:copy?`سيُحذف «${selected.name}» نهائيًا من قاعدة البيانات.`:`“${selected.name}” will be permanently deleted from the database.`,danger:true,onConfirm:async()=>{
      try {
        if (selected.serverId && authSession()?.accessToken) await apiRequest(`trips/${selected.serverId}`, {method:'DELETE'});
        state.trips.splice(index,1);
        if (!state.trips.length) { state.trips.push({id:'new-trip-draft',name:'',country:'',destinations:[],currency:'USD',startDate:'',days:1,travelers:{adults:1,children:0,infants:0,women:0,men:0},budget:0,...localTripDefaults}); state.firstRun=true; }
        state.activeTrip=Math.min(state.activeTrip,state.trips.length-1); save(); showView('trips'); showToast(copy?'تم حذف الرحلة.':'Trip deleted.');
      } catch { showToast(copy?'تعذر حذف الرحلة من قاعدة البيانات.':'Could not delete the trip from the database.'); }
    }});
  }));
  document.querySelectorAll('[data-pricing-view]').forEach(button => button.addEventListener('click', () => showView('pricing')));
  document.querySelectorAll('[data-create-view]').forEach(button => button.addEventListener('click', () => showView('create')));
  document.querySelectorAll('[data-cancel-create]').forEach(button => button.addEventListener('click', () => showView('trips')));
  $('#createTripForm')?.addEventListener('submit', async event => {
    event.preventDefault();
    const copy = state.language === 'ar';
    const name = $('#newTripName').value.trim();
    let lastCountryCode = '', lastCountry = '';
    const destinations = [...document.querySelectorAll('[data-destination-row]')].map((row,index) => { const city = row.querySelector('[data-destination-city]').value.trim(); const countryInput = row.querySelector('[data-destination-country]'); const inheritedCountryCode = row.querySelector('[data-destination-country-inherited]')?.value || ''; const code = countryInput?.value || inheritedCountryCode || lastCountryCode; const country = countryInput ? (countryInput.selectedOptions[0]?.dataset.countryName || '') : (countryName(code) || lastCountry); if (code) lastCountryCode = code; if (country) lastCountry = country; return {id:`destination-${Date.now()}-${index}`,city,country,countryCode:code,order:index + 1}; }).filter(destination => destination.city || destination.country);
    const startDate = $('#newTripStartDate').value, days = Number($('#newTripDays').value), adults = Number($('#newTripAdults').value), children = Number($('#newTripChildren').value), infants = Number($('#newTripInfants').value), women = Number($('#newTripWomen').value), men = Number($('#newTripMen').value), budget = Number($('#newTripBudget').value), currency = $('#newTripCurrency').value;
    const errors = {};
    if (!name) errors.name = copy ? 'اكتب اسمًا للرحلة.' : 'Add a name for the trip.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) errors.startDate = copy ? 'اختر تاريخ بداية الرحلة.' : 'Choose the trip start date.';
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
    if (!tripPassesAvailable()) { state.createDraft = readCreateDraft(); save(); openTripCheckout(() => $('#createTripForm')?.requestSubmit()); return; }
    const submitButton = $('#createTripSubmit'); if (submitButton) { submitButton.disabled = true; submitButton.textContent = copy ? 'جارٍ إنشاء الرحلة…' : 'Creating your trip…'; }
    const primaryDestination = destinations[0];
    let apiTrip = null;
    if (authSession()?.accessToken) {
      try {
        apiTrip = await apiRequest('trips', {method:'POST',body:JSON.stringify({name,currencyCode:currency,startDate,days,adults,children,infants,women,men,budget,destinations:destinations.map(destination=>({countryCode:destination.countryCode,cityName:destination.city,order:destination.order}))})});
      } catch (requestError) {
        const message = requestError instanceof Error ? requestError.message : (copy?'تعذر حفظ الرحلة على الخادم.':'Could not save the trip to the server.');
        error.textContent = copy ? `تعذر حفظ الرحلة في قاعدة البيانات: ${message}. بياناتك محفوظة؛ حاول مجددًا.` : `Could not save the trip to the database: ${message}. Your details are kept; try again.`;
        error.classList.add('show');
        if (submitButton) { submitButton.disabled = false; submitButton.textContent = `${copy ? 'أنشئ خطتي' : 'Create my plan'} →`; }
        return;
      }
    }
    if (state.firstRun) { state.trips=[]; state.firstRun=false; }
    const createdTrip = { id:apiTrip?.id || `trip-${Date.now()}`, serverId:apiTrip?.id || null, name, country:primaryDestination.country, destinations, currency, startDate:apiTrip?.startDate || startDate, days: Math.min(30, days), travelers:{adults,children,infants,women,men}, budget, spent: 0, stops: {}, saved: [], checklist: [], checkedItems: [], notes: '', chat: [], bookings: [], documents: [], expenses: [], interests: [] };
    const pass = walletSummary(state.wallet).passes.find(item => item.status === 'available');
    if (pass) state.wallet = activateTripWithPass(state.wallet, createdTrip, pass.passId);
    state.trips.push(createdTrip);
    state.createDraft = null;
    state.activeTrip = state.trips.length - 1; resetItinerarySelection(); save(); translate(); showView('home'); showToast(apiTrip ? (copy?'تم إنشاء الرحلة وحفظها في قاعدة البيانات.':'Trip created and saved to the database.') : (copy?'تم إنشاء الرحلة محليًا. سجّل الدخول لحفظها ومزامنتها.':'Trip created locally. Sign in to save and sync it.'));
  });
  document.querySelectorAll('[data-save-place]').forEach(button => button.addEventListener('click', () => { const name=button.dataset.savePlace; if(!tripData().saved.includes(name)) { tripData().saved.push(name); showToast(state.language==='ar'?'تم حفظ المكان.':'Place saved.'); } save(); showView(activeView); }));
  document.querySelectorAll('[data-remove-saved]').forEach(button => button.addEventListener('click', () => { const index=Number(button.dataset.removeSaved); confirmAction({title:state.language==='ar'?'إزالة المكان؟':'Remove place?',description:state.language==='ar'?'يمكنك حفظه مجددًا من الاستكشاف.':'You can save it again from Explore.',onConfirm:()=>{tripData().saved.splice(index,1);save();showView(activeView);showToast(state.language==='ar'?'تمت إزالة المكان.':'Place removed.');}}); }));
  $('[data-request-budget-estimate]')?.addEventListener('click', async event => { const button=event.currentTarget, copy=state.language==='ar'; button.disabled=true; button.textContent=copy?'جارٍ تجهيز المحاكاة…':'Preparing mock…'; try { state.budgetEstimates[trip().id]=await requestBudgetEstimate(trip()); save(); showView('budget'); showToast(state.budgetEstimates[trip().id].mode==='mock-demo' ? (copy?'تم إنشاء محاكاة تقديرية للعرض.':'Demo estimate created for review.') : (copy?'تم استلام تقدير الـBackend.':'Backend estimate received.')); } catch { showToast(copy?'تعذر الاتصال بخدمة التقدير. راجع Backend endpoint لاحقًا.':'Could not reach the estimate service. Check the backend endpoint later.'); button.disabled=false; button.innerHTML=`${icon('sparkles',{size:16})}<span>${copy?'تشغيل المحاكاة':'Run mock estimate'}</span>`; } });
  $('[data-edit-total-budget]')?.addEventListener('click', () => openModal({title:state.language==='ar'?'تعديل إجمالي الميزانية':'Edit total budget',description:state.language==='ar'?'هذا هو سقف التخطيط للرحلة، وليس مصروفًا فعليًا.':'This is the trip planning limit, not an actual expense.',fields:[{name:'total',label:state.language==='ar'?'الميزانية الإجمالية':'Total budget',type:'number',value:String(trip().budgetData.totalBudget),min:0,required:true}],submitLabel:state.language==='ar'?'حفظ':'Save',onSubmit:values=>{const total=Number(values.total);if(!Number.isFinite(total)||total<0)return false;trip().budgetData.totalBudget=total;trip().budget=total;save();renderBudget();showView('budget');}}));
  $('[data-edit-reserve]')?.addEventListener('click', () => openModal({title:state.language==='ar'?'احتياطي الطوارئ':'Emergency reserve',description:state.language==='ar'?'الاحتياطي مخصص للطوارئ ولا يُسجّل كمصروف.':'Reserve is allocated for emergencies and is not recorded as spending.',fields:[{name:'mode',label:state.language==='ar'?'النوع':'Type',type:'select',value:trip().budgetData.emergencyReserve.mode,options:[{value:'fixed',label:state.language==='ar'?'مبلغ ثابت':'Fixed amount'},{value:'percent',label:state.language==='ar'?'نسبة مئوية':'Percentage'}]},{name:'value',label:state.language==='ar'?'القيمة':'Value',type:'number',value:String(trip().budgetData.emergencyReserve.value),min:0,required:true}],submitLabel:state.language==='ar'?'حفظ الاحتياطي':'Save reserve',onSubmit:values=>{setEmergencyReserve(trip(),values);save();showView('budget');}}));
  $('[data-edit-exchange-rate]')?.addEventListener('click', () => {const copy=state.language==='ar', base=trip().budgetData.baseCurrency;openModal({title:copy?'سعر صرف يدوي':'Manual exchange rate',description:copy?`أدخل كم ${base} يساوي وحدة واحدة من العملة الأخرى. لا يستخدم التطبيق سعرًا حيًا أو افتراضيًا.`:`Enter how many ${base} one unit of the other currency equals. The app does not use a live or default rate.`,fields:[{name:'currency',label:copy?'العملة الأخرى':'Other currency',type:'select',value:'EUR',options:currencies.filter(([code])=>code!==base).map(([value,label])=>({value,label}))},{name:'rate',label:copy?`كم ${base} لكل وحدة؟`:`${base} per 1 unit`,type:'number',min:0,required:true}],submitLabel:copy?'حفظ السعر':'Save rate',onSubmit:values=>{const rate=Number(values.rate);if(!(rate>0))return false;trip().budgetData.exchangeRates[values.currency]=rate;save();showView('budget');}});});
  document.querySelectorAll('[data-edit-category]').forEach(button=>button.addEventListener('click',()=>{const item=trip().budgetData.categories.find(category=>category.id===button.dataset.editCategory);if(!item)return;openModal({title:state.language==='ar'?`تعديل ${item.ar}`:`Edit ${item.en}`,description:state.language==='ar'?'المبلغ المخطط لا يعني أنه مدفوع.':'Planned amount is not a payment.',fields:[{name:'planned',label:state.language==='ar'?'المبلغ المخطط':'Planned amount',type:'number',value:String(item.planned),min:0,required:true},{name:'notes',label:state.language==='ar'?'ملاحظة (اختياري)':'Note (optional)',value:item.notes||''}],submitLabel:state.language==='ar'?'حفظ الفئة':'Save category',onSubmit:values=>{try{setBudgetCategory(trip(),item.id,{planned:Number(values.planned),notes:values.notes});save();showView('budget');}catch{return false;}}});}));
  $('[data-add-budget-expense]')?.addEventListener('click',()=>{const copy=state.language==='ar', categories=trip().budgetData.categories;const available=referenceCurrencies.length?referenceCurrencies.map(item=>({value:item.code,label:`${item.code} · ${item.name}`})):currencies.map(([value,label])=>({value,label}));openModal({title:copy?'إضافة مصروف':'Add expense',description:copy?'اختر «مدفوع فعليًا» فقط إذا تم الدفع. المخطط والتقدير يدخلان في التوقع ولا يزيدان المصروف الفعلي.':'Choose “Actual paid” only when money was paid. Planned and estimated amounts affect forecast, not actual spending.',fields:[{name:'description',label:copy?'الوصف':'Description',required:true},{name:'amount',label:copy?'المبلغ':'Amount',type:'number',min:0,required:true},{name:'currency',label:copy?'العملة':'Currency',type:'select',value:trip().budgetData.baseCurrency,options:available},{name:'categoryId',label:copy?'الفئة':'Category',type:'select',value:'other',options:categories.map(item=>({value:item.id,label:`${item.icon} ${copy?item.ar:item.en}`}))},{name:'status',label:copy?'الحالة':'Status',type:'select',value:'actual',options:[{value:'actual',label:copy?'مدفوع فعليًا':'Actual paid'},{value:'planned',label:copy?'مخطط':'Planned'},{value:'estimated',label:copy?'تقدير يدوي':'Manual estimate'}]},{name:'dayId',label:copy?'رقم اليوم (اختياري)':'Trip day (optional)',type:'number',min:1},{name:'cityId',label:copy?'المدينة (اختياري)':'City (optional)'}],submitLabel:copy?'إضافة المصروف':'Add expense',onSubmit:values=>{try{const day=values.dayId===''?null:Math.max(0,Number(values.dayId)-1);addBudgetExpense(trip(),{...values,dayId:day});save();renderBudget();showView('budget');showToast(copy?'تمت إضافة المصروف.':'Expense added.');}catch(error){showToast(copy?'أدخل وصفًا ومبلغًا صحيحًا أكبر من صفر.':'Enter a description and a valid amount above zero.');return false;}}});});
  document.querySelectorAll('[data-duplicate-expense]').forEach(button=>button.addEventListener('click',()=>{duplicateBudgetExpense(trip(),button.dataset.duplicateExpense);save();showView('budget');}));
  document.querySelectorAll('[data-remove-expense-id]').forEach(button=>button.addEventListener('click',()=>{const expense=trip().budgetData.expenses.find(item=>item.expenseId===button.dataset.removeExpenseId);if(!expense)return;confirmAction({title:state.language==='ar'?'حذف المصروف؟':'Delete expense?',description:state.language==='ar'?`سيُحذف «${expense.description}» من هذه الرحلة فقط.`:`“${expense.description}” will be removed from this trip only.`,onConfirm:()=>{removeBudgetExpense(trip(),expense.expenseId);migrateBudget(trip());save();renderBudget();showView('budget');}});}));
  $('#addCheck')?.addEventListener('click', () => { const item=$('#checkItem').value.trim();if(item){tripData().checklist.push(item);save();showView('organizer');showToast(state.language==='ar'?'تمت إضافة العنصر.':'Item added.');} });
  document.querySelectorAll('[data-check]').forEach(input=>input.addEventListener('change',()=>{tripData().checkedItems[Number(input.dataset.check)]=input.checked;save();}));
  document.querySelectorAll('[data-remove-check]').forEach(button=>button.addEventListener('click',()=>{const index=Number(button.dataset.removeCheck);confirmAction({title:state.language==='ar'?'حذف العنصر؟':'Delete item?',description:state.language==='ar'?'سيُحذف من قائمة هذه الرحلة.':'It will be removed from this trip checklist.',onConfirm:()=>{tripData().checklist.splice(index,1);tripData().checkedItems.splice(index,1);save();showView('organizer');showToast(state.language==='ar'?'تم حذف العنصر.':'Item deleted.');}});}));
  $('#tripNotes')?.addEventListener('input', event => { tripData().notes=event.target.value;save(); });
  $('[data-profile-view]')?.addEventListener('click',()=>showView('profile'));
  $('[data-edit-payment-info]')?.addEventListener('click',()=>{const copy=state.language==='ar',info=trip().organizer.paymentInfo, currenciesText=info.acceptedCurrencies.join(', ');openModal({title:copy?'العملة والدفع':'Currency & payments',description:copy?'معلومة محلية للرحلة: لا تؤكد القبول الفعلي لدى التجار، لكنها تساعدك على التحضير.':'Local trip information: it does not guarantee merchant acceptance, but helps you prepare.',fields:[{name:'currencies',label:copy?'العملات المقبولة (افصل بفاصلة)':'Accepted currencies (comma-separated)',value:currenciesText,required:true},{name:'cash',label:copy?'كاش':'Cash',type:'select',value:info.methods.includes('cash')?'yes':'no',options:[{value:'yes',label:copy?'متاح':'Available'},{value:'no',label:copy?'غير محدد':'Not specified'}]},{name:'card',label:copy?'بطاقة محلية':'Local card',type:'select',value:info.methods.includes('card')?'yes':'no',options:[{value:'yes',label:copy?'متاح':'Available'},{value:'no',label:copy?'غير محدد':'Not specified'}]},{name:'international',label:copy?'بطاقة دولية':'International card',type:'select',value:info.methods.includes('international')?'yes':'no',options:[{value:'yes',label:copy?'متاح':'Available'},{value:'no',label:copy?'غير محدد':'Not specified'}]},{name:'notes',label:copy?'ملاحظات اختيارية':'Optional notes',value:info.notes||''}],submitLabel:copy?'حفظ معلومات الدفع':'Save payment info',onSubmit:values=>{setPaymentInfo(trip(),{acceptedCurrencies:values.currencies.split(',').map(item=>item.trim().toUpperCase()),methods:['cash','card','international'].filter(key=>values[key]==='yes'),notes:values.notes});save();showView('organizer');}});});
  $('[data-organizer-add]')?.addEventListener('click',()=>{const copy=state.language==='ar';openModal({title:copy?'إضافة مهمة تحضير':'Add preparation task',description:copy?'المهام تُحفظ محليًا ويمكن إكمالها دون إنترنت.':'Tasks are stored locally and can be completed offline.',fields:[{name:'title',label:copy?'عنوان المهمة':'Task title',required:true},{name:'category',label:copy?'الفئة':'Category',type:'select',value:'before',options:TASK_CATEGORIES.map(item=>({value:item.id,label:`${item.icon} ${copy?item.ar:item.en}`}))},{name:'priority',label:copy?'الأولوية':'Priority',type:'select',value:'medium',options:[{value:'critical',label:copy?'حرج':'Critical'},{value:'high',label:copy?'عالٍ':'High'},{value:'medium',label:copy?'متوسط':'Medium'},{value:'low',label:copy?'منخفض':'Low'}]},{name:'dueDate',label:copy?'موعد نهائي اختياري':'Optional due date',type:'date'}],submitLabel:copy?'إضافة المهمة':'Add task',onSubmit:values=>{try{addOrganizerTask(trip(),values);save();showView('organizer');}catch{return false;}}});});
  document.querySelectorAll('[data-organizer-toggle]').forEach(button=>button.addEventListener('click',()=>{const task=trip().organizer.tasks.find(item=>item.taskId===button.dataset.organizerToggle);if(!task)return;updateOrganizerTask(trip(),task.taskId,{status:task.status==='completed'?'not-started':'completed'});save();showView('organizer');}));
  document.querySelectorAll('[data-organizer-delete]').forEach(button=>button.addEventListener('click',()=>{const task=trip().organizer.tasks.find(item=>item.taskId===button.dataset.organizerDelete);if(!task)return;confirmAction({title:state.language==='ar'?'حذف المهمة؟':'Delete task?',description:task.title,onConfirm:()=>{removeOrganizerTask(trip(),task.taskId);save();showView('organizer');}});}));
  document.querySelectorAll('[data-organizer-accept]').forEach(button=>button.addEventListener('click',()=>{const suggestion=organizerSuggestions(trip(),state.profile).find(item=>item.id===button.dataset.organizerAccept);if(!suggestion)return;addOrganizerTask(trip(),{...suggestion,source:'suggestion'});save();showView('organizer');}));
  document.querySelectorAll('[data-organizer-dismiss]').forEach(button=>button.addEventListener('click',()=>{trip().organizer.dismissedSuggestions.push(button.dataset.organizerDismiss);save();showView('organizer');}));
  $('#chatForm')?.addEventListener('submit', event => { event.preventDefault(); const input=$('#chatInput'), button=event.currentTarget.querySelector('button'), text=input.value.trim();if(!text)return;button.disabled=true;tripData().chat.push({role:'user',text});tripData().chat.push({role:'assistant',text:state.language==='ar'?'اقتراح تجريبي: وزّع الأماكن القريبة من بعضها في اليوم نفسه، واترك وقتًا مرنًا للتنقل.':'Example idea: group nearby places on the same day and leave flexible time for transit.'});save();showView('assistant'); });
}

$('#addStop').addEventListener('click', () => {
  const copy=state.language==='ar', destination=trip().destinations?.[0]?.city || trip().country, searchUrl=`https://www.google.com/maps/search/${encodeURIComponent(destination)}`;
  openModal({title:copy?'أضف محطة مرتبطة بالخريطة':'Add a map-linked stop',descriptionHtml:copy?`اكتب الاسم كما يظهر في Google Maps، أو الصق رابط المكان / الإحداثيات. يمكنك إضافة تكلفة تقديرية اختيارية؛ لن تُسجّل كمصروف فعلي.<br><a class="medical-map-link" target="_blank" rel="noopener" href="${searchUrl}">🗺️ افتح Google Maps لتحديد المكان</a>`:`Enter the place name as shown in Google Maps, or paste its link / coordinates. You can add an optional estimate; it will not be recorded as actual spending.<br><a class="medical-map-link" target="_blank" rel="noopener" href="${searchUrl}">🗺️ Open Google Maps to choose a place</a>`,fields:[{name:'name',label:copy?'اسم المحطة':'Stop name',required:true},{name:'mapLocation',label:copy?'اسم المكان في Google Maps أو إحداثياته':'Google Maps place name or coordinates',required:true},{name:'time',label:copy?'الوقت':'Time',type:'time',value:'17:00',required:true},{name:'cost',label:copy?'تكلفة تقديرية اختيارية بعملة الرحلة':'Optional estimate in trip currency',type:'number',min:0}],submitLabel:copy?'أضف واربط بالدبوس':'Add and pin on map',onSubmit:values=>{if(!values.name.trim()||!values.mapLocation.trim())return false;const current=trip(), rawLocation=values.mapLocation.trim(), mapQuery=/^https?:/i.test(rawLocation)?`${values.name.trim()}, ${current.country}`:rawLocation, coordinates=parseCoordinates(rawLocation), cost=Number(values.cost);current.stops[selectedDay] ||= [];current.stops[selectedDay].push({time:values.time,name:values.name.trim(),mapQuery,...coordinates,detail:t('addDetail'),length:copy?'قابلة للتعديل':'Editable',icon:'📍',...(Number.isFinite(cost)&&cost>0?{cost}: {})});save();activeMapStop=current.stops[selectedDay].length-1;renderTrip();focusMapStop(activeMapStop);showToast(copy?'تمت إضافة المحطة ووضع دبوسها على الخريطة.':'Stop added and pinned on the map.');}});
});
$('#newTrip').addEventListener('click', () => {
  showView('create');
});
$('#tripSafety').addEventListener('click', openTripSafety);
$('#localGuideDashboard').addEventListener('click', () => showView('localGuide'));
$('#intelligenceDashboard').addEventListener('click', () => showView('intelligence'));
$('#exportDashboard').addEventListener('click', () => showView('export'));
$('#exportTreasureMap').addEventListener('click', exportTreasureMap);
$('#installApp').addEventListener('click', async () => { if (!deferredInstallPrompt) return; deferredInstallPrompt.prompt(); await deferredInstallPrompt.userChoice; deferredInstallPrompt = null; $('#installApp').hidden = true; });
$('#editBudget').addEventListener('click', event => {
  event.preventDefault();
  openModal({title:state.language==='ar'?'تعديل الميزانية':'Edit budget',description:state.language==='ar'?'يمكنك تحديث الميزانية في أي وقت.':'You can update the budget in any time.',fields:[{name:'budget',label:state.language==='ar'?'الميزانية':'Budget',type:'number',value:String(trip().budgetData?.totalBudget ?? trip().budget),min:0,required:true}],submitLabel:state.language==='ar'?'حفظ الميزانية':'Save budget',onSubmit:values=>{const budget=Number(values.budget);if(!Number.isFinite(budget)||budget<0)return false;migrateBudget(trip());trip().budget=budget;trip().budgetData.totalBudget=budget;save();renderBudget();showToast(state.language==='ar'?'تم تحديث الميزانية.':'Budget updated.');}});
});
$('.more').addEventListener('click', () => showView('planner'));
$('.railbottom').addEventListener('click', () => showView('settings'));
$('#profileButton').addEventListener('click', () => showView('profile'));
$('#langBtn').addEventListener('click', () => { state.language = state.language === 'ar' ? 'en' : 'ar'; save(); translate(); void loadReferenceData(); });
document.querySelectorAll('.day').forEach(button => button.addEventListener('click', () => { selectItineraryDay(Number(button.dataset.day), Number(button.dataset.mapDestination || 0)); document.querySelector('.day.active')?.classList.remove('active'); button.classList.add('active'); renderStops(); }));
// Keep trip content and budget dynamic when switching between Arabic and English.
$('.tripname h2').id = 'tripTitle'; $('.tripname small').id = 'tripMeta';
const desktopViews=['home','trips','explore','saved','budget','organizer'];
const mobileViews=['home','explore','create','saved','settings'];
document.querySelectorAll('.railnav .iconbtn').forEach((button,i)=>{button.dataset.view=desktopViews[i]||'home';button.addEventListener('click',()=>showView(button.dataset.view));});
document.querySelectorAll('.mobilemenu button').forEach((button,i)=>{button.dataset.view=mobileViews[i]||'home';button.addEventListener('click',()=>showView(button.dataset.view));});
const addRailNavigation=(view,label,iconName)=>{const button=document.createElement('button');button.className='iconbtn';button.title=label;button.setAttribute('aria-label',label);button.innerHTML=icon(iconName,{size:21});button.dataset.view=view;button.addEventListener('click',()=>showView(view));document.querySelector('.railnav').append(button);};
function syncAdminNavigation() {
  document.querySelector('[data-view="admin"]')?.remove();
  document.querySelector('#adminDashboardShortcut')?.remove();
  if (!isAdminSession()) return;
  const label = state.language==='ar' ? 'إدارة البيانات' : 'Data admin';
  addRailNavigation('admin', label, 'clipboard');
  const shortcut = document.createElement('button');
  shortcut.type = 'button';
  shortcut.id = 'adminDashboardShortcut';
  shortcut.className = 'header-admin';
  shortcut.innerHTML = `${icon('clipboard',{size:15})}<span>${label}</span>`;
  shortcut.title = label;
  shortcut.addEventListener('click', () => showView('admin'));
  $('#headerSignOut')?.before(shortcut);
}
addRailNavigation('assistant','مساعد الرحلة','sparkles');
addRailNavigation('localGuide','الدليل المحلي','compass');
addRailNavigation('intelligence','ذكاء الرحلة','chart');
addRailNavigation('export','تصدير واستيراد الرحلة','download');
addRailNavigation('pricing','Premium وتصاريح الرحلات','wallet');
syncAdminNavigation();
void refreshAuthenticatedUser();
document.documentElement.dataset.theme = state.preferences.theme || 'system';
translate();
void loadReferenceData();
if (state.firstRun) showView('create');
