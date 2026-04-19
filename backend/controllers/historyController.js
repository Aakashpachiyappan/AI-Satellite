import Analysis from "../models/Analysis.js";

export const getHistory = async (_req, res) => {
  try {
    const records = await Analysis.find()
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    return res.json(records);
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch history.", details: err.message });
  }
};

export const deleteAnalysis = async (req, res) => {
  try {
    const { id } = req.params;
    await Analysis.findByIdAndDelete(id);
    return res.json({ message: "Deleted successfully." });
  } catch (err) {
    return res.status(500).json({ error: "Failed to delete record.", details: err.message });
  }
};
