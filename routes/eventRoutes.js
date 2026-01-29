const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const express = require("express");
const Event = require("../models/Event");
const upload = require("../middleware/upload");

const router = express.Router();

/* =========================
   ADD EVENT
========================= */
router.post("/", protect, adminOnly,upload.single("image"), async (req, res) => {
  try {
    const event = new Event({
      title: req.body.title,
      description: req.body.description,
      date: req.body.date,
      location: req.body.location,
      image: req.file ? req.file.filename : null
    });

    await event.save();
    res.json({ message: "Event added successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to add event" });
  }
});

/* =========================
   VIEW UPCOMING EVENTS
========================= */
router.get("/upcoming", async (req, res) => {
  try {
    const events = await Event.find({ date: { $gte: new Date() } })
      .sort({ date: 1 });

    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch events" });
  }
});

/* =========================
   GET SINGLE EVENT  ✅
   (IMPORTANT: must be AFTER /upcoming)
========================= */
router.get("/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    res.json(event);
  } catch (error) {
    res.status(404).json({ message: "Event not found" });
  }
});

/* =========================
   UPDATE EVENT
========================= */
// UPDATE EVENT (ADMIN)
router.put("/:id", protect, adminOnly, upload.single("image"), async (req, res) => {
  try {
    const updatedData = req.body;
    if (req.file) updatedData.image = req.file.filename;

    await Event.findByIdAndUpdate(req.params.id, updatedData);
    res.json({ message: "Event updated successfully" });
  } catch (error) {
    res.status(500).json({ message: "Update failed" });
  }
});

    

/* =========================
   DELETE EVENT
========================= */
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: "Event deleted" });
  } catch (error) {
    res.status(500).json({ message: "Delete failed" });
  }
});

/* =========================
   DELETE EVENT IMAGE
========================= */
router.delete("/:id/image", async (req, res) => {
  try {
    await Event.findByIdAndUpdate(req.params.id, { image: null });
    res.json({ message: "Image deleted" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete image" });
  }
});

module.exports = router;