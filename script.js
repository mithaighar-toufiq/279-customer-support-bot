"use strict";
var PRODUCTS = [
  { name: "Basmati Rice 5 kg", price: 549 },
  { name: "Toor Dal 1 kg", price: 165 },
  { name: "Cold-Pressed Groundnut Oil 1 L", price: 289 },
  { name: "Whole Wheat Atta 10 kg", price: 475 },
  { name: "Filter Coffee Powder 500 g", price: 340 }
];
var INTENTS = [
  { id: "order", keys: ["order", "track", "tracking", "where is my", "parcel", "shipment", "delivered when"],
    reply: "For order status in this demo: sample order TG-1001 is packed and out for delivery today. This is sample data only - no real order exists. In a real shop, share your order ID and the team would check the live system." },
  { id: "delivery", keys: ["delivery", "deliver", "shipping", "charge", "charges", "free delivery", "how long"],
    reply: "Delivery info (sample shop): free delivery on orders above Rs. 499. Below that, delivery charge is Rs. 40. Same-day delivery in town for orders placed before 4 PM, otherwise next morning." },
  { id: "returns", keys: ["return", "refund", "exchange", "damaged", "wrong item", "replace"],
    reply: "Returns (sample policy): unused items can be returned within 7 days with the bill. Damaged or wrong items are replaced free. Refunds go back to the original payment method in 3 to 5 working days." },
  { id: "payment", keys: ["payment", "pay", "upi", "gpay", "phonepe", "paytm", "card", "cash", "cod"],
    reply: "Payment options (sample shop): UPI (GPay, PhonePe, Paytm), debit and credit cards, and cash on delivery. This demo never collects payment details - never share your UPI PIN or OTP with anyone." },
  { id: "timings", keys: ["timing", "timings", "open", "close", "hours", "when do you", "time"],
    reply: "Shop timings (sample): 9 AM to 9 PM, all seven days. Home delivery runs 9 AM to 8 PM." },
  { id: "price", keys: ["price", "cost", "rate", "how much", "mrp"],
    reply: "Sample prices: Basmati Rice 5 kg Rs. 549, Toor Dal 1 kg Rs. 165, Groundnut Oil 1 L Rs. 289, Atta 10 kg Rs. 475, Coffee Powder 500 g Rs. 340. Ask about delivery or payment if you need those details." },
  { id: "location", keys: ["location", "address", "where are you", "shop where", "directions"],
    reply: "This is a fictional sample shop used for the demo, so there is no real address. A real deployment would show the shop address and map link here." },
  { id: "human", keys: ["human", "agent", "person", "talk to", "call me", "complaint", "escalate"],
    reply: "Sure - a human can help better with that. Please fill the Human Escalation form on the side with your name, phone, and issue. In this demo the ticket is saved only in your browser; nothing is sent." },
  { id: "greeting", keys: ["hello", "hi", "hey", "namaste", "assalamu"],
    reply: "Hello, welcome to the sample shop support. I am a rule-based demo bot. Ask me about order status, delivery, returns, payment or UPI, and timings - or tap a quick reply below." },
  { id: "thanks", keys: ["thank", "thanks", "great", "good", "ok bye", "bye"],
    reply: "You are welcome. If you need anything else about orders, delivery, returns, payment, or timings, just ask." }
];
var QUICK = ["Where is my order?", "Delivery charges?", "Return policy?", "Do you accept UPI?", "Shop timings?", "Talk to a human"];
var store = {
  get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
};
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function matchIntent(text) {
  var t = " " + String(text).toLowerCase().replace(/[^a-z0-9 ]/g, " ") + " ";
  var best = null, bestScore = 0;
  INTENTS.forEach(function (intent) {
    var score = 0;
    intent.keys.forEach(function (k) { if (t.indexOf(k) !== -1) score += k.length; });
    if (score > bestScore) { bestScore = score; best = intent; }
  });
  return bestScore > 0 ? best : null;
}
var history = store.get("support279_history", []);
var tickets = store.get("support279_tickets", []);
var stats = store.get("support279_stats", { asked: 0, matched: 0, fallback: 0 });
var fallbackStreak = 0;
var messagesEl = document.getElementById("messages");

function renderProducts() {
  document.getElementById("productList").innerHTML = PRODUCTS.map(function (p) {
    return "<li><span>" + esc(p.name) + "</span><strong>Rs. " + p.price + "</strong></li>";
  }).join("");
}
function addMessage(role, text, save) {
  var div = document.createElement("div");
  div.className = "msg " + role;
  div.innerHTML = '<span class="meta">' + (role === "user" ? "You" : "Support Bot") + "</span>" + esc(text);
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  if (save !== false) {
    history.push({ role: role, text: text });
    if (history.length > 100) history = history.slice(-100);
    store.set("support279_history", history);
  }
}
function renderStats() {
  document.getElementById("statAsked").textContent = stats.asked;
  document.getElementById("statMatched").textContent = stats.matched;
  document.getElementById("statFallback").textContent = stats.fallback;
}
function renderTickets() {
  var el = document.getElementById("ticketList");
  if (!tickets.length) { el.innerHTML = '<li class="muted">No tickets yet.</li>'; return; }
  el.innerHTML = tickets.map(function (t) {
    return "<li><strong>" + esc(t.id) + "</strong> - " + esc(t.name) + "<br>" + esc(t.issue) +
      "<br><span class=\"muted\">Phone: " + esc(t.phone) + " - Status: Open (sample)</span></li>";
  }).join("");
}
function botReply(userText) {
  stats.asked += 1;
  var intent = matchIntent(userText);
  if (intent) {
    stats.matched += 1; fallbackStreak = 0;
    addMessage("bot", intent.reply);
  } else {
    stats.fallback += 1; fallbackStreak += 1;
    if (fallbackStreak >= 2) {
      addMessage("bot", "I still could not match that to a known topic. I am a simple rule-based demo, so I only understand order status, delivery, returns, payment or UPI, timings, and prices. For anything else, please use the Human Escalation form - a person would take it from there in a real shop.");
      document.getElementById("statusLine").textContent = "Escalation suggested - fill the human form";
    } else {
      addMessage("bot", "Sorry, I did not understand that. I am a rule-based demo bot, not a cloud LLM. Try asking about order status, delivery charges, returns, UPI payment, or shop timings - or tap a quick reply.");
    }
  }
  store.set("support279_stats", stats);
  renderStats();
}
function send(text) {
  var clean = String(text || "").trim();
  var err = document.getElementById("formError");
  if (!clean) { err.textContent = "Please type a question first."; return false; }
  if (clean.length > 300) { err.textContent = "Message is too long (max 300 characters)."; return false; }
  err.textContent = "";
  addMessage("user", clean);
  botReply(clean);
  return true;
}
document.getElementById("chatForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var input = document.getElementById("chatInput");
  if (send(input.value)) input.value = "";
});
document.getElementById("quickReplies").innerHTML = QUICK.map(function (q, i) {
  return '<button type="button" data-q="' + i + '">' + esc(q) + "</button>";
}).join("");
document.getElementById("quickReplies").addEventListener("click", function (e) {
  var b = e.target.closest ? e.target.closest("button[data-q]") : null;
  if (b) send(QUICK[Number(b.getAttribute("data-q"))]);
});
document.getElementById("clearBtn").addEventListener("click", function () {
  history = []; stats = { asked: 0, matched: 0, fallback: 0 }; fallbackStreak = 0;
  store.del("support279_history"); store.del("support279_stats");
  messagesEl.innerHTML = ""; renderStats();
  document.getElementById("statusLine").textContent = "Bot online - instant rule-based replies";
  addMessage("bot", "History cleared. Hello again - ask me about orders, delivery, returns, UPI payment, or timings.");
});
document.getElementById("ticketForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var name = document.getElementById("tName").value.trim();
  var phone = document.getElementById("tPhone").value.trim();
  var issue = document.getElementById("tIssue").value.trim();
  var err = document.getElementById("ticketError");
  var ok = document.getElementById("ticketOk");
  ok.textContent = "";
  if (name.length < 2) { err.textContent = "Enter your name (at least 2 characters)."; return; }
  if (!/^[6-9][0-9]{9}$/.test(phone)) { err.textContent = "Enter a valid 10-digit Indian mobile number."; return; }
  if (issue.length < 10) { err.textContent = "Describe the issue in at least 10 characters."; return; }
  err.textContent = "";
  var id = "TKT-" + (1000 + tickets.length + 1);
  tickets.unshift({ id: id, name: name, phone: phone, issue: issue });
  store.set("support279_tickets", tickets);
  renderTickets();
  ok.textContent = "Sample ticket " + id + " created for " + name + ". Saved in this browser only - nothing was sent.";
  addMessage("bot", "Ticket " + id + " created. In a real shop, a human agent would call " + phone + " shortly. Here it is only a local sample.");
  e.target.reset();
});
renderProducts(); renderTickets(); renderStats();
if (history.length) {
  history.forEach(function (m) { addMessage(m.role, m.text, false); });
} else {
  addMessage("bot", "Hello, welcome to Tadipatri General Store support (sample shop). I am a rule-based demo bot - not a cloud LLM. Ask about order status, delivery, returns, UPI payment, prices, or timings.");
}
window.__support279 = { matchIntent: matchIntent, send: send, INTENTS: INTENTS };
