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

/**
 * Dedicated Passed-state evaluation fixture (FUN-034).
 * Does not fall back to LOGIN_EMAIL / LOGIN_PASSWORD.
 */
function getPassedEvaluationCredentials() {
  const email = process.env.PASSED_LOGIN_EMAIL;
  const password = process.env.PASSED_LOGIN_PASSWORD;

  if (!email || !password) {
    return null;
  }

  return { email, password };
}

function hasPassedEvaluationCredentials() {
  return getPassedEvaluationCredentials() !== null;
}

/**
 * Dedicated Failed-state evaluation fixture (FUN-035 max-drawdown fail observe-only).
 * Does not fall back to LOGIN_EMAIL / LOGIN_PASSWORD.
 */
function getFailedEvaluationCredentials() {
  const email = process.env.FAILED_LOGIN_EMAIL;
  const password = process.env.FAILED_LOGIN_PASSWORD;

  if (!email || !password) {
    return null;
  }

  return { email, password };
}

function hasFailedEvaluationCredentials() {
  return getFailedEvaluationCredentials() !== null;
}

module.exports = {
  getBaseUrl,
  getValidLoginCredentials,
  hasValidLoginCredentials,
  getPassedEvaluationCredentials,
  hasPassedEvaluationCredentials,
  getFailedEvaluationCredentials,
  hasFailedEvaluationCredentials,
};
