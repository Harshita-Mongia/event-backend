const express = require("express");
const router = express.Router();
const Event = require("../models/event");
const scrapeEvents = require("../services/scraper");

router.get("/", async (req, res) => {
  const events = await Event.find();
  res.json(events);
});

router.get("/scrape", async (req, res) => {

  const scrapedEvents = await scrapeEvents();

  for (let scraped of scrapedEvents) {

    const existing = await Event.findOne({ originalUrl: scraped.originalUrl });

    if (!existing) {

      await Event.create({
        ...scraped,
        status: "new",
        lastScrapedAt: new Date()
      });

    } else {

      if (
        existing.title !== scraped.title ||
        existing.dateTime !== scraped.dateTime ||
        existing.venue !== scraped.venue
      ) {
        existing.status = "updated";
        existing.title = scraped.title;
        existing.dateTime = scraped.dateTime;
        existing.venue = scraped.venue;
      }

      existing.lastScrapedAt = new Date();
      await existing.save();
    }
  }

  const allUrls = scrapedEvents.map(e => e.originalUrl);

  await Event.updateMany(
    { originalUrl: { $nin: allUrls } },
    { status: "inactive" }
  );

  res.send("Scraping completed with status detection");
});

router.post("/import/:id", async (req, res) => {

  const { userEmail, notes } = req.body;

  const event = await Event.findById(req.params.id);

  event.status = "imported";
  event.importedAt = new Date();
  event.importedBy = userEmail;
  event.importNotes = notes;

  await event.save();

  res.json({ message: "Event imported successfully" });
});

module.exports = router;