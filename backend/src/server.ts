import app from "./app";
import { connectDb } from "./config/db";
import { env } from "./config/env";

const startServer = async (): Promise<void> => {
  try {
    await connectDb();
    app.listen(env.PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Backend running on port ${env.PORT}`);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Failed to start backend", error);
    process.exit(1);
  }
};

void startServer();
