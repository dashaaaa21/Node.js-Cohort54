import app from "../app.js";
import supertest from "supertest";

jest.setTimeout(20000);
const request = supertest(app);

describe("POST /weather", () => {
    it("Quick test", () => expect(1).toBe(1));

    it("400 no cityName", async () => {
        const res = await request.post("/weather").send({});
        expect(res.status).toBe(400);
        expect(res.body.weatherText).toContain("Please provide a cityName");
    });

    it("404", async () => {
        const res = await request
            .post("/weather")
            .send({ cityName: "asldkfjasldkfj" });
        expect(res.status).toBe(404);
        expect(res.body.weatherText).toBe("City is not found!");
    });

    it("200 °C", async () => {
        const res = await request.post("/weather").send({ cityName: "Amsterdam" });
        expect(res.status).toBe(200);
        expect(res.body.weatherText).toEqual(expect.stringContaining("Amsterdam"));
        expect(res.body.weatherText).toEqual(expect.stringContaining("°C"));
    });
});