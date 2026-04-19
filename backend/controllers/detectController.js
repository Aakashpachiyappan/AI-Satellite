import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";
import Analysis from "../models/Analysis.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const detectImage = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No image file provided." });
  }

  const uploadedPath = req.file.path; // e.g. uploads/abc123.jpg
  const pythonScript = path.join(__dirname, "../../ai-service/detect.py");
  const pythonBin = process.env.PYTHON_PATH || "python";

  // Absolute path so Python can read it regardless of cwd
  const absoluteUpload = path.resolve(uploadedPath);

  let stdout = "";
  let stderr = "";

  const py = spawn(pythonBin, [pythonScript, absoluteUpload]);

  py.stdout.on("data", (data) => (stdout += data.toString()));
  py.stderr.on("data", (data) => (stderr += data.toString()));

  py.on("close", async (code) => {
    if (code !== 0) {
      console.error("Python error:", stderr);
      return res.status(500).json({
        error: "AI analysis failed.",
        details: stderr.slice(0, 400),
      });
    }

    let result;
    try {
      result = JSON.parse(stdout.trim());
    } catch {
      return res.status(500).json({ error: "Failed to parse AI response.", raw: stdout });
    }

    try {
      const doc = await Analysis.create({
        imagePath: uploadedPath.replace(/\\/g, "/"),
        originalFilename: req.file.originalname,
        disasterType: result.disaster_type,
        confidence: result.confidence,
        severity: result.severity,
        description: result.description,
        affectedAreaPercent: result.affected_area_percent ?? 0,
        processedImagePath: result.processed_image_path
          ? result.processed_image_path.replace(/\\/g, "/")
          : null,
      });

      return res.json({
        id: doc._id,
        disasterType: doc.disasterType,
        confidence: doc.confidence,
        severity: doc.severity,
        description: doc.description,
        affectedAreaPercent: doc.affectedAreaPercent,
        imagePath: doc.imagePath,
        processedImagePath: doc.processedImagePath,
        createdAt: doc.createdAt,
      });
    } catch (dbErr) {
      console.error("DB error:", dbErr.message);
      return res.status(500).json({ error: "Failed to save analysis to database." });
    }
  });
};