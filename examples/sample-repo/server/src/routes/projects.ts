import { Router } from "express";

const router = Router();

router.get("/api/projects", async (_req, res) => {
  res.json([]);
});

router.post("/api/projects", async (_req, res) => {
  res.status(201).json({ id: "1" });
});

export default router;
