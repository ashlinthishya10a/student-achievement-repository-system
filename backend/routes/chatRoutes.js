const express = require("express");
const router = express.Router();

const StudentAchievement = require("../model/studentAchievement");
const { authMiddleware } = require("../auth");

const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY
);

router.post(
  "/chat",
  authMiddleware("student"),
  async (req, res) => {
    try {
      const { message } = req.body;

      const studentId = req.user.id;
      const lowerMsg = message.toLowerCase();

      // ==========================
      // MY ACHIEVEMENTS COUNT
      // ==========================

      if (
        lowerMsg.includes("how many achievements do i have") ||
        lowerMsg.includes("my achievements")
      ) {
        const count =
          await StudentAchievement.countDocuments({
            studentId,
          });

        return res.json({
          success: true,
          reply: `You currently have ${count} achievements in your profile.`,
        });
      }

      // ==========================
      // MY INTERNSHIPS COUNT
      // ==========================

      if (
        lowerMsg.includes("how many internships do i have") ||
        lowerMsg.includes("my internships")||
        lowerMsg.includes("count") ||
    lowerMsg.includes("how many") ||
    lowerMsg.includes("done") ||
    lowerMsg.includes("have")
      ) {
        const count =
          await StudentAchievement.countDocuments({
            studentId,
            category: "Internships",
          });

        return res.json({
          success: true,
          reply: `You have ${count} internship records.`,
        });
      }

      // ==========================
      // MY PLACEMENTS COUNT
      // ==========================

      if (
        lowerMsg.includes("how many placements do i have") ||
        lowerMsg.includes("my placements")
      ) {
        const count =
          await StudentAchievement.countDocuments({
            studentId,
            category: "Placement",
          });

        return res.json({
          success: true,
          reply: `You have ${count} placement records.`,
        });
      }

      // ==========================
      // SUMMARY
      // ==========================

      if (
        lowerMsg.includes("summarize my achievements")
      ) {
        const achievements =
          await StudentAchievement.find({
            studentId,
          });

        const summary = {};

        achievements.forEach((a) => {
          summary[a.category] =
            (summary[a.category] || 0) + 1;
        });

        let reply =
          "Your achievement summary:\n\n";

        Object.entries(summary).forEach(
          ([category, count]) => {
            reply += `${category}: ${count}\n`;
          }
        );

        return res.json({
          success: true,
          reply,
        });
      }

      // ==========================
      // LIST MY INTERNSHIPS
      // ==========================

      if (
        lowerMsg.includes("what internships have i uploaded") ||
        lowerMsg.includes("list my internships")
      ) {
        const internships =
          await StudentAchievement.find({
            studentId,
            category: "Internships",
          });

        if (internships.length === 0) {
          return res.json({
            success: true,
            reply:
              "You have not uploaded any internships yet.",
          });
        }

        let reply =
          "Your internships:\n\n";

        internships.forEach((item, index) => {
          reply += `${index + 1}. ${item.title}\n`;
        });

        return res.json({
          success: true,
          reply,
        });
      }

      // ==========================
      // RESUME ANALYSIS
      // ==========================

      if (
        lowerMsg.includes("improve my resume") ||
        lowerMsg.includes("resume suggestions") ||
        lowerMsg.includes("resume improvement")
      ) {
        const achievements =
          await StudentAchievement.find({
            studentId,
          });

        if (achievements.length === 0) {
          return res.json({
            success: true,
            reply:
              "You do not have any achievements yet. Add internships, certifications, projects and extracurricular activities to strengthen your resume.",
          });
        }

        const achievementText =
          achievements
            .map(
              (a) =>
                `Category: ${a.category}
Title: ${a.title}
Description: ${a.shortDescription}`
            )
            .join("\n\n");

        const model =
          genAI.getGenerativeModel({
            model: "gemini-2.5-flash",
          });

        const prompt = `
You are a professional career advisor.

Analyze the student's achievements.

Give:

1. Resume improvements
2. Missing areas
3. Skills to learn
4. Internship suggestions
5. Career advice

Student achievements:

${achievementText}

Keep the answer concise and student friendly.
`;

        const result =
          await model.generateContent(prompt);

        const reply =
          result.response.text();

        return res.json({
          success: true,
          reply,
        });
      }

      // ==========================
      // NORMAL GEMINI CHAT
      // ==========================

      const model =
        genAI.getGenerativeModel({
          model: "gemini-2.5-flash",
        });

      const prompt = `
You are an AI assistant for a Student Achievement Repository.

You help students with:

- internships
- placements
- higher education
- competitive exams
- courses
- career guidance
- resume building

Question:

${message}

Keep answers concise and student friendly.
`;

      const result =
        await model.generateContent(prompt);

      const reply =
        result.response.text();

      res.json({
        success: true,
        reply,
      });
    } catch (error) {
      console.error(
        "FULL GEMINI ERROR:",
        error
      );

      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }
);

module.exports = router;