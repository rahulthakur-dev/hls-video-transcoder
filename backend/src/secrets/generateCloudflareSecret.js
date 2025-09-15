// generateCloudflareSecret.js
const { getSignedUrl } = require("@aws-sdk/cloudfront-signer");


// The full private key, including the BEGIN and END lines
const privateKeyString = `-----BEGIN PRIVATE KEY-----
MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQDHzut24tyXVgX+
9fr49JRHc5bR0onPf/SzP47NmiZIDKfzdAjc2y+ewG7r5FP5+OWvJ6NvVfX4bRro
NOfr685C2ZGPbnyJyBvurJ987GvnkIwz5SypeaVf4wDjNYbx7A08AO/xK6J17eFJ
8bnNJVfplvazR5bEydbGV/8J8Ag1n58B8+INEaE3N6fp6rhg8jgcx4P4yeGiygBj
qGM2CQ0CCP0LMitDAknKqB0dWBmN6jsh5SCCmYySmXB6tSSVXpbOVGx6D9r4VWhS
lIfNCWnvNL0rTLTQDF195UwF3YxnqDqCxXA9nqZs+SBV6FM4lopcRb3UXdYK0Ikh
ySsyLGdxAgMBAAECggEAWp565jlvqGdIYuD2yVBLq7g9z7236Nb0iRMrVg4yjHzI
8z5OArSZ/VrzM6MjfvymVvEYS5dl7hy1lljgUnxo2KLKRI3sh6StHmtGDic/rQ8+
tw6aWeak3T8cGPAe2rufKPaX2/5ZOTkA80NhbCwimftwudCfDXMpKF2iesRVRNPp
1MlOGE6dzPDWFyKXEFcNp0AEYNb4Ul46pUL7Ny+66J9TFm4+JimY56TVNMkXd/gl
eXfNxaFw1/IzJqEx6A4+YAkb2pZHJ1EgTAruaMH5eJ718ZXXXmlY02vaGLi6B5S/
HGmVKFhZP3Lsm1G89/Xe7g4mMgut25rL2nkwFWxDvQKBgQDodpkhYI1j1BHGnq4V
uB4T9m6xr1P9CzEmOgrMSmejtkRJaBx1WLxu9LPk9o6Osm60UKBwtI2uSQLMH8h0
AAm1GkPsqxUVvQ/y88IZhryQf5aKiCL8TPYdSpmNa3C0ReYqUDDo+qHlK0jfcvTm
bJ+4kpPl/WriLn4yaE8lu+xSQwKBgQDcCekiAKZCeQKyPfnOdxAEkotmOzQHbaOc
CtqJ40JgT0n8+kdOm+gacIxmt0YmrAvUzTWRsMlhrpCyxBWoEliOPgwBGUgU6Z53
kubogs+Sx5POSvgaOzt3A70K0D+aYjXDMEqz4Hx+56XvTa2vJx2LOS3J4pg+JxfE
czQ3ykqmOwKBgQC51IUZX3vnv9Ht+0+i4Sp6PtfChywW7ul9a4zSPvCWuM/h9q45
SJRqBogAkvDnNdC1qHZ5YnyYRJlN4GJ4CMe51KNUAHe8hwTG7QHPMhxvTu9jEu0U
z9k3FTmnCapxEieqz6wpsqHU90MsDVOlGFSeUd6VTn4xDYWoeiY7PfzuzQKBgQCC
UgBY2ieeUQtuw9QTG2NKQfz75G6RQ7dV8Pu0FPw4DF3WzeizvxT9q9EL+No8h0NO
mudyTVFIYFpk9kuZSpxWSptTf0S41hC74y6NYQRNe5Sn5rEA4Dn86CLrp6Ez75zF
6PEljfxOMSaPD+OhTDpsPcZHvsPKc97YxB6WOGJ0BwKBgC0IbwXQBajrFO5+QOhV
/KkJ+35hN6oa2UrNlffFrNg9yWrt9RTMlqx3X/TihVvRXHhwKKdl3j3/idv6Whi5
Fvd7QmiCAt7o46eyJcf3NgJwViqent+v2KBNAzjOReiQN5mkragmHAVVmPvR5ZJC
xOzbTxiFYD0TNJmxp2wbJ89W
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
    keyPairId: "K3951GXPFU3R3T",
    privateKey: privateKeyString,
    dateLessThan: new Date(Date.now() + expiresInSeconds * 1000)
  });
}

module.exports = {generateCdnUrl};