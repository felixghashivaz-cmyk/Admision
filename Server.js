// PASTE YOUR TOKEN + CHAT ID HERE - TOP ONLY
const BOT_TOKEN = "8943883999:AAErbVdld0LiCRRSkRp2Q37zlJJ63bfCqkw";
const MY_CHAT_ID = "8836970328";
// Get BOT_TOKEN from @BotFather, CHAT_ID from @userinfobot

const express = require('express');
const fetch = require('node-fetch');
const app = express();
app.use(express.json());
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  res.header("Access-Control-Allow-Methods", "GET, POST");
  next();
});

let apps = {};

app.post('/submit', async (req, res) => {
  let id = Date.now().toString();
  apps[id] = { admissionNumber: req.body.admissionNumber, status: "pending" };
  let text = `🎓 New Student Login\n\nAdmission Number: ${req.body.admissionNumber}\nID: ${id}`;
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: MY_CHAT_ID,
      text: text,
      reply_markup: { inline_keyboard: [[
        { text: "✅ Approve", callback_data: "approve_" + id },
        { text: "❌ Reject", callback_data: "reject_" + id }
      ]]}
    })
  });
  res.json({ id });
});

app.get('/status', (req, res) => {
  res.json({ status: apps[req.query.id]?.status || "pending" });
});

app.post('/webhook', async (req, res) => {
  let cb = req.body.callback_query;
  if (cb) {
    let [action, id] = cb.data.split("_");
    if (apps[id]) {
      apps[id].status = action === "approve" ? "approved" : "rejected";
      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/answerCallbackQuery`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ callback_query_id: cb.id, text: "Done: " + apps[id].status })
      });
    }
  }
  res.send("ok");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Running on " + PORT));
