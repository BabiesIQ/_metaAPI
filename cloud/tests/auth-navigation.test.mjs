import test from 'node:test';
import assert from 'node:assert/strict';
import {safeAuthDestination,isProtectedPath} from '../src/services/authNavigation.js';
test('known internal routes only',()=>{
 for(const input of ['//evil.com','https://evil.com','/admin','/dashboard/../login','/dashboard%2frewards','/dashboard#x','/\\evil.com'])assert.equal(safeAuthDestination(input),'');
 assert.equal(safeAuthDestination('/create-server?ram=2&cpu=4'),'/dashboard/instances/new?cpu=4&ram=2');
 assert.equal(safeAuthDestination('/dashboard/rewards?tab=partners'),'/dashboard/rewards?tab=partners');
 assert.equal(safeAuthDestination('/dashboard/checkout?token=ABC&paypalReturn=1'),'/dashboard/checkout');
 assert.equal(safeAuthDestination('/dashboard/checkout?token=ABC&paypalReturn=1',{local:true}),'/dashboard/checkout?paypalReturn=1&token=ABC');
 assert.equal(isProtectedPath('/settings'),true);assert.equal(isProtectedPath('/docs'),false);
});

test('trailing slash and case variants cannot bypass the session gate',()=>{
 assert.equal(isProtectedPath('/Dashboard/'),true);
 assert.equal(isProtectedPath('/SETTINGS/'),true);
 assert.equal(safeAuthDestination('/Dashboard/Rewards/?tab=partners'),'/dashboard/rewards?tab=partners');
 assert.equal(safeAuthDestination('/dashboard%2frewards/'),'');
});
