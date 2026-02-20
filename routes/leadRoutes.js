const express = require("express");
const router = express.Router();
const TicketLead = require("../models/TicketLead");

router.post("/save", async (req, res) => {
  const { email, consent, eventId } = req.body;

  const lead = new TicketLead({
    email,
    consent,
    eventId
  });

  await lead.save();

  res.json({ message: "Lead saved successfully" });
});

module.exports = router;