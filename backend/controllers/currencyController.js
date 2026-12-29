exports.convertCurrency = async (req, res) => {
  try {
    const { amount, to = "USD" } = req.body;
    const key = process.env.EXCHANGE_RATES_API_KEY;
    if (!key) {
      return res.status(400).json({
        message: "Currency conversion is not configured (missing EXCHANGE_RATES_API_KEY)"
      });
    }
    const response = await fetch(
      `https://v6.exchangerate-api.com/v6/${key}/pair/INR/${encodeURIComponent(to)}/${Number(amount)}`
    );
    const data = await response.json();
    if (data.result !== "success") {
      return res.status(400).json({ message: "Conversion failed" });
    }
    return res.json({
      from: "INR",
      to,
      amount: Number(amount),
      converted: data.conversion_result,
      rate: data.conversion_rate
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
