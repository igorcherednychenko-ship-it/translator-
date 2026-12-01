module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { text } = req.body || {};

    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "Введите текст" });
    }

    if (new TextEncoder().encode(text).length > 500) {
      return res.status(400).json({
        error: "Максимум 500 байт за один перевод. Сократи текст."
      });
    }

    const url = new URL("https://api.mymemory.translated.net/get");
    url.searchParams.set("q", text);
    url.searchParams.set("langpair", "ru|en");

    const response = await fetch(url);
    const data = await response.json();

    if (data.responseStatus !== 200) {
      return res.status(502).json({
        error: data.responseDetails || "Сервис перевода отклонил запрос"
      });
    }

    return res.status(200).json({
      translation: data.responseData.translatedText
    });

  } catch (error) {
    return res.status(500).json({
      error: error.message || "Ошибка сервера"
    });
  }
};
