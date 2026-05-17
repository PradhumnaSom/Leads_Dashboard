process.env.NODE_ENV = process.env.NODE_ENV ?? "test";
process.env.MONGODB_URI = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/smart_leads_dashboard_test";
process.env.JWT_SECRET = process.env.JWT_SECRET ?? "test_secret_123456";
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? "7d";
process.env.CORS_ORIGIN = process.env.CORS_ORIGIN ?? "http://localhost:5173";
process.env.PORT = process.env.PORT ?? "5000";
process.env.ALLOW_PUBLIC_ADMIN_REGISTRATION = process.env.ALLOW_PUBLIC_ADMIN_REGISTRATION ?? "false";
