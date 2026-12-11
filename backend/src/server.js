import { app } from "./app.js";
import { connectDb } from "./config/db.js";
import { env } from "./config/env.js";
import { isCloudinaryConfigured } from "./config/cloudinary.js";
import { isMailConfigured } from "./config/mail.js";
import { ensureAdmin } from "./services/admin.service.js";

const start = async () => {
  await connectDb();
  await ensureAdmin();

  app.listen(env.PORT, () => {
    console.log(`🚀 Server running on port ${env.PORT}`);
    console.log(
      `🔒 Cloudinary: ${isCloudinaryConfigured ? "configured 🔒" : "not configured 🔒"}`,
    );
    console.log(
      `📧 Email: ${isMailConfigured ? "configured" : "not configured"}`,
    );
  });
};

start().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});
