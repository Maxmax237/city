function publicUser(user) {
  if (!user) return null;
  const { password_hash, ...rest } = user;
  return { ...rest, is_premium: !!rest.is_premium, trial_used: !!rest.trial_used };
}

function isStillPremium(user) {
  if (!user) return false;
  if (!user.is_premium) return false;
  if (!user.premium_until) return false;
  return new Date(user.premium_until).getTime() > Date.now();
}

module.exports = { publicUser, isStillPremium };
