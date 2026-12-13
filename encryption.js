const crypto = require('crypto');

const ALGORITHM = 'aes-256-gcm';

if (!process.env.ENCRYPTION_KEY || process.env.ENCRYPTION_KEY.length !== 64) {
  throw new Error('ENCRYPTION_KEY must be 64 hex characters in the .env file');
}
const KEY = Buffer.from(process.env.ENCRYPTION_KEY, 'hex');

function encrypt(text) {
  if (text === null || text === undefined || text === '') {
    return null;
  }
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
  const data = Buffer.concat([cipher.update(String(text), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return iv.toString('hex') + ':' + tag.toString('hex') + ':' + data.toString('hex');
}

function decrypt(stored) {
  if (!stored) {
    return null;
  }
  const [ivHex, tagHex, dataHex] = stored.split(':');
  const decipher = crypto.createDecipheriv(ALGORITHM, KEY, Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  const text = Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]);
  return text.toString('utf8');
}

module.exports = { encrypt, decrypt };