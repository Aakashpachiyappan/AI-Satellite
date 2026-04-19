import mongoose from "mongoose";

const analysisSchema = new mongoose.Schema(
  {
    imagePath: {
      type: String,
      required: true,
    },
    originalFilename: {
      type: String,
      default: "satellite_image.jpg",
    },
    disasterType: {
      type: String,
      enum: ["Flood", "Fire", "Deforestation", "None Detected"],
      required: true,
    },
    confidence: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    severity: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    affectedAreaPercent: {
      type: Number,
      default: 0,
    },
    processedImagePath: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Analysis", analysisSchema);
