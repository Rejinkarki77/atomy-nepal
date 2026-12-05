/*
  STORE SETTINGS: edit these values, save, and re-upload the site.
  Anything left as "" (or an empty list) is simply hidden on the website.
*/
window.STORE = {
  name: "Atomy Essence Nepal",
  city: "Kathmandu, Nepal",

  // WhatsApp number that receives orders (Atomy Nepal number): country code + number, digits only.
  // 977 (Nepal) followed by the 10-digit mobile number.
  whatsapp: "9779849956745",

  // Personal number for phone calls (shows a "Call" button). Example: "9779812345678".
  phone: "",

  // Owner's WhatsApp for membership questions and free facial bookings.
  // Leave "" to use the orders number above.
  ownerWhatsapp: "",

  // Shown in the footer when filled in.
  email: "atomyessencenepal@gmail.com",
  instagram: "", // full link, e.g. "https://instagram.com/yourpage"
  facebook: "",
  tiktokPage: "", // e.g. "https://www.tiktok.com/@yourpage"

  // Google Map in the footer. In Google Maps: Share → Embed a map → copy the link inside src="...".
  mapEmbed: "",
  // Normal Google Maps link for the "Open in Google Maps" button.
  mapLink: "",

  // Free facial video: a YouTube link, or a video file in the site such as "videos/facial.mp4".
  facialVideo: "",

  // TikTok videos: tapping a thumbnail opens that exact video on TikTok.
  // thumb is optional (a picture in images/tiktok/); without it the site shows a soft placeholder.
  tiktokVideos: [
    // { url: "https://www.tiktok.com/@yourpage/video/1234567890", thumb: "images/tiktok/1.jpg", title: "Absolute Set routine" },
  ],

  // Extra certificates from the client, shown under "Awards and certificates" on the About page.
  // Example: { title: "Dermatest (Germany)", text: "The Fame line was tested...", logo: "images/certificates/dermatest.png" }
  certificates: [],

  // n8n automations (Atomy Essence workflows). Leave "" to switch a feature off.
  mrpFeed: "https://nexaflownp.app.n8n.cloud/webhook/atomy-essence-mrp",
  reviewsFeed: "https://nexaflownp.app.n8n.cloud/webhook/atomy-essence-reviews",
  reviewSubmit: "https://nexaflownp.app.n8n.cloud/webhook/atomy-essence-review",
  skinAi: "https://nexaflownp.app.n8n.cloud/webhook/atomy-essence-skin",
  newsletterSubmit: "https://nexaflownp.app.n8n.cloud/webhook/atomy-essence-newsletter",

  // Newsletter sign-ups are saved by n8n (newsletterSubmit above, data table "Atomy Newsletter").
  // Optional alternative: a Google Form (used only if newsletterSubmit is empty). Without either,
  // sign-ups are sent to you on WhatsApp.
  newsletter: {
    formAction: "", // e.g. "https://docs.google.com/forms/d/e/XXXXXXXX/formResponse"
    emailField: ""  // e.g. "entry.1234567890"
  }
};
