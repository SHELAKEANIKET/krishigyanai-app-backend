import crypto from "crypto"

const base64 = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64");

// Compute X-VERIFY header format:
// SHA256(base64(payload) + path + salt) + "###" + saltIndex
function computeXVerify(payloadBase64, path, salt, saltIndex = "1") {
  const toHash = payloadBase64 + path + salt;
  const hash = crypto.createHash("sha256").update(toHash).digest("hex");
  return `${hash}###${saltIndex}`;
}

// To verify a callback, PhonePe sends payload (body) and X-VERIFY header; compute same and compare.
function verifyCallbackSignature(
  body,
  path,
  salt,
  saltIndex = "1",
  receivedXVerify
) {
  const payloadBase64 = Buffer.from(JSON.stringify(body)).toString("base64");
  const expected = computeXVerify(payloadBase64, path, salt, saltIndex);
  return expected === receivedXVerify;
}

export { base64, computeXVerify, verifyCallbackSignature };
