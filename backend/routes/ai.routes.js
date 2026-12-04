import express from "express";
import { askStoreAssistant } from "../controllers/ai.controllers.js";
import requireAuth from "../../middleware/requireAuth.js";

const router = express.Router();

router.post("/ask", requireAuth, askStoreAssistant);

export default router;