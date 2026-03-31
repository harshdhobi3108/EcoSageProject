import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Product from "@/models/Product";

const greetings = ["hi", "hello", "hey"];
const farewells = ["bye", "goodbye", "see you"];
const gratitudePhrases = ["thank you", "thanks", "thank u", "thx", "appreciate", "grateful", "cheers"];

export async function POST(req: Request) {
  try {
    const { message } = (await req.json()) as { message: string };

    if (!message || message.trim() === "") {
      return NextResponse.json({
        content: "Please enter a message.",
        products: [],
        suggestions: [],
        confidence: 0,
      });
    }

    const msgLower = message.trim().toLowerCase();

    // Greetings / simple responses
    if (gratitudePhrases.some((phrase) => msgLower.includes(phrase))) {
      return NextResponse.json({
        content: "You’re very welcome! 😊 If you need help finding more eco-friendly products, just ask.",
        products: [],
        suggestions: ["Show me reusable bottles", "Recommend sustainable bags"],
        confidence: 1.0,
      });
    }

    if (greetings.includes(msgLower)) {
      return NextResponse.json({
        content: "Hello! How can I help you find eco-friendly products today?",
        products: [],
        suggestions: ["Show me reusable bottles", "Recommend sustainable bags"],
        confidence: 1.0,
      });
    }

    if (farewells.includes(msgLower)) {
      return NextResponse.json({
        content: "Goodbye! Feel free to ask anytime about eco-friendly products.",
        products: [],
        suggestions: [],
        confidence: 1.0,
      });
    }

    await connectToDatabase();

    // 🔥 OpenRouter AI Call
    const aiResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are an eco-friendly shopping assistant. Help users find sustainable products or provide useful info."
          },
          {
            role: "user",
            content: message
          }
        ]
      }),
    });

    const aiData = await aiResponse.json();
    const aiText =
      aiData?.choices?.[0]?.message?.content || "Sorry, I couldn't generate a response.";

    // 🔍 Detect if user wants products
    const productIntentKeywords = ["buy", "recommend", "show", "find", "product", "eco", "sustainable"];

    const isProductQuery = productIntentKeywords.some((word) =>
      msgLower.includes(word)
    );

    if (!isProductQuery) {
      return NextResponse.json({
        content: aiText,
        products: [],
        suggestions: [],
        confidence: 1.0,
      });
    }

    // 🔍 Extract keywords
    const trivialWords = ["want", "need", "show", "find", "give", "eco"];
    let extractedKeywords = msgLower
      .split(/\s+/)
      .filter((word) => word.length > 2 && !trivialWords.includes(word));

    const hasEcoKeyword = msgLower.includes("eco");

    let searchQuery: any = {
      $text: { $search: extractedKeywords.join(" ") || msgLower },
    };

    if (hasEcoKeyword) {
      searchQuery = {
        $and: [
          searchQuery,
          {
            $or: [
              { ecoScore: { $gte: 7 } },
              { tags: { $in: ["eco", "eco-friendly", "sustainable"] } },
              { category: { $regex: /eco/i } },
            ],
          },
        ],
      };
    }

    let matchedProducts = await Product.find(searchQuery, { score: { $meta: "textScore" } })
      .sort({ score: { $meta: "textScore" } })
      .limit(10);

    if (matchedProducts.length === 0) {
      const regexTerms = extractedKeywords.map((k) => new RegExp(k, "i"));

      let fallbackQuery: any = {
        $or: [
          { name: { $in: regexTerms } },
          { description: { $in: regexTerms } },
          { tags: { $in: regexTerms } },
          { category: { $in: regexTerms } },
        ],
      };

      if (hasEcoKeyword) {
        fallbackQuery = {
          $and: [
            fallbackQuery,
            {
              $or: [
                { ecoScore: { $gte: 7 } },
                { tags: { $in: ["eco", "eco-friendly", "sustainable"] } },
                { category: { $regex: /eco/i } },
              ],
            },
          ],
        };
      }

      matchedProducts = await Product.find(fallbackQuery).limit(10);
    }

    if (matchedProducts.length === 0) {
      return NextResponse.json({
        content: `Oops! 🌿 No eco-friendly products found for "${message}".`,
        products: [],
        suggestions: [
          "Try 'eco bag', 'reusable bottle', or 'bamboo toothbrush'.",
        ],
        confidence: 0.5,
      });
    }

    const safeProducts = matchedProducts.map((p) => ({
      id: p._id.toString(),
      name: p.name,
      description: p.description,
      image: p.image,
      price: p.price,
      category: p.category,
      ecoScore: p.ecoScore,
      tags: p.tags,
      brand: p.brand || "",
      inStock: p.inStock ?? true,
    }));

    return NextResponse.json({
      content: aiText,
      products: safeProducts,
      suggestions: [],
      confidence: 0.95,
    });
  } catch (error: any) {
    console.error("❌ AI Error:", error);

    return NextResponse.json(
      {
        content: "Something went wrong while processing your request.",
        products: [],
        suggestions: [],
        confidence: 0,
        error: error?.message || "Unknown error",
      },
      { status: 500 }
    );
  }
}