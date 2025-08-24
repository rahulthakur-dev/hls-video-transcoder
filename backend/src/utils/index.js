function getCurrentUrl(req) {
  // original helper you referenced
  const proto = req.headers['x-forwarded-proto'] || req.protocol;
  const host = req.headers['x-forwarded-host'] || req.get('host');
  return `${proto}://${host}${req.originalUrl}`;
}

module.exports = { getCurrentUrl };