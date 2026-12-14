import "dotenv/config";
import express from "express";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import { ZodError } from "zod";
import { router, Problem } from "./routes";
const app = express();
app.disable("x-powered-by");
app.use(
  cors({ origin: process.env.WEB_ORIGIN || "http://localhost:3000" }),
  express.json({ limit: "32kb" }),
);
app.use(
  "/api/auth",
  rateLimit({
    limit: 25,
    windowMs: 600000,
    message: { error: "Try again later" },
  }),
);
app.use("/api", router);
const errors: express.ErrorRequestHandler = (e, req, res, next) => {
  const status =
    e instanceof Problem
      ? e.status
      : e instanceof ZodError || e.type === "entity.parse.failed"
        ? 400
        : e.code === "P2002" || e.code === "P2034"
          ? 409
          : 500;
  if (status === 500) console.error(e.code || e.name);
  res
    .status(status)
    .json({
      error:
        e instanceof Problem
          ? e.message
          : status === 400
            ? "Check your input"
            : status === 409
              ? "Record conflict. Refresh and retry."
              : "Service unavailable",
    });
};
app.use(errors);
app.listen(Number(process.env.PORT || 5000));
