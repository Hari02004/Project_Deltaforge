import models from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Fields cannot be empty" });
  }

  const alreadyuser = await models.findOne({ email });
  if (alreadyuser) {
    return res.status(400).json({ message: "User already exists" });
  }

  const hashedpassword = await bcrypt.hash(password, 10);

  const newuser = await models.create({
    name,
    email,
    password: hashedpassword,
    role: "user",
  });

  return res.status(201).json({
    message: "User Registered Successfully",
    user: newuser,
  });
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ Message: "Email and password required" });
  }

  const alreadyuser = await models.findOne({ email });
  if (!alreadyuser) {
    return res.status(400).json({ message: "User not found" });
  }

  const compare = await bcrypt.compare(password, alreadyuser.password);
  if (!compare) {
    return res.status(400).json({ message: "Incorrect Password" });
  }

  const token = jwt.sign(
    {
      id: alreadyuser._id,
      email: alreadyuser.email,
      role: alreadyuser.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  return res.status(200).json({
    message: "Login Successful",
    user: alreadyuser,
    token,
  });
};

export const getprofile = async (req, res) => {
  const finduser = await models.findById(req.user.id).select("-password");
  return res.json({user:finduser,});
};
