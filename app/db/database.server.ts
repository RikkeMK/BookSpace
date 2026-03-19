import mongoose from "mongoose";

export default function connectDb() {
  if (process.env.NODE_ENV === "development") {
    mongoose.set("overwriteModels", true);
  }

  const readyState = mongoose.connection.readyState;
  if (readyState > 0) {
    console.log(
      "Mongoose: Re-using existing connection (readyState: %d",
      readyState,
    );
    return Promise.resolve();
  }

  mongoose.connection.on("error", (error: any) => {
    console.error("Mongoose: error %s", error);
  });

  for (const event of ["connected", "reconnected", "disconnected", "close"]) {
    mongoose.connection.on(event, () => {
      console.log("Mongoose: %s", event);
    });
  }

  if (!process.env.MONGO_URL) {
    throw new Error("MONGO_URL environment variable is not defined");
  }
  return mongoose.connect(process.env.MONGO_URL).catch((error: any) => {
    console.error(error);
  });
}
