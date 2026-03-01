import Roadmap from "../models/Roadmap.js";
import Topic from "../models/Topic.js";
import { generateRoadmapAI } from "../services/aiService.js";
import logger from "../utils/logger.js";

// helper to safely escape regex
const escapeRegex = (text) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const generateRoadmap = async (req, res, next) => {
  try {
    let { topic, level } = req.body;

    if (!topic || typeof topic !== "string") {
      return res.status(400).json({ message: "Topic is required" });
    }

    topic = topic.trim();
    level = level?.trim() || "Beginner";

    // 1. Check existing roadmap (Case-insensitive check)
    // Using $regex with anchors for exact match
    const existingRoadmap = await Roadmap.findOne({
      topic: { $regex: new RegExp(`^${escapeRegex(topic)}$`, "i") },
      level,
    });

    if (existingRoadmap) {
      logger.info(`Serving cached roadmap for ${topic} [${level}]`);
      return res.status(200).json(existingRoadmap);
    }

    // 2. Generate roadmap from AI
    const mainTopics = await generateRoadmapAI(topic, level);

    // 3. Save roadmap
    const newRoadmap = await Roadmap.create({
      topic,
      level,
      mainTopics,
    });

    // 4. Save topic if not present
    await Topic.findOneAndUpdate(
      { name: { $regex: new RegExp(`^${escapeRegex(topic)}$`, "i") } },
      { name: topic, level },
      { upsert: true, new: true }
    );

    res.status(201).json(newRoadmap);
  } catch (err) {
    next(err); // Pass to centralized error middleware
  }
};

// @desc Get roadmap by ID
export const getRoadmapById = async (req, res) => {
  try {
    const roadmap = await Roadmap.findById(req.params.id);

    if (!roadmap) {
      res.status(404).json({ message: "Roadmap not found" });
      return;
    }

    res.status(200).json(roadmap);
  } catch (err) {
    console.error("Error fetching roadmap:", err);
    const message = err.message || "";
    if (message.includes("buffering timed out") || message.includes("not connected")) {
      res.status(503).json({ message: "Database connection failed." });
      return;
    }
    res.status(500).json({ message: "Server Error" });
  }
};