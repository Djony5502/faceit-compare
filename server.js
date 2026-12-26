const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.FACEIT_API_KEY;
const BASE = "https://open.faceit.com/data/v4";

app.use(express.static(path.join(__dirname, "public")));

const cache = new Map();
const TTL = 60_000;

async function faceit(pathPart) {
  if (!API_KEY) {
    const err = new Error("На сервере не задан FACEIT_API_KEY. Добавь API-ключ в переменные окружения хостинга.");
    err.status = 503;
    throw err;
  }
  const response = await fetch(`${BASE}${pathPart}`, {
    headers: { Authorization: `Bearer ${API_KEY}`, Accept: "application/json" }
  });
  if (!response.ok) {
    const err = new Error(
      response.status === 404 ? "Игрок не найден или у него нет профиля CS2." :
      response.status === 401 || response.status === 403 ? "FACEIT API отклонил ключ. Проверь API-ключ и его доступ." :
      response.status === 429 ? "FACEIT API ограничил запросы. Подожди немного и попробуй снова." :
      `Ошибка FACEIT API (${response.status}).`
    );
    err.status = response.status;
    throw err;
  }
  return response.json();
}

async function getPlayer(nickname) {
  const key = `player:${nickname.toLowerCase()}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.value;

  const profile = await faceit(`/players?nickname=${encodeURIComponent(nickname)}&game=cs2`);
  const game = profile.games?.cs2 || {};
  const stats = await faceit(`/players/${encodeURIComponent(profile.player_id)}/stats/cs2`);
  const value = {
    nickname: profile.nickname,
    player_id: profile.player_id,
    avatar: profile.avatar || "",
    faceit_url: profile.faceit_url || "",
    elo: Number(game.faceit_elo) || null,
    level: Number(game.skill_level) || null,
    country: profile.country || "",
    stats: stats.lifetime || {}
  };
  cache.set(key, {at: Date.now(), value});
  return value;
}

app.get("/api/player", async (req, res) => {
  const nickname = String(req.query.nickname || "").trim();
  if (!nickname || nickname.length > 40) return res.status(400).json({error:"Введи корректный ник (до 40 символов)."});
  try { res.json(await getPlayer(nickname)); }
  catch (e) { res.status(e.status || 500).json({error:e.message || "Не удалось получить данные."}); }
});

app.get("/api/compare", async (req, res) => {
  const nick1 = String(req.query.nick1 || "").trim();
  const nick2 = String(req.query.nick2 || "").trim();
  if (!nick1 || !nick2 || nick1.length > 40 || nick2.length > 40)
    return res.status(400).json({error:"Введи два корректных ника (до 40 символов каждый)."});
  if (nick1.toLowerCase() === nick2.toLowerCase())
    return res.status(400).json({error:"Введи два разных ника."});
  try {
    const [player1, player2] = await Promise.all([getPlayer(nick1), getPlayer(nick2)]);
    res.json({players:[player1, player2]});
  } catch (e) {
    res.status(e.status || 500).json({error:e.message || "Не удалось сравнить игроков."});
  }
});

app.get("*", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.listen(PORT, () => console.log(`FACEIT Compare listening on port ${PORT}`));
