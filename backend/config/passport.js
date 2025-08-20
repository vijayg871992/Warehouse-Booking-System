const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const JwtStrategy = require('passport-jwt').Strategy;
const ExtractJwt = require('passport-jwt').ExtractJwt;
const { Op } = require('sequelize');
const User = require('../models/User');
const authConfig = require('./authConfig');

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID || "73222571136-gqucuvvhoo07832g170uia10fvamgotm.apps.googleusercontent.com",
  clientSecret: process.env.GOOGLE_CLIENT_SECRET || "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",
  callbackURL: process.env.GOOGLE_CALLBACK_URL || "https://vijayg.dev/warehouse-booking/auth/google/callback"
}, async (accessToken, refreshToken, profile, done) => {
  try {
    let user = await User.findOne({ 
      where: { google_id: profile.id }
    });

    if (user) {
      return done(null, user);
    }

    user = await User.findOne({ 
      where: { email: profile.emails[0].value }
    });

    if (user) {
      user.google_id = profile.id;
      await user.save();
      return done(null, user);
    }

    try {
      user = await User.create({
        google_id: profile.id,
        name: profile.displayName,
        email: profile.emails[0].value,
        role: 'user'
      });
      return done(null, user);
    } catch (createError) {
      // Handle unique constraint violation - user might have been created by another request
      if (createError.name === 'SequelizeUniqueConstraintError') {
        // Try to find the user again
        user = await User.findOne({ 
          where: { 
            [Op.or]: [
              { google_id: profile.id },
              { email: profile.emails[0].value }
            ]
          }
        });
        
        if (user) {
          // Update google_id if missing
          if (!user.google_id) {
            user.google_id = profile.id;
            await user.save();
          }
          return done(null, user);
        }
      }
      throw createError;
    }
  } catch (error) {
    console.error('Google OAuth error:', error);
    return done(error, null);
  }
}));

passport.use(new JwtStrategy({
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: authConfig.secret
}, async (jwtPayload, done) => {
  try {
    if (jwtPayload.id === 1 && jwtPayload.email === 'admin') {
      return done(null, {
        id: 1,
        name: 'Admin',
        email: 'admin',
        role: 'admin',
        phone: '0000000000'
      });
    }

    const user = await User.findByPk(jwtPayload.id);
    if (user) {
      return done(null, user);
    }
    return done(null, false);
  } catch (error) {
    return done(error, false);
  }
}));

module.exports = passport;