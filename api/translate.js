module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const { text } = req.body || {};

    if (!text || typeof text !== "string") {
      return res.status(400).json({
        error: "Введите текст"
      });
    }

    if (text.length > 1000) {
      return res.status(400).json({
        error: "Слишком длинный текст. Раздели его на части."
      });
    }

    const response = await fetch(
      "https://api.mymemory.translated.net/get?q=" +
      encodeURIComponent(text) +
      "&langpair=auto|en"
    );

    const data = await response.json();

    if (data.responseStatus !== 200) {
      return res.status(502).json({
        error: "Бесплатный сервис временно недоступен."
      });
    }

    return res.status(200).json({
      translation: data.responseData.translatedText
    });

  } catch (error) {
    return res.status(500).json({
      error: "Ошибка сервера перевода."
    });
  }
};
