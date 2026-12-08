import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeTrip } from '../js/intelligence/trip-analyzer.js';
import { scoreTrip } from '../js/intelligence/trip-scoring-engine.js';
import { ItineraryManager } from '../js/intelligence/itinerary-manager.js';
import { generateReplanSuggestions, applyReplanSuggestion } from '../js/intelligence/smart-replanning-engine.js';

const trip = () => ({days:2,budget:500,stops:{0:[{name:'A',time:'09:00',length:'ساعتان',cost:100},{name:'B',time:'10:00',length:'ساعة',travelFromPrevious:'30 دقيقة',cost:100}],1:[{name:'Hotel',time:'18:00',length:'راحة',stay:true}]},checklist:['Passport'],checkedItems:[true],documents:[{name:'booking'}]});
test('analyzer catches a schedule conflict without inventing missing-coordinate warnings',()=>{const result=analyzeTrip(trip());assert.ok(result.issues.some(item=>item.level==='critical'&&item.title==='تعارض في الوقت'));assert.equal(result.information.coordinatesAvailable,0);});
test('score is calculated from analyzer data',()=>{const item=trip(), score=scoreTrip(item,analyzeTrip(item));assert.ok(score.overall>=0&&score.overall<=100);assert.ok(score.dimensions.schedule<100);});
test('itinerary manager supports move, undo and redo',()=>{const item=trip(), manager=new ItineraryManager();assert.equal(manager.move(item,0,0,1,0),true);assert.equal(item.stops[1][0].name,'A');assert.equal(manager.undo(item),true);assert.equal(item.stops[0][0].name,'A');assert.equal(manager.redo(item),true);assert.equal(item.stops[1][0].name,'A');});
test('smart replanning proposes and applies a balancing move',()=>{const item=trip();item.stops[0].push({name:'C'},{name:'D'},{name:'E'});const plan=generateReplanSuggestions(item,{language:'ar'});const move=plan.suggestions.find(suggestion=>suggestion.type==='move');assert.ok(move);assert.equal(applyReplanSuggestion(item,move),true);assert.equal(item.stops[0].filter(stop=>!stop.stay).length,4);assert.equal(item.stops[1].filter(stop=>!stop.stay).length,1);});
