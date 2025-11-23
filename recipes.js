export default async function handler(req, res) {
  try {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Método não permitido" });
    }

    const { ingredients } = req.body;

    if (!ingredients || ingredients.length === 0) {
      return res.status(400).json({ error: "Nenhum ingrediente enviado." });
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: "API Key não configurada no servidor." });
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "Você é um gerador de receitas especializado em combinações com poucos ingredientes. Sempre gere 3 receitas diferentes e varie bastante entre elas."
          },
          {
            role: "user",
            content: `Ingredientes disponíveis: ${ingredients}. Sugira 3 receitas curtas, diferentes e práticas.`
          }
        ],
        temperature: 0.85
      })
    });

    const data = await response.json();

    if (!data.choices) {
      return res.status(500).json({ error: "Erro ao gerar receitas." });
    }

    const resultado = data.choices[0].message.content;
    return res.status(200).json({ recipes: resultado });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro interno no servidor." });
  }
}
