import test from 'node:test';
import assert from 'node:assert/strict';
import { activateTripWithPass, purchaseDemo, walletSummary } from '../js/monetization/trip-pass-service.js';
test('demo bundles issue the configured number of passes',()=>{const wallet=purchaseDemo({},'bundle-3',{now:1});assert.equal(wallet.availablePasses,3);assert.equal(wallet.transactions[0].price,6.99);});
test('one pass activates exactly one trip',()=>{let wallet=purchaseDemo({},'single',{now:1});const trip={id:'trip-a'};wallet=activateTripWithPass(wallet,trip,wallet.passes[0].passId,{now:2});assert.equal(trip.plan,'premium');assert.equal(wallet.availablePasses,0);assert.throws(()=>activateTripWithPass(wallet,{id:'trip-b'},wallet.passes[0].passId),/PASS_UNAVAILABLE/);});
test('premium trip cannot consume another pass',()=>{let wallet=purchaseDemo({},'bundle-3',{now:1});const trip={id:'trip-a'};wallet=activateTripWithPass(wallet,trip,wallet.passes[0].passId);assert.throws(()=>activateTripWithPass(wallet,trip,wallet.passes[1].passId),/TRIP_ALREADY_PREMIUM/);assert.equal(walletSummary(wallet).availablePasses,2);});
