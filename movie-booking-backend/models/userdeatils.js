import mongoose from "mongoose";

const userDetailsSchema = new mongoose.Schema({
  userid: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  phonenumber: {
    type: Number,
    required: true,
  },
  address: {
    type: String,
    required: true,
  },
  admission: {       
    type: Number,
    required: true,
  },
  certificate: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ["pending", "accepted", "rejected"],
    default: "pending",
  },
});

const UserDetails = mongoose.model("Users_personal", userDetailsSchema);

export default UserDetails;
