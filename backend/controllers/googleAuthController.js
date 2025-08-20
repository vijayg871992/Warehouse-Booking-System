const passport = require('passport');
const authConfig = require('../config/authConfig');

const googleAuth = passport.authenticate('google', {
  scope: ['profile', 'email']
});

const googleCallback = (req, res, next) => {
  passport.authenticate('google', { session: false }, (err, user, info) => {
    console.log('Google OAuth callback - err:', err, 'user:', user ? 'exists' : 'null', 'info:', info);
    
    if (err) {
      console.error('Google OAuth error:', err);
      return res.redirect(`${process.env.CLIENT_URL || 'https://vijayg.dev/warehouse-booking'}/#/auth/error?message=oauth_error`);
    }

    if (!user) {
      console.error('No user returned from Google OAuth');
      return res.redirect(`${process.env.CLIENT_URL || 'https://vijayg.dev/warehouse-booking'}/#/auth/error?message=no_user`);
    }

    try {
      const token = authConfig.generateToken({ id: user.id, email: user.email });
      const refreshToken = authConfig.generateRefreshToken({ id: user.id });

      const redirectUrl = `${process.env.CLIENT_URL || 'https://vijayg.dev/warehouse-booking'}/user/dashboard?token=${encodeURIComponent(token)}&refresh_token=${encodeURIComponent(refreshToken)}&user=${encodeURIComponent(JSON.stringify(user.toJSON()))}`;
      
      return res.redirect(redirectUrl);
    } catch (tokenError) {
      console.error('Token generation error:', tokenError);
      return res.redirect(`${process.env.CLIENT_URL || 'https://vijayg.dev/warehouse-booking'}/#/auth/error?message=token_error`);
    }
  })(req, res, next);
};

module.exports = {
  googleAuth,
  googleCallback
};