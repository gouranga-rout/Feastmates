import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";
import Friend from "../models/Friend.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();
const uploadDir = path.resolve("uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${randomUUID()}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      return cb(new Error("Only JPG, PNG or WEBP photos are allowed"));
    }
    cb(null, true);
  }
});

router.get("/", async (_req, res, next) => {
  try {
    const friends = await Friend.find().sort({ createdAt: -1 }).lean();
    const total = friends.length;
    const paid = friends.filter(f => f.status === "success").length;
    const pending = total - paid;
    res.json({
      friends,
      summary: {
        totalFriends: total,
        paid,
        pending,
        collected: paid * 300,
        remaining: pending * 300,
        contribution: 300,
        progress: total ? Math.round((paid / total) * 100) : 0
      }
    });
  } catch (error) { next(error); }
});

router.post("/", requireAdmin, upload.single("photo"), async (req, res, next) => {
  try {
    const name = (req.body.name || "").trim();
    if (!name) return res.status(400).json({ message: "Friend name is required" });
    const status = req.body.status === "success" ? "success" : "pending";
    const paymentDate = status === "success" && req.body.paymentDate
      ? new Date(req.body.paymentDate) : null;
    const friend = await Friend.create({
      name,
      photo: req.file ? `/uploads/${req.file.filename}` : "",
      status,
      paymentDate
    });
    res.status(201).json(friend);
  } catch (error) { next(error); }
});

router.patch("/:id/paid", requireAdmin, async (req, res, next) => {
  try {
    const { paymentDate } = req.body || {};
    if (!paymentDate || Number.isNaN(new Date(paymentDate).getTime())) {
      return res.status(400).json({ message: "A valid payment date is required" });
    }
    const friend = await Friend.findByIdAndUpdate(
      req.params.id,
      { status: "success", paymentDate: new Date(paymentDate) },
      { new: true, runValidators: true }
    );
    if (!friend) return res.status(404).json({ message: "Friend not found" });
    res.json(friend);
  } catch (error) { next(error); }
});

router.patch("/:id/pending", requireAdmin, async (req, res, next) => {
  try {
    const friend = await Friend.findByIdAndUpdate(
      req.params.id,
      { status: "pending", paymentDate: null },
      { new: true, runValidators: true }
    );
    if (!friend) return res.status(404).json({ message: "Friend not found" });
    res.json(friend);
  } catch (error) { next(error); }
});




router.patch("/:id", requireAdmin, upload.single("photo"), async (req, res, next) => {
  try {
    const friend = await Friend.findById(req.params.id);
    if (!friend) return res.status(404).json({ message: "Friend not found" });

    if (req.body.name !== undefined) {
      const name = req.body.name.trim();
      if (!name) return res.status(400).json({ message: "Friend name is required" });
      friend.name = name;
    }

    const oldPhoto = friend.photo;

    if (req.file) {
      friend.photo = `/uploads/${req.file.filename}`;
    } else if (req.body.removePhoto === "true") {
      friend.photo = "";
    }

    await friend.save();

    if (oldPhoto && oldPhoto !== friend.photo) {
      const oldPath = path.resolve("uploads", path.basename(oldPhoto));
      fs.promises.unlink(oldPath).catch(() => {});
    }

    res.json(friend);
  } catch (error) {
    next(error);
  }
});




router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    const friend = await Friend.findByIdAndDelete(req.params.id);
    if (!friend) return res.status(404).json({ message: "Friend not found" });
    if (friend.photo) {
      const filePath = path.resolve("uploads", path.basename(friend.photo));
      fs.promises.unlink(filePath).catch(() => {});
    }
    res.json({ message: "Friend deleted" });
  } catch (error) { next(error); }
});

export default router;
