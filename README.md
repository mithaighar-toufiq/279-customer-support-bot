# 279 - Customer Support Bot (AI Level)

Project 279 of 280.

A rule-based customer support bot for a fictional sample shop, with INR sample prices.
It is a local demo only: not a cloud LLM, not deep learning, no real orders, no real payments, nothing is sent anywhere.

Built by MITHAIGHAR TOUFIQ

## Features
- FAQ intent matching: order status, delivery, returns, payment and UPI, timings, prices, location, human help, greetings
- Quick-reply buttons for common questions
- Fallback reply for unknown questions, with human escalation suggestion after repeated misses
- Human escalation form with validation (name, 10-digit Indian mobile, issue) creating a local sample ticket
- Conversation history, tickets, and session stats saved in guarded localStorage
- Sample product list with INR prices, delivery and returns facts
- XSS-escaped user text, fully offline, no CDN, fonts, images, or network calls

## How to run
Open `index.html` in a browser (file:// works). Files: `index.html`, `style.css`, `script.js`.

## Honest limits
Keyword matching only - it does not understand language like a real LLM. Sample shop, sample order, and sample tickets are fictional. A real deployment would need a real backend, order system, and support team.

Built by MITHAIGHAR TOUFIQ
