function cleanText(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.replace(/[<>]/g, '').trim();
}

function isEmail(value) {
  return (
    typeof value === 'string' &&
    value.length <= 254 &&
    /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value)
  );
}

function isStrongPassword(value) {
  return (
    typeof value === 'string' &&
    value.length >= 8 &&
    Buffer.byteLength(value) <= 72 &&
    /[A-Z]/.test(value) &&
    /[a-z]/.test(value) &&
    /[0-9]/.test(value) &&
    /[^A-Za-z0-9]/.test(value)
  );
}

function isId(value) {
  return /^[1-9][0-9]*$/.test(String(value));
}

function isPhone(value) {
  return typeof value === 'string' && /^\+?[0-9 ]{7,20}$/.test(value);
}

function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isDateTime(value) {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value) &&
    isDate(value.slice(0, 10)) &&
    !Number.isNaN(Date.parse(value))
  );
}

module.exports = { cleanText, isEmail, isStrongPassword, isId, isPhone, isDate, isDateTime };