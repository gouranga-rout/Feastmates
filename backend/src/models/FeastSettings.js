
import mongoose from "mongoose";

const feastSettingsSchema = new mongoose.Schema({
  key: {
    type: String,
    default: "main",
    unique: true
  },
  feastDate: {
    type: String,
    default: "2026-12-30",
    required: true
  },
  announcement: {
    isActive: {
      type: Boolean,
      default: true
    },
    title: {
      type: String,
      default: "A Little Change of Plans!"
    },
    message: {
      type: String,
      default: "Since most of our friends are unavailable today, we've decided to reschedule our feast so that everyone can be part of this special reunion. Stay connected with Feastmates for the latest updates. We can't wait to celebrate together!"
    }
  }
}, {
  timestamps: true
});

export default mongoose.model("FeastSettings", feastSettingsSchema);
