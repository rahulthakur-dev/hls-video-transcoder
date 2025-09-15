// File: src/test-oidc.js
try {
  console.log("Attempting to require('openid-client')...");
  const oidc = require('openid-client');
  console.log("Successfully required 'openid-client'.");

  console.log("Checking for the 'Issuer' class...");

  const { Issuer } = oidc;

  if (Issuer && typeof Issuer.discover === 'function') {
    console.log("SUCCESS: The 'Issuer' class was found and has a 'discover' method!");
  } else {
    console.error("FAILURE: The 'Issuer' class is missing or incorrect in the imported module.");
    console.log("Contents of the imported module:", oidc);
  }
} catch (e) {
  console.error("A critical error occurred while trying to require 'openid-client':", e);
}