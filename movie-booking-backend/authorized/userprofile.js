import userdb from "../models/userdeatils.js";

export const userprofile = async (req, res) => {
  const id = req.user.id;

  try {
    const findinguser = await userdb
      .findOne({ userid: id })
      .populate("userid");

    if (!findinguser) {
      return res.status(400).json({ message: "Error" });
    }

    return res.json(findinguser);

  } catch (e) {
    console.log("Error in userprofile", e);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
