import express from 'express';
import { engine } from 'express-handlebars';

const app = express();
const PORT = 3000;

app.use(express.json());

app.engine('handlebars', engine());
app.set('view engine', 'handlebars');

app.get('/', (req, res) => {
    res.send('hello from backend to frontend!');
});

app.post('/weather', (req, res) => {
    const { cityName } = req.body;
    if (!cityName) {
        return res.status(400).send('Error: cityName is required in request body');
    }
    res.send(`You submitted: ${cityName}`);
});

app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
});
