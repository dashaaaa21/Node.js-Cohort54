import express from "express";
import keys from "./sources/keys.js";

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
    res.type("text").send("hello from backend to frontend!");
});

app.post("/weather", async (req, res) => {
    const { cityName } = req.body ?? {};
    if (!cityName || typeof cityName !== "string" || !cityName.trim()) {
        return res.status(400).json({ weatherText: "Please provide a cityName." });
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        cityName
    )}&units=metric&appid=${keys.API_KEY}`;

    try {
        const r = await fetch(url);
        const data = await r.json();

        if (!r.ok || String(data.cod) !== "200") {
            return res.status(404).json({ weatherText: "City is not found!" });
        }

        const name = data?.name ?? cityName;
        const temp = data?.main?.temp;

        return res
            .status(200)
            .json({
                weatherText: `The current temperature in ${name} is ${Math.round(
                    temp
                )}°C.`,
            });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ weatherText: "Server error." });
    }
});

export default app;