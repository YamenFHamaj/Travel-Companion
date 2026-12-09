import { getBudgetAlerts, getBudgetSummary } from '../budget/budget-service.js';

export function scoreTrip(trip,analysis) {
  const critical=analysis.issues.filter(issue=>issue.level==='critical').length, warnings=analysis.issues.filter(issue=>issue.level==='warning').length;
  const totalStops=Object.values(trip.stops||{}).flat().length, days=analysis.days;
  const geographic=Math.max(25,100-(critical*30)-(warnings*8));
  const schedule=Math.max(20,100-(critical*38)-(warnings*9));
  const balanced=days.filter(day=>day.stops.filter(stop=>!stop.stay).length>=2&&day.stops.filter(stop=>!stop.stay).length<=4).length;
  const daily=Math.round((balanced/Math.max(1,trip.days))*100);
  const estimated=analysis.information.knownCosts, budget=Number(trip.budget)||0, unknown=analysis.information.missingCosts;
  const budgetSummary=getBudgetSummary(trip), budgetAlerts=getBudgetAlerts(trip);
  const financialPenalty=(budgetSummary.projectedDelta<0?35:0)+budgetAlerts.filter(item=>item.level==='warning').length*5;
  const budgetScore=!budget?25:Math.max(35,Math.min(100,100-(estimated>budget?20:0)-financialPenalty-Math.min(25,unknown*3)));
  const prep=Math.round((analysis.preparation.prepDone+(analysis.preparation.hasAccommodation?1:0)+((trip.documents||[]).length?1:0))/Math.max(1,analysis.preparation.prepTotal+2)*100);
  const dimensions={geographic,schedule,daily,budget:budgetScore,preparation:Math.min(100,prep)};
  const overall=Math.round(dimensions.geographic*.25+dimensions.schedule*.25+dimensions.daily*.2+dimensions.budget*.15+dimensions.preparation*.15);
  const classification=overall>=90?'Excellent':overall>=75?'Good':overall>=60?'Needs Improvement':'Needs Attention';
  return {overall,classification,dimensions,totalStops,budgetSummary,budgetAlerts};
}
