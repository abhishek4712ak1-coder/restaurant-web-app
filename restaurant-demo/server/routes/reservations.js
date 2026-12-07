
import express from "express";
import Reservation from "../models/Reservation.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { name, email, phone, date, time, guests, occasion, requests } =
      req.body;

    if (!name || !email || !phone || !date || !time || guests == null) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required reservation fields.",
      });
    }

    const guestCount = Number(guests);

    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 30) {
      return res.status(400).json({
        success: false,
        message: "Guest count must be between 1 and 30.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    const reservation = await Reservation.create({
      name,
      email,
      phone,
      date,
      time,
      guests: guestCount,
      occasion,
      requests,
    });

    return res.status(201).json({
      success: true,
      message: "Your reservation request has been received.",
      reservation,
    });
  } catch (error) {
    console.error("Reservation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit your reservation. Please try again.",
    });
  }
});

export default router;
