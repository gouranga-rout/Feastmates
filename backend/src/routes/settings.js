
import { Router } from "express";
import FeastSettings from "../models/FeastSettings.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

async function getOrCreateSettings() {
  let settings = await FeastSettings.findOne({ key: "main" });

  if (!settings) {
    settings = await FeastSettings.create({ key: "main" });
  }

  return settings;
}

// Public: Get feast date and announcement
router.get("/", async (_req, res, next) => {
  try {
    const settings = await getOrCreateSettings();
    res.json(settings);
  } catch (error) {
    next(error);
  }
});

// Admin only: Update feast date and announcement
router.put("/", requireAdmin, async (req, res, next) => {
  try {
    const { feastDate, announcement } = req.body;

    if (
      typeof feastDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(feastDate)
    ) {
      return res.status(400).json({
        message: "Please provide a valid feast date."
      });
    }

    const parsedDate = new Date(`${feastDate}T00:00:00.000Z`);

    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== feastDate
    ) {
      return res.status(400).json({
        message: "Invalid calendar date."
      });
    }

    if (
      !announcement ||
      typeof announcement.isActive !== "boolean" ||
      typeof announcement.title !== "string" ||
      typeof announcement.message !== "string" ||
      !announcement.title.trim() ||
      !announcement.message.trim()
    ) {
      return res.status(400).json({
        message: "Please provide a valid announcement."
      });
    }

    const settings = await getOrCreateSettings();

    settings.feastDate = feastDate;
    settings.announcement.isActive = announcement.isActive;
    settings.announcement.title = announcement.title.trim();
    settings.announcement.message = announcement.message.trim();

    await settings.save();

    res.json({
      message: "Feast settings updated successfully.",
      settings
    });
  } catch (error) {
    next(error);
  }
});

export default router;
