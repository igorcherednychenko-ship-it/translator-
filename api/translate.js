module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { text } = req.body || {};

    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "Введите текст" });
    }

    if (new TextEncoder().encode(text).length > 500) {
      return res.status(400).json({
        error: "Текст слишком длинный. Максимум 500 байт за запрос."
      });
    }

    // Определяем исходный язык
    const { franc } = await import("franc-min");
    const langs = require("langs");

    const detected = franc(text);

    if (detected === "und") {
      return res.status(400).json({
        error: "Не удалось определить язык. Введите более длинный текст."
      });
    }

    // Переводим код языка в формат ISO 639-1
    const specialCodes = {
      cmn: "zh",
      arb: "ar",
      pes: "fa",
      zlm: "ms",
      uzn: "uz",
      npi: "ne",
      plt: "mg",
      jav: "jv",
      swh: "sw"
    };

    const language = specialCodes[detected] ||
      langs.where("3", detected)?.["1"];

    if (!language) {
      return res.status(400).json({
        error: "Этот язык пока не поддерживается."
      });
    }

    if (language === "en") {
      return res.status(200).json({
        translation: text,
        detectedLanguage: "English"
      });
    }

    const url = new URL(
      "https://api.mymemory.translated.net/get"
    );

    url.searchParams.set("q", text);
    url.searchParams.set("langpair", language + "|en");

    const response = await fetch(url);
    const data = await response.json();

    if (data.responseStatus !== 200) {
      return res.status(502).json({
        error: data.responseDetails || "Ошибка сервиса перевода."
      });
    }

    return res.status(200).json({
      translation: data.responseData.translatedText,
      detectedLanguage: language
    });

  } catch (error) {
    return res.status(500).json({
      error: error.message || "Ошибка сервера."
    });
  }
};
