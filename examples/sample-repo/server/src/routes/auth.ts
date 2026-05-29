import { Router } from "express";

const router = Router();

router.post("/api/auth/signin", async (req, res) => {
  res.json({ token: "jwt-token" });
});

router.post("/api/auth/signup", async (req, res) => {
  res.json({ token: "jwt-token" });
});

export default router;
