const clone=value=>JSON.parse(JSON.stringify(value));
export class ItineraryManager {
  constructor(){this.undoStack=[];this.redoStack=[];}
  snapshot(trip){this.undoStack.push(clone(trip.stops||{}));if(this.undoStack.length>30)this.undoStack.shift();this.redoStack=[];}
  undo(trip){if(!this.undoStack.length)return false;this.redoStack.push(clone(trip.stops||{}));trip.stops=this.undoStack.pop();return true;}
  redo(trip){if(!this.redoStack.length)return false;this.undoStack.push(clone(trip.stops||{}));trip.stops=this.redoStack.pop();return true;}
  move(trip,fromDay,fromIndex,toDay,toIndex){this.snapshot(trip);const stop=trip.stops[fromDay]?.splice(fromIndex,1)[0];if(!stop)return false;(trip.stops[toDay]||=[]).splice(Math.max(0,toIndex),0,stop);return true;}
  remove(trip,day,index){this.snapshot(trip);return Boolean(trip.stops[day]?.splice(index,1)[0]);}
  duplicate(trip,day,index){this.snapshot(trip);const stop=trip.stops[day]?.[index];if(!stop)return false;trip.stops[day].splice(index+1,0,{...clone(stop),name:`${stop.name} (نسخة)`});return true;}
}
