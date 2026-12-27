const sharedHost = 'vps.babiesiq.tech';
const sharedFormat = 'vps-id-colon-root-password';
const validPort = value => Number.isInteger(value) && value > 0 && value <= 65535;

export function sshConnection(item) {
  const route = item.sshGateway;
  const shared = route?.vpsId != null || route?.authFormat === sharedFormat || route?.transport === 'ssh-gateway-shared-root';
  const managed = !!route || !!item.sshGatewayStatus || item.sshHost === sharedHost;
  const blocked = ['pending', 'unavailable'].includes(item.sshGatewayStatus)
    || (item.status && item.status !== 'running');
  const validRoute = !blocked && route?.status === 'ready'
    && route.host === sharedHost && validPort(route.port)
    && /^SHA256:[a-zA-Z0-9+/]{43}$/.test(route.hostKeyFingerprint || '')
    && (shared
      ? route.username === 'root' && route.authFormat === sharedFormat && /^\d{8}$/.test(route.vpsId)
      : /^(root|root-\d{8})$/.test(route.username));
  const gateway = validRoute ? route : null;
  const host = managed ? sharedHost : (typeof item.sshHost === 'string' ? item.sshHost : '');
  const port = gateway?.port || (!managed && !blocked && /^[a-z0-9][a-z0-9.-]*$/i.test(host) && validPort(item.sshPort) ? item.sshPort : 0);
  const username = gateway?.username || 'root';
  const command = host && port ? `ssh ${port === 22 ? '' : '-p ' + port + ' '}${username}@${host}` : '';
  return {
    gateway, host, port, username, command, managed,
    usesSharedRoot: !!gateway && shared,
    canReveal: !!command && item.passwordRevealAvailable !== false && item.rootResetStatus !== 'completed',
  };
}
