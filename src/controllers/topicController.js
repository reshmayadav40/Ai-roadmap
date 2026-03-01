import Topic from "../models/Topic.js";

// @desc    Get all topics
// @route   GET /api/topics
// @access  Public
export const getTopics = async (req, res) => {
  try {
    const topics = await Topic.find().sort({ createdAt: -1 });
    res.status(200).json(topics);
  } catch (err) {
    console.error("Error fetching topics:", err);
    const message = err.message || "";
    if (message.includes("buffering timed out") || message.includes("not connected") || message.includes("ECONNREFUSED")) {
      res.status(503).json({
        message: "Database connection failed. Please ensure MongoDB is running.",
      });
      return;
    }
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Add a new topic
// @route   POST /api/topics
// @access  Public
export const addTopic = async (req, res) => {
  try {
    const { name, level } = req.body;

    if (!name || typeof name !== "string") {
      res.status(400).json({ message: "Topic name is required" });
      return;
    }

    const topicExists = await Topic.findOne({ name: name.trim() });
    if (topicExists) {
      res.status(409).json({ message: "Topic already exists" });
      return;
    }

    const newTopic = await Topic.create({
      name: name.trim(),
      level: level?.trim() || "Beginner",
    });

    res.status(201).json(newTopic);
  } catch (err) {
    console.error("Error adding topic:", err);
    const message = err.message || "";
    if (message.includes("buffering timed out") || message.includes("not connected") || message.includes("ECONNREFUSED")) {
      res.status(503).json({
        message: "Database connection failed. Please ensure MongoDB is running.",
      });
      return;
    }
    res.status(500).json({ message: "Server Error" });
  }
};



