// generateCloudflareSecret.js
const { getSignedUrl } = require("@aws-sdk/cloudfront-signer");

// The full private key, including the BEGIN and END lines
const privateKeyString = `-----BEGIN PRIVATE KEY-----
MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQCL99v5zeCCCUZY
Xy9X9VmJOkBk3Lts1V9dZ7LPS56ZIO5RPgt+O5H6/T22IevkcmkBFMZoFal1ZpRb
SS2yUoh5o65SNuTkw2M/jE6mPqADDscK0AEU0Ue5b6qzy0gkIYnW4sSP6QQh5s+B
FQqYVvLPZUXf6QNNN1XpoQ3mwStpgxHClUe1GGYjmKyEyVlvo2hUKw+cLX9XLTMJ
lNYAWV6U9+O9LhYRy8vfOaBSmsy41fR4J0lWZcbNqN5B5GZsusAWAEVj9yMMXUhf
pZCw2ZKEV3FGPKQI5x/2p2qc4O0/S498pVt6Urn0L2ShBeL4bGnVjeIGKrGftRvY
gRMohxpdAgMBAAECggEAIMeKJqliwglyhkk6cPbGgocYJBb2tPEOnbUmsPoEeVe3
QGMPtX81e6qZrIEqucxaj5SCN8eU8Wf16CAN+eRuzk/5SAtPlUy1/mC5XaEuf7DT
CBL5Ids2WTUP7P33VfDd02u1vX9Ehr0DjTc0jUNVp6EP2XW8XnXOYsHjW86TAGlH
SOAWA6Ha2D2k3nzh7Hh987eTGAcU9dQ8be9MFO4kg/dsmhGe7lYoYWzmXa3wUF2j
fus8v9rkZP0PrXCKyFMK3XWs06I+w8WvR7ZRsRco/+tg6jDw2prQDipRiZBN3Czi
01GDW2JpZVlWAhy5Ivsp2aLz6wtEvCdhteeOudlMEQKBgQDC4NKoZOzJx6VHA8S5
GXWbo+LUrtjv4X62o/P1UVvIwoLlTkZS+TzY+P9kC7napfPQ2pp0Q8XX3Ruu3a7U
f26/TgPAaURQWB/7CzNvRE8Xza9ovlUotjQF4hl16TrzVJq1c7izE3W7ofVoNPUh
Dt4MVTU1EA3DSGqOZf4JfY3IMQKBgQC33jJ59LkxyM4YZZ9BIPXe3Z3LbGQo91LF
EP9WT7jniXXjpn1uRf7vXsgdN+y3m3fBgY7jsNOkzTVi0otOkb4FPAytUlkDrtLb
dg2fN7HUKwjxjLTFd2zIbTDrN6B/kcCEkOocfPekei/BbYiXQFR6Wgyu6bVwWZ21
xw4vBvTV7QKBgBMn2k0nLodfEoX6ftnbAM59u4xAa56YwcXeM9rHVohTZl535T2+
thZ101TYOjqd2WuMMWaASvA/EbuMmuTUaeRwHLpLHqXvI6WfojyrsEKcu0NGgkRw
NIjngq0ucdb9V//CEkO4A/ifoOnPWtEXDwiTT5mZrGCnu6GnsOLp7ofhAoGAS7Gp
zhM1eo1Uay7K1SEgl1Nc9rX0tfi7lm1c8Md5M7ifU8zirlcakKjQcVbomN3j+0G+
9XWCa8IfTEOpHftZ4wXJokDYbG+4VqjPCtD+4H2m/OoUMYbsvcZV8T/BT0NNokWW
W4wG2yuGJXdWWA4fuQ8BUbDdBRefmYoNCMcwXDECgYEAo7XMmxKQ1f7xH66QsCwX
HEciasVqj4iw/vcl8oZGYycHJsfsNK1j8NlsNa9OveCkvqWgsQM+WISDJzWsMUaB
RQmsN1PeL54nvgD7tSswAL1jVeqpRWtwPYPo7c5empY5nswjx83Ai/PkmEEWIpFM
hYUv7iWSuLLKY9ZzYq9IwZs=
-----END PRIVATE KEY-----`;

/**
 * Generate a CloudFront signed URL that expires after `expiresInSeconds`.
 *
 * @param {string} url               The URL to sign.
 * @param {number} expiresInSeconds  Seconds until expiry (default 3600 = 1h).
 * @returns {Promise<string>}        The signed URL.
 */
async function generateCdnUrl(url, expiresInSeconds = 3600) {
  return getSignedUrl({
    url,
    keyPairId: process.env.CLOUDFRONT_KEY_PAIR_ID,
    privateKey: privateKeyString,
    dateLessThan: new Date(Date.now() + expiresInSeconds * 1000)
  });
}

module.exports = {generateCdnUrl};