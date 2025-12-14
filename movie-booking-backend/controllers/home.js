import model from "../models/userdeatils.js";

export const home = async (req, res) => {
  try {
    const userid = req.user.id;

    // Check if user already submitted
    const existing = await model.findOne({ userid }).populate("userid");

    if (!existing) {
      const { phonenumber, address, admission } = req.body;

      const newuser_details = await model.create({
        userid,
        phonenumber,
        address,
        admission,  // FIXED spelling (was admisssion)
        certificate: req.file.filename,
        role: "pending",
      });

      console.log("Home submitted");

      return res.json({
        newuser_details,
        message: "Thank you! Your details have been submitted.",
      });
    }

    return res
      .status(400)
      .json({ message: "Already applied. Please wait for admin approval." });

  } catch (error) {
    console.log("Home Error:", error);
    res.status(500).json({ error: error.toString() });
  }
};
