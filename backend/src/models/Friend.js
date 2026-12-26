import mongoose from "mongoose";

const friendSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 70 },
  photo: { type: String, default: "" },
  contribution: { type: Number, default: 300, immutable: true },
  status: { type: String, enum: ["pending", "success"], default: "pending" },
  paymentDate: { type: Date, default: null }
}, { timestamps: true });

export default mongoose.model("Friend", friendSchema);
