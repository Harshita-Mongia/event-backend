const axios = require("axios");
const cheerio = require("cheerio");
const Event = require("../models/event");

const scrapeEvents = async () => {
  try {
    const url = "https://www.eventbrite.com.au/d/australia--sydney/events/";
    const { data } = await axios.get(url);

    const $ = cheerio.load(data);

    const scrapedEvents = [];

    $("div.search-event-card-wrapper").each((i, el) => {
      const title = $(el).find("h3").text().trim();
      const dateTime = $(el).find("p").first().text().trim();
      const originalUrl = $(el).find("a").attr("href");
      const image = $(el).find("img").attr("src");

      if (title && originalUrl) {
        scrapedEvents.push({
          title,
          dateTime,
          venue: "Sydney",
          city: "Sydney",
          description: title,
          image,
          category: "General",
          source: "Eventbrite",
          originalUrl,
          lastScrapedAt: new Date()
        });
      }
    });

    for (let eventData of scrapedEvents) {
      const existing = await Event.findOne({ originalUrl: eventData.originalUrl });

      if (!existing) {
        await Event.create(eventData);
      } else {
        existing.status = "updated";
        existing.lastScrapedAt = new Date();
        await existing.save();
      }
    }

    // mark inactive
    const urls = scrapedEvents.map(e => e.originalUrl);
    await Event.updateMany(
      { originalUrl: { $nin: urls } },
      { status: "inactive" }
    );

    console.log("Scraping completed");
  } catch (err) {
    console.log(err.message);
  }
};

module.exports = scrapeEvents;