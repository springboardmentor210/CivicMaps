const crypto = require('crypto');

const hashValue = (value) =>
  crypto.createHmac('sha256', process.env.JWT_SECRET).update(String(value)).digest('hex');

const generateCode = () => String(crypto.randomInt(0, 1000000)).padStart(6, '0');

const generateResetToken = () => crypto.randomBytes(32).toString('hex');

const safeEqual = (a, b) => {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
};

module.exports = { hashValue, generateCode, generateResetToken, safeEqual };