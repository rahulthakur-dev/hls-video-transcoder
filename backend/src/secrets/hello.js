import { getSignedUrl } from "@aws-sdk/cloudfront-signer";
import fs from "fs";

// The full private key, including the BEGIN and END lines
const privateKeyString = fs.readFileSync("cf-private-key.pem", "utf8");

const signedUrl = await getSignedUrl({
  url: 
  "https://cloudfront.rahulthakur.dev/Screenshot+2025-08-23+at+6.04.54%E2%80%AFPM.png",
  keyPairId: process.env.CLOUDFRONT_KEY_PAIR_ID || "KX4RWIMNED5QF",
  // Use the variable that holds the real key
  privateKey: privateKeyString,
  dateLessThan: new Date(Date.now() + 3600 * 1000) // 1 hour expiry
});

console.log('signedUrl', signedUrl);






// import { getSignedUrl } from "@aws-sdk/cloudfront-signer";
// import fs from "fs";

// const privateKey = fs.readFileSync("cf-private-key.pem", "utf8");
// const keyPairId = "K3EXAMPLEKEYID"; // from CloudFront when you uploaded pub key
// const domain = "d123456abcdef.cloudfront.net"; // or your custom domain

// const signedUrl = getSignedUrl({
//   url: `https://${domain}/videos/demo.mp4`,
//   keyPairId,
//   dateLessThan: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1 hour expiry
//   privateKey,
// });

// console.log(signedUrl);