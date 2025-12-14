import mongoose from "mongoose";

export const connectdb = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("mongo is connected");
  } catch (e) {
    console.log("mongo failed to connect", e);
  }
};
