
import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";

import Reservation from "../models/Reservation.js";
import Contact from "../models/Contact.js";
import { requireAdmin } from "../middleware/auth.js";

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

router.post("/login", loginLimiter, async (req, res) => {
  try {
    const { username, password } = req.body || {};

    const configuredUsername = process.env.ADMIN_USERNAME;
    const configuredPassword = process.env.ADMIN_PASSWORD;
    const secret = process.env.JWT_SECRET;

    if (!configuredUsername || !configuredPassword || !secret) {
      return res.status(500).json({
        success: false,
        message: "Admin authentication is not configured.",
      });
    }

    if (
      typeof username !== "string" ||
      typeof password !== "string" ||
      username !== configuredUsername
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    // Supports a bcrypt-hashed password when the environment value
    // begins with "$2". Otherwise compares against the configured value.
    const passwordMatches = configuredPassword.startsWith("$2")
      ? await bcrypt.compare(password, configuredPassword)
      : password === configuredPassword;

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    const token = jwt.sign(
      { role: "admin", username: configuredUsername },
      secret,
      { expiresIn: "8h" }
    );

    return res.json({
      success: true,
      token,
      admin: { username: configuredUsername },
      expiresIn: 28800,
    });
  } catch (error) {
    console.error("Admin login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to log in right now.",
    });
  }
});

router.get("/me", requireAdmin, (req, res) => {
  res.json({
    success: true,
    admin: { username: req.admin.username },
  });
});

router.get("/dashboard", requireAdmin, async (_req, res) => {
  try {
    const [totalReservations, pendingReservations, totalContacts, newContacts] =
      await Promise.all([
        Reservation.countDocuments(),
        Reservation.countDocuments({ status: "Pending" }),
        Contact.countDocuments(),
        Contact.countDocuments({ status: "New" }),
      ]);

    res.json({
      success: true,
      stats: {
        totalReservations,
        pendingReservations,
        totalContacts,
        newContacts,
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to load dashboard statistics.",
    });
  }
});

router.get("/reservations", requireAdmin, async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
    );

    const filter = {};

    if (
      req.query.status &&
      ["Pending", "Confirmed", "Cancelled", "Completed"].includes(
        req.query.status
      )
    ) {
      filter.status = req.query.status;
    }

    const [reservations, total] = await Promise.all([
      Reservation.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Reservation.countDocuments(filter),
    ]);

    res.json({
      success: true,
      reservations,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Reservations list error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to load reservations.",
    });
  }
});

router.patch("/reservations/:id/status", requireAdmin, async (req, res) => {
  try {
    const { status } = req.body || {};
    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Cancelled",
      "Completed",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reservation status.",
      });
    }

    const reservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found.",
      });
    }

    res.json({
      success: true,
      message: "Reservation status updated.",
      reservation,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid reservation ID.",
      });
    }

    console.error("Reservation update error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update reservation.",
    });
  }
});

router.get("/contacts", requireAdmin, async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
    );

    const filter = {};

    if (req.query.status && ["New", "Read", "Replied"].includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const [contacts, total] = await Promise.all([
      Contact.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Contact.countDocuments(filter),
    ]);

    res.json({
      success: true,
      contacts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Contacts list error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to load contact messages.",
    });
  }
});

router.patch("/contacts/:id/status", requireAdmin, async (req, res) => {
  try {
    const { status } = req.body || {};

    if (!["New", "Read", "Replied"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message status.",
      });
    }

    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found.",
      });
    }

    res.json({
      success: true,
      message: "Contact status updated.",
      contact,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid contact message ID.",
      });
    }

    console.error("Contact update error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update contact message.",
    });
  }
});

export default router;