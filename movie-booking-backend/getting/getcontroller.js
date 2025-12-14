import userdb from "../models/userdeatils.js";
import model from "../models/User.js";
import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { sendEmail } from "../utils/sendEmail.js";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


export const getcontroller = async (req, res) => {
  try {
    const status = req.query.status;

    if (status === "all") {
      const users = await userdb.find().populate("userid");
      return res.json(users);
    }

    const filtered = await userdb.find({ status }).populate("userid");
    return res.json(filtered);

  } catch (error) {
    console.log("Error in allusers:", error);
    res.status(500).json({ error: error.toString() });
  }
};

export const userUpdate = async (req, res) => {
  try {
    const userid = req.params.id;
    const updatestatus = req.body.status;

    if (!["accepted", "rejected"].includes(updatestatus)) {
      return res.json({ message: "Invalid status" });
    }

    const updatedUser = await userdb
      .findByIdAndUpdate(
        userid,
        { status: updatestatus },
        { new: true }
      )
      .populate("userid");

    if (!updatedUser) {
      return res.json({ message: "Invalid user" });
    }

    if (updatestatus === "accepted") {
      const baseUser = updatedUser.userid;

      const plainPassword = Math.random().toString(36).slice(-8);
      const encrypted = await bcrypt.hash(plainPassword, 10);

      await model.findByIdAndUpdate(baseUser._id, {
        password: encrypted,
        role: "authorized",
      });

     
      const html = `
        <h2>Hello ${baseUser.name},</h2>
        <p>Your application has been <b>approved</b>.</p>

        <h3>Your Login Credentials</h3>
        <p><b>Email:</b> ${baseUser.email}</p>
        <p><b>Password:</b> ${plainPassword}</p>

        <p>Keep these credentials safe.</p>
      `;

      await sendEmail(baseUser.email, "Authorized Login Details", html);
      console.log("Email sent to:", baseUser.email);
    }

    return res.json({
      message: "Status updated",
      updated: updatedUser,
    });
  } catch (error) {
    console.log("Error in userUpdate:", error);
    res.status(500).json({ error: error.toString() });
  }
};

export const certicateDisplay = async (req, res) => {
  try {
    const certName = req.params.certificate;

    const filePath = path.join(__dirname, "..", "uploads", certName);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "File not found" });
    }

    res.sendFile(filePath);

  } catch (error) {
    console.log("Error in certificateDisplay:", error);
    res.status(500).json({ error: error.toString() });
  }
};
