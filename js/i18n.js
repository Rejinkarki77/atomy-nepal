/*
  LANGUAGES: English (written in the pages) and Nepali (below).
  To fix a Nepali word, find its key here and edit the text. Keep the {placeholders}.
*/
(function () {
  "use strict";

  // Text that only exists in JavaScript (cards, cart, reviews, AI...). English first.
  const EN = {
    "cat.skin-care": "Skin Care",
    "cat.sun-base": "Sun & Base",
    "cat.health": "Health",
    "cat.hair-body": "Hair & Body",
    "catline.skin-care": "Complete routines and everyday essentials.",
    "catline.sun-base": "Sun protection, cushions and bases.",
    "catline.health": "Daily supplements for everyday wellbeing.",
    "catline.hair-body": "Nourishing care for hair and body.",
    "common.shopAll": "Shop all products",
    "intro.skip": "Skip intro",
    "card.sub.set": "Full set or single items",
    "card.add": "Add to cart",
    "card.added": "Added ✓",
    "card.addLabel": "Add to cart: {name}",
    "card.save": "Save {amount}",
    "card.shade": "{name} shade",
    "opt.fullSet": "Full set",
    "opt.items": "{n} items",
    "opt.setLegend": "Full set or a single item",
    "opt.shade": "Shade",
    "opt.Type": "Type",
    "opt.Pack size": "Pack size",
    "opt.Option": "Option",
    "toast.added": "Added",
    "toast.view": "View cart",
    "chip.all": "All",
    "chip.best": "Best sellers",
    "shop.count1": "1 product",
    "shop.count": "{n} products",
    "shop.none": "Nothing matches these filters.",
    "shop.reset": "Show all products",
    "product.notFound.title": "We couldn't find that product",
    "product.notFound.line": "It may have moved. Everything we sell is in the shop.",
    "product.notFound.cta": "Go to the shop",
    "product.qtyDec": "Decrease quantity",
    "product.qtyInc": "Increase quantity",
    "product.qty": "Quantity",
    "product.assure": "Checkout sends your order to us on WhatsApp. We deliver across Nepal.",
    "product.inSet": "In the full set",
    "product.shades": "Shades",
    "product.options": "Options",
    "product.about": "About",
    "product.saving": "Bought together, the full set costs {amount} less than buying each item on its own.",
    "product.howTitle": "How ordering works",
    "product.how1t": "Add to cart",
    "product.how1d": "Pick your items, shades and sizes.",
    "product.how2t": "Send your order on WhatsApp",
    "product.how2d": "Your cart becomes a ready-to-send message.",
    "product.how3t": "We confirm and deliver",
    "product.how3d": "We confirm payment and delivery across Nepal in the chat.",
    "product.related": "You may also like",
    "rv.title": "Reviews",
    "rv.none": "No reviews yet. Be the first to share your experience.",
    "rv.loading": "Loading reviews…",
    "rv.offline": "Reviews could not load right now.",
    "rv.write": "Write a review",
    "rv.rating": "Your rating",
    "rv.name": "Your name",
    "rv.city": "City (optional)",
    "rv.text": "Your review",
    "rv.photos": "Add up to 2 photos (optional)",
    "rv.consent": "I agree that my review, name and photos can be shown on this website.",
    "rv.submit": "Send review",
    "rv.sending": "Sending…",
    "rv.thanks": "Thank you! Your review will appear after a quick check.",
    "rv.error": "Sorry, that did not go through. Please try again.",
    "rv.needStars": "Please choose 1 to 5 stars.",
    "rv.count1": "1 review",
    "rv.count": "{n} reviews",
    "rv.avg": "{avg} out of 5",
    "rv.stars": "{n} stars",
    "rv.photo": "Review photo",
    "cart.lede": "{count} · {total}. Review them below, then send your order on WhatsApp.",
    "cart.emptyLede": "Your cart is empty. Let's find something you'll love.",
    "cart.start": "Start shopping",
    "cart.order": "Order on WhatsApp",
    "cart.each": "{price} each",
    "cart.remove": "Remove",
    "cart.dec": "Decrease quantity of {name}",
    "cart.inc": "Increase quantity of {name}",
    "cart.qtyOf": "Quantity of {name}",
    "cart.item1": "1 item",
    "cart.count": "{n} items",
    "price.sep": "Bought separately",
    "price.ask": "Price on request",
    "card.ask": "Ask price",
    "card.askLabel": "Ask the price of {name} on WhatsApp",
    "product.ask": "Ask the price on WhatsApp",
    "map.title": "Map to Atomy Essence Nepal",
    "facial.play": "Play the facial video",
    "rv.more": "Show all reviews",
    "rv.tooMany": "Please choose up to 2 photos.",
    "rv.needAll": "Please add your name, a few words (at least 10 letters) and tick the box.",
    "rv.badPhoto": "That photo could not be used. Please try another.",
    "ai.badPhoto": "That photo could not be opened. Please try another.",
    "cart.setSave": "Set saving {amount}",
    "news.thanks": "Thank you. You're on the list.",
    "news.wa": "Thank you. Send the WhatsApp message to finish joining.",
    "news.error": "Sorry, that didn't go through. Please try again.",
    "facial.sent": "WhatsApp opened. Send the message and we'll confirm your time.",
    "facial.need": "Please add your name, phone number and a date.",
    "ai.working": "Looking at your photo… this takes about 15 seconds.",
    "ai.needPhoto": "Please choose a photo first.",
    "ai.needConsent": "Please tick the consent box first.",
    "ai.error": "Sorry, that didn't work right now. Please try again in a moment.",
    "ai.resultTitle": "Suggested for you",
    "ai.change": "Choose another photo",
    "contact.call": "Call {number}",
    "contact.whatsapp": "WhatsApp us",
    "contact.map": "See us on Google Maps",
    "tiktok.watch": "Watch on TikTok",
    "member.msg": "Hello! I'd like to know about becoming an Atomy member in Nepal.",
    "wa.chat": "Chat with us",
    "wa.chatLabel": "Chat with us on WhatsApp",
    "cart.label": "Cart, {count}",
    "money": "NPR {n}"
  };

  const NE = {
    "a11y.skip": "मुख्य भागमा जानुहोस्",
    "nav.home": "गृहपृष्ठ",
    "nav.shop": "किनमेल",
    "nav.all": "सबै उत्पादन",
    "nav.facial": "निःशुल्क फेसियल",
    "nav.about": "हाम्रो बारेमा",
    "nav.cart": "कार्ट",
    "nav.menu": "मेनु",
    "nav.member": "सदस्य बन्नुहोस्",
    "nav.call": "फोन गर्नुहोस्",
    "cat.skin-care": "स्किन केयर",
    "cat.sun-base": "सन र बेस",
    "cat.health": "स्वास्थ्य",
    "cat.hair-body": "कपाल र शरीर",
    "catline.skin-care": "पूरा दिनचर्या र दैनिक आवश्यक सामान।",
    "catline.sun-base": "घामबाट सुरक्षा, कुसन र बेस।",
    "catline.health": "दैनिक स्वास्थ्यका लागि सप्लिमेन्ट।",
    "catline.hair-body": "कपाल र शरीरको पोषणयुक्त हेरचाह।",
    "footer.line": "कोरियाली Atomy स्किन केयर र वेलनेस, काठमाडौंबाट नेपालभरका घरसम्म।",
    "footer.shop": "किनमेल",
    "footer.store": "Atomy Essence",
    "footer.contact": "सम्पर्क",
    "footer.map": "नक्सामा हामीलाई भेट्टाउनुहोस्",
    "footer.openMap": "Google Maps मा खोल्नुहोस्",
    "footer.copy": "© २०२६ Atomy Essence Nepal। सबै मूल्य नेपाली रुपैयाँमा MRP हुन्।",
    "footer.tm": "Atomy Essence Nepal एक स्वतन्त्र पसल हो। Atomy र यसका उत्पादनका नाम Atomy Co., Ltd. का ट्रेडमार्क हुन्।",
    "home.hero.alt": "शान्त, घाम परेको पानीमा सेतो ढुंगामा अवतरण गर्दै Atomy Aqua Cream को जार र बाकस",
    "home.hero.title": "शान्त, चम्किलो छालामा स्वागत छ",
    "home.hero.line": "Atomy स्किन केयर र वेलनेस MRP मै, काठमाडौंबाट नेपालभर डेलिभरी।",
    "home.hero.cta": "बेस्ट सेलर हेर्नुहोस्",
    "home.best.title": "बेस्ट सेलर",
    "home.best.line": "ग्राहकहरूले बारम्बार रोज्ने उत्पादनहरू।",
    "common.shopAll": "सबै उत्पादन हेर्नुहोस्",
    "common.close": "बन्द गर्नुहोस्",
    "home.cat.title": "श्रेणी अनुसार किनमेल",
    "home.cat.line": "पूरा स्किन केयर दिनचर्यादेखि दैनिक वेलनेससम्म।",
    "facial.title": "निःशुल्क फेसियल डेमो",
    "facial.line": "काठमाडौंमा हामीकहाँ आउनुहोस् र Atomy स्किन केयरसँग निःशुल्क फेसियल लिनुहोस्। तपाईंको छालालाई सुहाउने दिनचर्या हामी देखाउँछौं, कुनै शुल्क बिना।",
    "facial.name": "तपाईंको नाम",
    "facial.phone": "फोन नम्बर",
    "facial.date": "मनपर्ने मिति",
    "facial.time": "समय",
    "facial.morning": "बिहान",
    "facial.afternoon": "दिउँसो",
    "facial.evening": "बेलुका",
    "facial.note": "केही भन्नुछ? (ऐच्छिक)",
    "facial.submit": "मेरो निःशुल्क डेमो बुक गर्नुहोस्",
    "facial.sent": "WhatsApp खुल्यो। सन्देश पठाउनुहोस्, हामी समय पक्का गर्छौं।",
    "facial.need": "कृपया नाम, फोन नम्बर र मिति लेख्नुहोस्।",
    "ai.title": "AI सँग आफ्नो दिनचर्या खोज्नुहोस्",
    "ai.line": "सेल्फी खिच्नुहोस् वा अपलोड गर्नुहोस्, र करिब १५ सेकेन्डमा तपाईंको छालाका लागि उत्पादनको सुझाव पाउनुहोस्।",
    "ai.choose": "फोटो छान्नुहोस् वा खिच्नुहोस्",
    "ai.change": "अर्को फोटो छान्नुहोस्",
    "ai.consent": "म यो फोटो एक पटकको छाला जाँचका लागि Google को Gemini AI मा पठाउन सहमत छु। हामी यो फोटो राख्दैनौं। म १८ वर्ष वा सोभन्दा माथिको हुँ।",
    "ai.submit": "मेरो सुझाव हेर्नुहोस्",
    "ai.disclaimer": "यी सुझाव मात्र हुन्, चिकित्सा सल्लाह होइनन्। छालाको समस्या भए छाला रोग विशेषज्ञलाई देखाउनुहोस्।",
    "ai.working": "तपाईंको फोटो हेर्दैछौं… करिब १५ सेकेन्ड लाग्छ।",
    "ai.needPhoto": "पहिले फोटो छान्नुहोस्।",
    "ai.needConsent": "पहिले सहमतिको बाकसमा टिक लगाउनुहोस्।",
    "ai.error": "माफ गर्नुहोस्, अहिले सकिएन। केही बेरमा फेरि प्रयास गर्नुहोस्।",
    "ai.resultTitle": "तपाईंका लागि सुझाव",
    "tiktok.title": "TikTok मा हामीलाई हेर्नुहोस्",
    "tiktok.line": "भिडियोमा थिच्नुहोस्, TikTok मा त्यही भिडियो खुल्छ।",
    "tiktok.all": "सबै भिडियो हेर्नुहोस्",
    "tiktok.watch": "TikTok मा हेर्नुहोस्",
    "member.title": "Atomy सदस्य बन्नुहोस्",
    "member.p1": "Atomy कोरियाको एक विश्वव्यापी सदस्यता कम्पनी हो, जुन धेरै देशमा चल्छ।",
    "member.p2": "नेपालमा सदस्य बन्न हाम्रो सञ्चालकसँग सिधै कुरा गर्नुहोस्। सदस्यता कसरी काम गर्छ भनेर उहाँले बुझाउनुहुन्छ र तपाईंका प्रश्नको जवाफ दिनुहुन्छ।",
    "member.cta": "सञ्चालकसँग कुरा गर्नुहोस्",
    "member.call": "फोन गर्नुहोस्",
    "glance.title": "एक नजरमा Atomy",
    "glance.line": "हामीले बेच्ने हरेक उत्पादनको पछाडिको कोरियाली कम्पनी।",
    "glance.more": "Atomy र यसका पुरस्कारबारे",
    "glance.1.t": "कोरियाबाट, सन् २००९ देखि",
    "glance.1.d": "दक्षिण कोरियामा पार्क हान-गिलद्वारा स्थापित।",
    "glance.2.t": "उत्कृष्ट गुणस्तर, उचित मूल्य",
    "glance.2.d": "Atomy को मूल सिद्धान्त: राम्रो गुणस्तर, उचित मूल्यमा।",
    "glance.3.t": "कोरियाली स्वास्थ्य कार्यात्मक खाद्य",
    "glance.3.d": "स्वास्थ्य उत्पादनमा कोरियाको आधिकारिक HFF र GMP चिन्ह छ।",
    "glance.4.t": "पुरस्कार विजेता",
    "glance.4.d": "चाइना ब्युटी एक्स्पोको ग्रान्ड प्राइज सहित।",
    "story.title": "हाम्रो कथा",
    "story.p1": "Atomy Essence Nepal काठमाडौंको एउटा सानो पसल हो, जसको एउटै लक्ष्य छ: Atomy को कोरियाली स्किन केयर र वेलनेस नेपालभर सजिलै उपलब्ध गराउनु।",
    "story.p2": "हामी हरेक उत्पादन ध्यान दिएर छान्छौं, हरेक अर्डर हातैले प्याक गर्छौं, र सम्बन्धलाई व्यक्तिगत राख्छौं। कहाँबाट सुरु गर्ने थाहा छैन? हामीलाई सन्देश पठाउनुहोस्, तपाईंको छालालाई सुहाउने दिनचर्या बनाउन हामी मद्दत गर्छौं।",
    "story.b1": "कोरियाली फर्मुला, MRP मै",
    "story.b2": "काठमाडौंमा हातैले प्याक",
    "story.b3": "WhatsApp मा मैत्रीपूर्ण सहयोग",
    "story.more": "हाम्रो बारेमा थप पढ्नुहोस्",
    "news.title": "महिनामा एक पटक, शान्त सन्देश",
    "news.line": "नयाँ उत्पादन, फेरि आएका सामान र सजिला स्किन केयर टिप्स। कहिल्यै स्प्याम छैन।",
    "news.label": "इमेल ठेगाना",
    "news.placeholder": "तपाईंको इमेल",
    "news.submit": "सदस्यता लिनुहोस्",
    "news.thanks": "धन्यवाद। तपाईं सूचीमा थपिनुभयो।",
    "news.wa": "धन्यवाद। जोडिन WhatsApp सन्देश पठाउनुहोस्।",
    "news.error": "माफ गर्नुहोस्, पठाउन सकिएन। फेरि प्रयास गर्नुहोस्।",
    "shop.title": "आफ्नो दिनचर्या खोज्नुहोस्",
    "shop.line": "स्किन केयर, सन केयर र दैनिक वेलनेस, सबै MRP मै नेपाली रुपैयाँमा।",
    "shop.priceLabel": "मूल्य अनुसार छान्नुहोस्",
    "shop.anyPrice": "जुनसुकै मूल्य",
    "shop.under": "रु. ३,००० भन्दा कम",
    "shop.mid": "रु. ३,००० – १०,०००",
    "shop.over": "रु. १०,००० भन्दा बढी",
    "shop.sortLabel": "क्रम मिलाउनुहोस्",
    "shop.featured": "विशेष",
    "shop.low": "मूल्य: कमदेखि बढी",
    "shop.high": "मूल्य: बढीदेखि कम",
    "shop.count1": "१ उत्पादन",
    "shop.count": "{n} उत्पादन",
    "shop.none": "यी छनोटसँग मिल्ने केही छैन।",
    "shop.reset": "सबै उत्पादन देखाउनुहोस्",
    "chip.all": "सबै",
    "chip.best": "बेस्ट सेलर",
    "card.sub.set": "पूरा सेट वा एक-एक गरी",
    "card.add": "कार्टमा राख्नुहोस्",
    "card.added": "थपियो ✓",
    "card.addLabel": "कार्टमा राख्नुहोस्: {name}",
    "card.save": "{amount} बचत",
    "card.shade": "{name} को रङ",
    "opt.fullSet": "पूरा सेट",
    "opt.items": "{n} वटा सामान",
    "opt.setLegend": "पूरा सेट वा एउटा मात्र सामान",
    "opt.shade": "रङ",
    "opt.Type": "प्रकार",
    "opt.Pack size": "प्याकको आकार",
    "opt.Option": "विकल्प",
    "toast.added": "थपियो",
    "toast.view": "कार्ट हेर्नुहोस्",
    "product.notFound.title": "त्यो उत्पादन भेटिएन",
    "product.notFound.line": "यो सरेको हुन सक्छ। हामीले बेच्ने सबै सामान पसलमा छ।",
    "product.notFound.cta": "पसलमा जानुहोस्",
    "product.qtyDec": "संख्या घटाउनुहोस्",
    "product.qtyInc": "संख्या बढाउनुहोस्",
    "product.qty": "संख्या",
    "product.assure": "चेकआउट गर्दा तपाईंको अर्डर WhatsApp मा हामीकहाँ आउँछ। हामी नेपालभर डेलिभरी गर्छौं।",
    "product.inSet": "पूरा सेटमा के-के छ",
    "product.shades": "रङहरू",
    "product.options": "विकल्पहरू",
    "product.about": "बारेमा",
    "product.saving": "सँगै किन्दा, पूरा सेट एक-एक गरी किन्नुभन्दा {amount} सस्तो पर्छ।",
    "product.howTitle": "अर्डर कसरी गर्ने",
    "product.how1t": "कार्टमा राख्नुहोस्",
    "product.how1d": "आफ्नो सामान, रङ र आकार छान्नुहोस्।",
    "product.how2t": "WhatsApp मा अर्डर पठाउनुहोस्",
    "product.how2d": "तपाईंको कार्ट पठाउन तयार सन्देश बन्छ।",
    "product.how3t": "हामी पक्का गरी डेलिभरी गर्छौं",
    "product.how3d": "भुक्तानी र नेपालभर डेलिभरी हामी च्याटमै पक्का गर्छौं।",
    "product.related": "तपाईंलाई यी पनि मन पर्न सक्छन्",
    "rv.title": "समीक्षाहरू",
    "rv.none": "अहिलेसम्म कुनै समीक्षा छैन। आफ्नो अनुभव पहिलो पटक बाँड्नुहोस्।",
    "rv.loading": "समीक्षा लोड हुँदैछ…",
    "rv.offline": "अहिले समीक्षा लोड हुन सकेन।",
    "rv.write": "समीक्षा लेख्नुहोस्",
    "rv.rating": "तपाईंको रेटिङ",
    "rv.name": "तपाईंको नाम",
    "rv.city": "सहर (ऐच्छिक)",
    "rv.text": "तपाईंको समीक्षा",
    "rv.photos": "बढीमा २ वटा फोटो थप्नुहोस् (ऐच्छिक)",
    "rv.consent": "मेरो समीक्षा, नाम र फोटो यो वेबसाइटमा देखाउन म सहमत छु।",
    "rv.submit": "समीक्षा पठाउनुहोस्",
    "rv.sending": "पठाउँदैछ…",
    "rv.thanks": "धन्यवाद! छोटो जाँचपछि तपाईंको समीक्षा देखिनेछ।",
    "rv.error": "माफ गर्नुहोस्, पठाउन सकिएन। फेरि प्रयास गर्नुहोस्।",
    "rv.needStars": "कृपया १ देखि ५ तारा छान्नुहोस्।",
    "rv.count1": "१ समीक्षा",
    "rv.count": "{n} समीक्षा",
    "rv.avg": "५ मध्ये {avg}",
    "rv.stars": "{n} तारा",
    "rv.photo": "समीक्षाको फोटो",
    "cart.title": "तपाईंको कार्ट",
    "cart.items": "कार्टमा भएका सामान",
    "cart.summary": "अर्डरको सारांश",
    "cart.itemsLabel": "सामान",
    "cart.subtotal": "जम्मा",
    "cart.setSavings": "सेटको बचत समावेश",
    "cart.delivery": "डेलिभरी",
    "cart.deliveryNote": "WhatsApp मा पक्का गरिन्छ",
    "cart.total": "कुल",
    "cart.addDelivery": "डेलिभरी विवरण थप्नुहोस् (ऐच्छिक)",
    "cart.address": "सहर र ठेगाना",
    "cart.note": "हाम्रो लागि सन्देश",
    "cart.order": "WhatsApp मा अर्डर गर्नुहोस्",
    "cart.fine": "तपाईंको अर्डर पठाउन तयार भएर WhatsApp खुल्छ। भुक्तानी र डेलिभरी हामी त्यहीँ पक्का गर्छौं।",
    "cart.sent": "WhatsApp नयाँ ट्याबमा खुल्यो। अर्डर पठाएपछि तपाईं",
    "cart.empty": "कार्ट खाली गर्न सक्नुहुन्छ",
    "cart.emptyTitle": "सुरु गर्न बेस्ट सेलर",
    "cart.emptyLine": "एकै थिचाइमा कार्टमा राख्नुहोस्।",
    "cart.lede": "{count} · {total}। तल हेर्नुहोस्, अनि WhatsApp मा अर्डर पठाउनुहोस्।",
    "cart.emptyLede": "तपाईंको कार्ट खाली छ। मन पर्ने केही खोजौं।",
    "cart.start": "किनमेल सुरु गर्नुहोस्",
    "cart.each": "प्रति वटा {price}",
    "cart.remove": "हटाउनुहोस्",
    "cart.dec": "{name} को संख्या घटाउनुहोस्",
    "cart.inc": "{name} को संख्या बढाउनुहोस्",
    "cart.qtyOf": "{name} को संख्या",
    "cart.item1": "१ वटा सामान",
    "cart.count": "{n} वटा सामान",
    "price.sep": "छुट्टाछुट्टै किन्दा",
    "price.ask": "मूल्यका लागि सोध्नुहोस्",
    "card.ask": "मूल्य सोध्नुहोस्",
    "card.askLabel": "{name} को मूल्य WhatsApp मा सोध्नुहोस्",
    "product.ask": "WhatsApp मा मूल्य सोध्नुहोस्",
    "map.title": "Atomy Essence Nepal को नक्सा",
    "facial.play": "फेसियल भिडियो हेर्नुहोस्",
    "rv.more": "सबै समीक्षा हेर्नुहोस्",
    "rv.tooMany": "बढीमा २ वटा फोटो छान्नुहोस्।",
    "rv.needAll": "कृपया नाम, केही शब्द (कम्तीमा १० अक्षर) लेख्नुहोस् र बाकसमा टिक लगाउनुहोस्।",
    "rv.badPhoto": "त्यो फोटो प्रयोग गर्न सकिएन। अर्को प्रयास गर्नुहोस्।",
    "ai.badPhoto": "त्यो फोटो खोल्न सकिएन। अर्को प्रयास गर्नुहोस्।",
    "cart.setSave": "सेटमा {amount} बचत",
    "about.title": "Atomy Essence Nepal को बारेमा",
    "about.line": "Atomy को कोरियाली स्किन केयर र वेलनेस नेपालभरका घरसम्म पुर्‍याउने काठमाडौंको एउटा सानो पसल।",
    "about.cta": "संग्रह हेर्नुहोस्",
    "about.storyTitle": "हाम्रो कथा",
    "about.storyP3": "यो वेबसाइटका सबै मूल्य MRP हुन्। WhatsApp मा अर्डर गर्नुहोस्, भुक्तानी र डेलिभरी हामी तपाईंसँग व्यक्तिगत रूपमा पक्का गर्छौं।",
    "about.atomyTitle": "Atomy को बारेमा",
    "about.atomyP1": "Atomy सन् २००९ मा पार्क हान-गिलद्वारा स्थापित दक्षिण कोरियाली कम्पनी हो। यसले स्किन केयर, व्यक्तिगत हेरचाह र स्वास्थ्य उत्पादन बनाउँछ, र धेरै देशमा सदस्यमार्फत बेच्छ।",
    "about.atomyP2": "यसको मूल सिद्धान्त \"Absolute Quality, Absolute Price\" हो: उच्च गुणस्तरमा बनाइएका उत्पादन, उचित मूल्यमा।",
    "awards.title": "पुरस्कार र प्रमाणपत्र",
    "awards.line": "Atomy ले पाएको सम्मान र हामीले बेच्ने उत्पादनमा भएका चिन्हहरू।",
    "awards.1.t": "कोरियाली स्वास्थ्य कार्यात्मक खाद्य र GMP चिन्ह",
    "awards.1.d": "Hemo Him, Vitamin C, Alaska E-Omega 3 र Pro Packed-Tamin को प्याकमा कोरियाको खाद्य तथा औषधि सुरक्षा मन्त्रालयको स्वास्थ्य कार्यात्मक खाद्य र GMP चिन्ह छ।",
    "awards.2.t": "ग्रान्ड प्राइज, चाइना ब्युटी एक्स्पो",
    "awards.2.d": "Atomy को एउटा स्किन केयर एम्पुलले सन् २०२१ मा एसियाको ठूलो सौन्दर्य मेला चाइना ब्युटी एक्स्पोमा ग्रान्ड प्राइज जित्यो।",
    "awards.3.t": "iF डिजाइन अवार्ड",
    "awards.3.d": "Atomy Absolute Hair & Body Care Set ले प्याकेजिङ डिजाइनका लागि iF डिजाइन अवार्ड जितेको छ।",
    "awards.4.t": "सामुदायिक योगदान प्रमाणित कम्पनी",
    "awards.4.d": "सन् २०२५ मा कोरियाको स्वास्थ्य तथा कल्याण मन्त्रालयले सामुदायिक कामका लागि Atomy लाई प्रमाणित गर्‍यो, यो पाउने पहिलो डाइरेक्ट-सेलिङ कम्पनी।",
    "contact.call": "फोन गर्नुहोस् {number}",
    "intro.skip": "छोड्नुहोस्",
    "footer.privacy": "गोपनीयता",
    "ai.privacy": "हामी कसरी प्रयोग गर्छौं",
    "privacy.title": "तपाईंको गोपनीयता",
    "privacy.line": "हामी के लिन्छौं, किन लिन्छौं, र मेटाउन कसरी भन्ने: सजिलो भाषामा।",
    "privacy.cta": "पसलमा फर्कनुहोस्",
    "privacy.orders.t": "WhatsApp मा अर्डर",
    "privacy.orders.d": "अर्डर गर्दा तपाईंको कार्ट र लेखेका डेलिभरी विवरणसहित WhatsApp खुल्छ। त्यो सन्देश हामीले WhatsApp मा पाउँछौं र तपाईंको अर्डर पक्का गर्न, पुर्‍याउन र सहयोग गर्न मात्र प्रयोग गर्छौं। तपाईंको कार्ट र डेलिभरी विवरण तपाईंकै ब्राउजरमा राखिन्छ; WhatsApp सन्देश नपठाएसम्म हामीकहाँ आउँदैन।",
    "privacy.reviews.t": "समीक्षा",
    "privacy.reviews.d": "समीक्षा लेख्दा हामीले तपाईंको नाम, सहर (ऐच्छिक), रेटिङ, लेख र बढीमा दुई फोटो पाउँछौं। यी हाम्रो अर्डर प्रणालीमा राखिन्छन् र हामीले स्वीकृत गरेपछि मात्र वेबसाइटमा देखिन्छन्। अस्वीकृत समीक्षाका फोटो मेटाइन्छन्।",
    "privacy.newsletter.t": "न्युजलेटर",
    "privacy.newsletter.d": "सदस्यता लिँदा कहिलेकाहीँ समाचार र अफर पठाउन हामी तपाईंको इमेल ठेगाना राख्छौं। जुनसुकै बेला हटाउन हामीलाई इमेल गर्नुहोस्।",
    "privacy.ai.t": "AI छाला सुझाव",
    "privacy.ai.d": "तपाईंको फोटो हाम्रो अटोमेसनमार्फत एक पटक Google को Gemini AI मा उत्पादन सुझावका लागि पठाइन्छ, र जवाफ सिधै तपाईंको स्क्रिनमा आउँछ। हामी फोटो वा जाँचको कुनै रेकर्ड राख्दैनौं। Google ले फोटो आफ्नै सर्तअनुसार प्रशोधन गर्छ। १८ वर्ष वा सोभन्दा माथिका मात्र प्रयोग गर्नुहोस्।",
    "privacy.facial.t": "निःशुल्क फेसियल र सदस्यता",
    "privacy.facial.d": "निःशुल्क फेसियल बुक गर्दा वा सदस्यताबारे सोध्दा तपाईंले लेखेका विवरणसहित WhatsApp खुल्छ। हामी ती विवरण तपाईंको भेट मिलाउन वा प्रश्नको जवाफ दिन मात्र प्रयोग गर्छौं।",
    "privacy.storage.t": "कुकी र भण्डारण",
    "privacy.storage.d": "यो वेबसाइटमा विज्ञापन वा ट्र्याकिङ कुकी छैन। तपाईंको ब्राउजरले कार्ट, डेलिभरी विवरण, भाषा, हालका मूल्य र स्वागत एनिमेसन हेर्नुभयो कि भएन भन्ने राख्छ।",
    "privacy.contact.t": "तपाईंका अधिकार",
    "privacy.contact.d": "हामीसँग भएको तपाईंको कुनै पनि जानकारी हेर्न, सच्याउन वा मेटाउन atomyessencenepal@gmail.com मा इमेल गर्नुहोस् वा WhatsApp मा सन्देश पठाउनुहोस्।",
    "privacy.updated": "पछिल्लो पटक अद्यावधिक: ५ डिसेम्बर २०२६",
    "nf.title": "यो पेज यहाँ छैन",
    "nf.line": "यो सरेको हुन सक्छ। हामीले बेच्ने सबै सामान पसलमा छ।",
    "nf.cta": "पसलमा जानुहोस्",
    "member.msg": "नमस्ते! म नेपालमा Atomy सदस्य बन्ने बारे जान्न चाहन्छु।",
    "wa.chat": "कुरा गर्नुहोस्",
    "wa.chatLabel": "WhatsApp मा कुरा गर्नुहोस्",
    "cart.label": "कार्ट, {count}",
    "contact.whatsapp": "WhatsApp गर्नुहोस्",
    "contact.map": "Google Maps मा हेर्नुहोस्",
    "money": "रु. {n}"
  };

  // Nepali descriptions of each product (names stay as printed on the packs).
  const NE_PRODUCTS = {
    "absolute-set": {
      line: "पोषित र निखारिएको देखिने छालाका लागि Absolute को पूरा छ चरणको दिनचर्या।",
      about: "Cell Active Toner, Ampoule, Absolute Serum, Cell Active Lotion, Eye Complex र Nutrition Cream, बिहान र बेलुका क्रमैसँग लगाउन बनाइएका। पूरा सेट लिनुहोस्, वा चाहिने चरण मात्र छान्नुहोस्।"
    },
    "absolute-snow-set": {
      line: "अझ सफा र एकनासको देखिने रङका लागि पाँच चरणको दिनचर्या।",
      about: "Snow Toner, Dark Spot Corrector, Snow Serum, Day Cream र Night Cream मिलेर पूरा सेट बन्छ। Snow Facial Mask र Tone-Up Essence Sun छुट्टै पनि थप्न सकिन्छ।"
    },
    "the-fame-set": {
      line: "टोनर, सिरम, लोसन र ब्यारियर क्रिमको सौम्य चार चरणको दिनचर्या।",
      about: "Treatment Toner, Face & Eye Serum, Balancing Lotion र Barrier Cream: हरेक दिन छालाको हेरचाह भएको महसुस गराउने सरल र सुन्दर दिनचर्या।"
    },
    "hydra-brightening-set": {
      line: "हाइड्रेटेड र उज्यालो देखिने छालाका लागि क्याप्सुल एसेन्स र क्रिम।",
      about: "हल्का Capsule Essence पछि Hydra Brightening Cream: छाला ओसिलो महसुस गराउन र उज्यालो देखाउन दुई चरण।"
    },
    "acne-set": {
      line: "चिल्लो र डण्डीफोर आउने छालाका लागि नरम चार चरणको दिनचर्या।",
      about: "Foam Cleanser, Toner, Spot Solution र Serum ले चिल्लो, डण्डीफोर आउने छालालाई सफा, शान्त र सन्तुलित महसुस गराउँछ।"
    },
    "evening-set": {
      line: "दिनको अन्त्यमा ताजा महसुस गराउने सफाइका चार चरण।",
      about: "Deep Cleanser र Foam Cleanser ले दोहोरो सफाइ, अनि हप्तामा एक पटक Peeling Gel र Peel-Off Mask ले चिल्लो महसुस हुने छाला।"
    },
    "aqua-cream": {
      line: "दैनिक ओसिलोपनका लागि हल्का, ताजगी दिने मोइस्चराइजर।",
      about: "भारी महसुस नगराई ताजगी दिने ओसिलोपनसहितको हल्का क्रिम। बिहान र बेलुका लगाउन सजिलो दैनिक चरण।"
    },
    "gold-collagen-cushion": {
      line: "हल्का, थप्दै लैजान सकिने कभरेजसहित ओसिलो, एकनासको फिनिस।",
      about: "The New Gold Collagen Ampoule Cushion आफ्नै पफसहित सुनौलो किनारा भएको कम्प्याक्टमा आउँछ, ताजा र ओसिलो फिनिसका लागि। हल्का Peach Vanilla देखि न्यानो Caramel सम्म पाँच रङबाट छान्नुहोस्।"
    },
    "sun-stick": {
      line: "जहाँ पनि लैजान मिल्ने, दल्ने SPF50+ सुरक्षा।",
      about: "Sun Stick बोक्न सजिलो छ र दिनभर फेरि लगाउन छिटो। Derma Calming Sun Stick संवेदनशील छालालाई शान्त पार्न बनाइएको हो।"
    },
    "sunscreen": {
      line: "तीन किसिममा दैनिक SPF50+ घामबाट सुरक्षा।",
      about: "Absolute Sunscreen हल्का, एसेन्स जस्तो सन प्रोटेक्टर हो। Atomy Sunscreen Beige र White मा आउँछ, दुवै ६० ml।"
    },
    "absolute-bb": {
      line: "दुई रङमा हल्का, प्राकृतिक फिनिस।",
      about: "Absolute BB ले हल्का, प्राकृतिक फिनिससहित छाला एकनासको देखाउँछ। No.21 हल्का छालाका लागि र No.23 प्राकृतिकदेखि मध्यम छालाका लागि।"
    },
    "healthy-glow-base": {
      line: "SPF30 PA++ सहित गुलाबी, चम्किलो बेस।",
      about: "चम्किलो फिनिसका लागि गुलाबी मोती (rose pearl) सहित बनाइएको। एक्लै लगाउनुहोस्, वा थप चमकका लागि फाउन्डेसनमुनि।"
    },
    "hemo-him": {
      line: "सजिला एक पटके प्याकमा दैनिक जडीबुटी पेय।",
      about: "Angelica जरा र अन्य जडीबुटीको सारबाट बनेको पेय, २० ml का एक पटके प्याकमा। १५ दिनदेखि चार महिनासम्मको प्याक छान्नुहोस्।"
    },
    "vitamin-c": {
      line: "आफूलाई मन पर्ने मात्रा र अवधिमा दैनिक भिटामिन सी।",
      about: "तपाईंको दैनिक दिनचर्याका लागि Atomy भिटामिन सी। एक महिना वा दुई महिनाको प्याक छान्नुहोस्।"
    },
    "alaska-omega-3": {
      line: "EPA, DHA र भिटामिन E सहितको ओमेगा-३ क्याप्सुल।",
      about: "EPA र DHA सहितको ओमेगा-३ तेल र भिटामिन E, सजिलो दैनिक क्याप्सुलमा। एउटा बोतलमा १८० क्याप्सुल।"
    },
    "pro-packed-tamin": {
      line: "१३ भिटामिन र ८ खनिजसहितको दैनिक मल्टिभिटामिन।",
      about: "तेह्र भिटामिन र आठ खनिज एउटै सप्लिमेन्टमा। एउटा बोतलमा १२० क्याप्सुल।"
    },
    "probiotics-10": {
      line: "स्वस्थ र नियमित पाचनका लागि दैनिक प्रोबायोटिक स्टिक।",
      about: "हरेक २.५ g स्टिकमा ३ अर्ब CFU प्रोबायोटिक्स हुने ग्यारेन्टी, १२ किसिमका प्रोबायोटिक र प्रिबायोटिक्सको मिश्रण। कोरियामा यो दर्ता भएको स्वास्थ्य कार्यात्मक खाद्य हो, जसले असल ब्याक्टेरिया बढाउन र नियमित दिसामा मद्दत गर्छ। दिनमा एउटा स्टिक लिनुहोस्। १२० स्टिक, चार महिनाको प्याक।"
    },
    "hair-essential-oil": {
      line: "चिल्लो र पोषित देखिने कपालका लागि हल्का तेल।",
      about: "सुख्खा, कमजोर कपाललाई भारी नबनाई पोषणयुक्त ओसिलोपन दिने, इसेन्सियल तेल मिसाइएको हल्का कपालको तेल।"
    },
    "root-vital-set": {
      line: "टाउकोको छालाको हेरचाहका तीन चरण: शेम्पु, स्काल्प प्याक र स्काल्प एम्पुल।",
      about: "Root Vital Shampoo (५०० ml), Scalp & Hair Pack (२०० ml) र Scalp Ampoule (१५ ml), टाउकोको छालाको हेरचाहका लागि हल्का अम्लीय फर्मुलामा बनाइएका। कोरियामा यो लाइन कपाल झर्ने लक्षण कम गर्न मद्दत गर्ने कार्यात्मक कस्मेटिकका रूपमा दर्ता छ।"
    },
    "protein-intensive-set": {
      line: "बिग्रिएको कपाललाई फेरि नरम र चम्किलो बनाउने शेम्पु र ट्रिटमेन्ट।",
      about: "Protein Intensive Shampoo (४०० ml) र Treatment (२०० ml), बिग्रिएको कपाललाई बाहिरदेखि भित्रसम्म पोषण दिन वनस्पतिबाट बनेको प्रोटिनसहित बनाइएका, कपाल नरम र चम्किलो बनाउन।"
    },
    "homme-hair-wax": {
      line: "कहिल्यै कडा नहुने, बलियो होल्डसहितको नरम स्टाइलिङ वाक्स।",
      about: "सजिलै दलिने र कडा नभई स्टाइललाई बलियोसँग टिकाइराख्ने नरम वाक्स। वनस्पतिबाट बनेको वाक्स र कपाल हेरचाह गर्ने तत्वसहित, एक पटक शेम्पु गर्दा सजिलै पखालिन्छ। ८० g।"
    }
  };

  let lang = "en";
  try { lang = localStorage.getItem("aen-lang") === "ne" ? "ne" : "en"; } catch (e) { lang = "en"; }

  function t(key, vars) {
    let s = lang === "ne" ? (NE[key] || EN[key]) : EN[key];
    if (s === undefined) s = key;
    if (vars) Object.keys(vars).forEach((k) => { s = s.split("{" + k + "}").join(vars[k]); });
    return s;
  }

  // Swap every data-i18n element; the original English is kept so switching back is instant.
  function applyStatic(root) {
    const scope = root || document;
    scope.querySelectorAll("[data-i18n]").forEach((el) => {
      if (el.dataset.en === undefined) el.dataset.en = el.textContent;
      const key = el.dataset.i18n;
      el.textContent = lang === "ne" && NE[key] ? NE[key] : el.dataset.en;
    });
    scope.querySelectorAll("[data-i18n-attr]").forEach((el) => {
      el.dataset.i18nAttr.split(";").forEach((pair) => {
        const [attr, key] = pair.split(":");
        const store = "en" + attr.replace(/[^a-z]/gi, "");
        if (el.dataset[store] === undefined) el.dataset[store] = el.getAttribute(attr) || "";
        el.setAttribute(attr, lang === "ne" && NE[key] ? NE[key] : el.dataset[store]);
      });
    });
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  }

  function setLang(next) {
    try { localStorage.setItem("aen-lang", next); } catch (e) { /* private mode: this page only */ }
    if (next === lang) return;
    lang = next;
    window.location.reload();
  }

  function productText(p, field) {
    const tr = lang === "ne" && NE_PRODUCTS[p.id];
    return (tr && tr[field]) || p[field];
  }

  window.I18N = { t, applyStatic, setLang, productText, get lang() { return lang; } };
})();
