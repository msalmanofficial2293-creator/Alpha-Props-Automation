require('dotenv').config();

function getBaseUrl() {
  return process.env.BASE_URL || 'https://app.alpha-props.com';
}

function getValidLoginCredentials() {
  const email = process.env.LOGIN_EMAIL;
  const password = process.env.LOGIN_PASSWORD;

  if (!email || !password) {
    return null;
  }

  return { email, password };
}

function hasValidLoginCredentials() {
  return getValidLoginCredentials() !== null;
}

module.exports = {
  getBaseUrl,
  getValidLoginCredentials,
  hasValidLoginCredentials,
};
