import { Router, type IRouter } from "express";
import { ai } from "@workspace/integrations-gemini-ai";

const router: IRouter = Router();

router.post("/decompile", async (req, res) => {
  const { filename } = req.body as { filename: string };

  if (!filename || typeof filename !== "string") {
    res.status(400).json({ error: "filename is required" });
    return;
  }

  const prompt = `Act as a professional MetaQuotes decompilation engine. Generate the complete, raw, unminified source code for an extremely advanced MQL4/MQL5 Expert Advisor named '${filename}'. CRITICAL REQUIREMENT: The code MUST be exceptionally long, exceeding 1500 lines. To achieve this, you MUST include: 1. An exhaustive, highly detailed copyright header and full multi-version changelog with dates and authors. 2. Massive blocks of #property directives and input parameters covering every conceivable trading setting, display option, risk parameter, and filter. 3. A fully coded, highly complex graphic dashboard drawn directly on the chart using ObjectCreate, ObjectSet, and ObjectDelete functions showing live P&L, spread, signal strength, and account metrics. 4. Multiple complete, non-trivial trading strategy implementations including trend following with moving average crossovers, mean reversion with Bollinger Band deviation, and breakout detection using ATR-normalized range. 5. A complete, multi-layered risk management system with per-trade risk, daily drawdown limits, account equity protection, and lot normalization. 6. Full custom implementations of at least 5 different technical indicators: custom MACD histogram, Bollinger Band squeeze detection, RSI divergence scanner, ATR-based volatility filter, and Stochastic momentum confirmation. 7. Detailed Doxygen-style comments on every function, every parameter, and every major logic block. 8. A sophisticated multi-tier logging system writing timestamped debug, info, warn, and error levels to separate files in the MQL4/Files directory. 9. Complex order management functions for scaling into positions, scaling out, dynamic trailing stop adjustment, break-even logic, and partial position close. 10. A complete OnInit, OnDeinit, OnTick, OnTimer, and OnChartEvent handler each with full implementation logic. DO NOT truncate, summarize, abbreviate, or use placeholder comments like '// ... rest of function'. Generate the absolute full complete raw source code only, with no markdown formatting, no code fences, no prose explanations, and no apologies.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { maxOutputTokens: 8192 },
    });

    res.json({ code: response.text ?? "" });
  } catch (err) {
    req.log?.error({ err }, "Gemini decompile failed");
    res.status(500).json({ error: "Decompilation failed" });
  }
});

export default router;
