import test from 'node:test';
import assert from 'node:assert/strict';
import {rewardDestination,rewardTab,rewardLogin} from '../src/services/rewardNavigation.js';
test('only internal exact reward destinations survive login',()=>{
 for(const value of ['/dashboard/rewards','/dashboard/rewards?tab=wallet','/dashboard/rewards?tab=partners','/dashboard/rewards?tab=leaderboard'])assert.equal(rewardDestination(value),value);
 for(const value of [null,'//example.com','https://example.com','/dashboard/rewards?tab=wallet&next=https://example.com','/dashboard/rewards?tab=../../','/dashboard/rewards#x'])assert.equal(rewardDestination(value),'');
 assert.equal(rewardTab('?tab=unknown'),'wallet');
 assert.equal(rewardLogin('/dashboard/rewards?tab=partners'),'/login?next=%2Fdashboard%2Frewards%3Ftab%3Dpartners');
});
