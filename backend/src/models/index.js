// Central require point so every model is registered with Mongoose before any
// query runs — refs resolve by model name string, so require order doesn't
// matter for correctness, but importing them all here means a new model file
// can never be "forgotten" by whichever route happens to load first.
module.exports = {
  User: require('./User'),
  AdminUser: require('./AdminUser'),
  OtpVerification: require('./OtpVerification'),

  Profile: require('./Profile'),
  Theme: require('./Theme'),
  Link: require('./Link'),
  SocialLink: require('./SocialLink'),
  ContentBlock: require('./ContentBlock'),

  Product: require('./Product'),
  Order: require('./Order'),
  Transaction: require('./Transaction'),
  Campaign: require('./Campaign'),

  Lead: require('./Lead'),

  CustomDomain: require('./CustomDomain'),
  Plan: require('./Plan'),
  Subscription: require('./Subscription'),

  TeamMember: require('./TeamMember'),

  AnalyticsEvent: require('./AnalyticsEvent'),
  AnalyticsDailyStat: require('./AnalyticsDailyStat'),

  SupportTicket: require('./SupportTicket'),
  Notification: require('./Notification'),
  AuditLog: require('./AuditLog'),
};
