import model from "../models/User.js";
import bcrypt from "bcryptjs";

const hashed = bcrypt.hashSync("1234", 10);

export const admin = async () => {
  const existingemail = await model.findOne({ email: "hk03012004@gmail.com" });

  if (!existingemail) {
    await model.create({
      name: "Hari",
      email: "hk03012004@gmail.com",
      password: hashed,
      role: "admin",
    });

    console.log("Admin Created");
  }
};
