// frontend/src/utils/S3Client.js
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { CognitoIdentityClient } from "@aws-sdk/client-cognito-identity";
import { fromCognitoIdentityPool } from "@aws-sdk/credential-provider-cognito-identity";

// — YOUR CONFIGURATION —
const region         = "ap-south-1";
const userPoolId     = "ap-south-1_QJTDIvV3R";
const identityPoolId = "ap-south-1:b0095f5e-1216-4535-9b9e-c5f1cef8a90c";
const bucketName     = "capstone-project-rahul";

/**
 * Builds an S3 client using the user's Cognito ID token.
 */
export function createS3Client() {
  const idToken = localStorage.getItem("idToken");
  if (!idToken) throw new Error("User not authenticated");

  return new S3Client({
    region,
    credentials: fromCognitoIdentityPool({
      client: new CognitoIdentityClient({ region }),
      identityPoolId,
      logins: {
        [`cognito-idp.${region}.amazonaws.com/${userPoolId}`]: idToken
      }
    })
  });
}

/**
 * Uploads a media fragment directly to S3 under a per-session folder with sequential chunk names.
 * @param {Blob|ArrayBuffer} fragment  The media data to upload.
 * @param {string} sessionId           The UUID of the recording session.
 * @param {number} index               The zero-based chunk index.
 */
export async function uploadToS3(fragment, sessionId, index) {
  // Build an S3 client using the current user's Cognito credentials
  const s3 = createS3Client();

  // Prepare the body: if it's a Blob, convert to ArrayBuffer
  let body = fragment;
  if (fragment instanceof Blob) {
    body = await fragment.arrayBuffer();
  }

  // Pad the chunk index to two digits (e.g., "00", "01", "12")
  const padded = String(index).padStart(2, '0');

  // Construct the S3 key: recordings/{sessionId}/raw_chunks/chunks_{padded}.mp4
  const key = `recordings/raw_chunks/${sessionId}/chunks_${padded}.mp4`;

  // Upload parameters
  const params = {
    Bucket: bucketName,
    Key: key,
    Body: body,
    ContentType: fragment.type || 'application/octet-stream'
  };

  // Perform the upload
  await s3.send(new PutObjectCommand(params));
  console.log(`Uploaded chunk ${padded} to s3://${bucketName}/${key}`);
}
