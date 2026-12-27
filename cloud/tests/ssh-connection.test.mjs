import test from 'node:test';
import assert from 'node:assert/strict';
import {sshConnection} from '../src/services/sshConnection.js';

const host='vps.babiesiq.tech';
const route={
  status:'ready',host,port:22,username:'root',vpsId:'01234567',
  authFormat:'vps-id-colon-root-password',transport:'ssh-gateway-shared-root',
  hostKeyFingerprint:'SHA256:'+'A'.repeat(43),
};
const item={status:'running',sshHost:host,sshPort:24320,sshGateway:route};
test('copy command respects verified public port including rollback',()=>{
  assert.equal(sshConnection(item).command,'ssh root@vps.babiesiq.tech');
  assert.equal(sshConnection({...item,sshGateway:{...route,port:24320}}).command,'ssh -p 24320 root@vps.babiesiq.tech');
  assert.equal(sshConnection(item).usesSharedRoot,true);
  assert.equal(sshConnection(item).gateway.vpsId,'01234567');
});
test('no stale provider details, command or reveal when managed route is not verified',()=>{
  for (const override of [
    {sshGatewayStatus:'pending'},{sshGatewayStatus:'unavailable'},{status:'stopped'},
    {sshGateway:undefined},...[
      {host:'other.example'},{hostKeyFingerprint:''},{port:undefined},{port:65536},
      {status:'pending'},{username:'other'},{authFormat:''},{vpsId:'abc'},
    ].map(fields=>({sshGateway:{...route,...fields}})),
  ]) {
    const value=sshConnection({...item,...override});
    assert.equal(value.command,'');
    assert.equal(value.canReveal,false);
    assert.equal(value.port,0);
  }
});
test('no reveal of expired, consumed or superseded credentials',()=>{
  assert.equal(sshConnection({...item,passwordRevealAvailable:false}).canReveal,false);
  assert.equal(sshConnection({...item,rootResetStatus:'completed'}).canReveal,false);
  assert.equal(sshConnection(item).canReveal,true);
});
test('direct and legacy logins retain their formats',()=>{
  assert.equal(sshConnection({sshHost:'host.example',sshPort:2001}).command,'ssh -p 2001 root@host.example');
  const legacy={status:'ready',host,port:2002,username:'root-01234567',hostKeyFingerprint:route.hostKeyFingerprint};
  assert.equal(sshConnection({sshGateway:legacy}).command,'ssh -p 2002 root-01234567@vps.babiesiq.tech');
});
