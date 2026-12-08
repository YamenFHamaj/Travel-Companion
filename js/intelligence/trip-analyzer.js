const arabicDigits = value => String(value ?? '').replace(/[٠-٩]/g, digit => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit));
export const timeMinutes = value => { const [hour, minute] = arabicDigits(value).split(':').map(Number); return Number.isFinite(hour) ? hour * 60 + (minute || 0) : null; };
export const durationMinutes = value => { const text=arabicDigits(value).toLowerCase(); if(!text || /راحة|rest|editable/.test(text)) return null; const hours=/(\d+(?:\.\d+)?)\s*(?:ساعة|ساعات|hour|hours|h)/.exec(text), minutes=/(\d+)\s*(?:دقيقة|دقائق|min)/.exec(text); let total=hours?Number(hours[1])*60:0; if(/ساعتان|ساعتين|two hours/.test(text)) total=120; else if(/ساعة|hour/.test(text)&&!total) total=60; if(/نصف|half/.test(text)) total+=30; if(minutes) total+=Number(minutes[1]); return total||null; };
const issue = (level,title,description,day,stops=[],action=null) => ({id:`${level}-${day}-${stops.join('-')}-${title}`,level,title,description,day,stops,action});
export function analyzeTrip(trip) {
  const issues=[], days=[]; let knownCosts=0, missingCosts=0;
  for(let day=0;day<trip.days;day++) {
    const stops=[...(trip.stops?.[day]||[])].sort((a,b)=>(timeMinutes(a.time)??9999)-(timeMinutes(b.time)??9999));
    const activities=stops.filter(stop=>!stop.stay), timed=stops.filter(stop=>timeMinutes(stop.time)!==null), travel=stops.slice(1).reduce((total,stop)=>total+(durationMinutes(stop.travelFromPrevious)||0),0);
    const activity=activities.reduce((total,stop)=>total+(durationMinutes(stop.length)||0),0);
    stops.forEach(stop=>Number.isFinite(Number(stop.cost))?knownCosts+=Number(stop.cost):missingCosts++);
    const dayIssues=[];
    if(activities.length>4) dayIssues.push(issue('warning','يوم مزدحم','يحتوي اليوم على أكثر من 4 محطات نشاط؛ قد تحتاج وقتًا أقل أو نقلًا أكثر.',day,activities.map((_,index)=>index),'removeStop'));
    if(!activities.length) dayIssues.push(issue('suggestion','يوم فارغ','لا توجد أنشطة كافية لتقييم توازن اليوم.',day,[],'addStop'));
    for(let index=1;index<timed.length;index++) { const previous=timed[index-1], current=timed[index], previousStart=timeMinutes(previous.time), currentStart=timeMinutes(current), visit=durationMinutes(previous.length), transfer=durationMinutes(current.travelFromPrevious); if(visit===null||transfer===null) continue; const available=currentStart-previousStart; if(available < visit+transfer) dayIssues.push(issue('critical','تعارض في الوقت',`الوقت بين «${previous.name}» و«${current.name}» لا يكفي للزيارة والانتقال.`,day,[index-1,index],'increaseTime')); }
    if(travel>activity && activity>0) dayIssues.push(issue('warning','تنقل أكثر من النشاط','وقت التنقل الموثق أكبر من وقت الأنشطة؛ راجع ترتيب المحطات.',day,[],'reorder'));
    if(activities.length && activities.length<2 && day<Math.max(0,trip.days-1)) dayIssues.push(issue('suggestion','وقت مرن كبير','قد يكون لديك مساحة لإضافة محطة قريبة أو فترة راحة مقصودة.',day,[],'addStop'));
    days.push({day,stops,activity,travel,issues:dayIssues}); issues.push(...dayIssues);
  }
  const hasAccommodation=Object.values(trip.stops||{}).flat().some(stop=>stop.stay), prepDone=(trip.checkedItems||[]).filter(Boolean).length, prepTotal=(trip.checklist||[]).length;
  if(!hasAccommodation) issues.push(issue('warning','معلومة الإقامة ناقصة','لم يتم العثور على محطة إقامة في البرنامج؛ أضف الفندق أو مكان المبيت.',null,[],'addAccommodation'));
  if(prepTotal && prepDone<prepTotal) issues.push(issue('suggestion','قائمة التجهيز غير مكتملة',`تم إنجاز ${prepDone} من ${prepTotal} عناصر التحضير.`,null,[],'openOrganizer'));
  if(!trip.budget) issues.push(issue('warning','الميزانية غير محددة','لا يمكن تقييم قابلية الميزانية بدون قيمة إجمالية.',null,[],'setBudget'));
  const information={missingCosts,knownCosts,coordinatesAvailable:Object.values(trip.stops||{}).flat().filter(stop=>Number.isFinite(Number(stop.latitude))&&Number.isFinite(Number(stop.longitude))).length};
  return {issues,days,information,preparation:{hasAccommodation,prepDone,prepTotal}};
}
