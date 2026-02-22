import express from 'express';
import cors from 'cors';
import { calculateChart } from './engine/chart-calculator';
import { calculatePanchang } from './engine/panchang';
import { calculateVimshottariDasha } from './engine/dasha';
import { calculateMatch } from './engine/match';
import { calculateDivisionalChart } from './engine/divisional-calculator';

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

app.post('/api/chart', (req, res) => {
    try {
        const chart = calculateChart(req.body);
        res.json(chart);
    } catch (err: any) {
        res.status(500).json({ error: err.message || 'Error generating chart' });
    }
});

app.post('/api/divisional', (req, res) => {
    try {
        const { birthData, division } = req.body;
        if (!birthData || !division) {
            return res.status(400).json({ error: 'birthData and division are required' });
        }
        const chart = calculateDivisionalChart(birthData, division);
        res.json(chart);
    } catch (err: any) {
        res.status(500).json({ error: err.message || 'Error generating divisional chart' });
    }
});

app.post('/api/panchang', (req, res) => {
    try {
        const { date, lat, lon, timezone } = req.body;
        const panchang = calculatePanchang(new Date(date), lat, lon, timezone);
        res.json(panchang);
    } catch (err: any) {
        res.status(500).json({ error: err.message || 'Error generating panchang' });
    }
});

app.post('/api/dasha', (req, res) => {
    try {
        const { moonLongitude, birthDate } = req.body;
        if (typeof moonLongitude !== 'number' || !birthDate) {
            return res.status(400).json({ error: 'moonLongitude (number) and birthDate (ISO string) are required' });
        }

        const dashaPeriods = calculateVimshottariDasha(moonLongitude, new Date(birthDate));
        res.json(dashaPeriods);
    } catch (err: any) {
        res.status(500).json({ error: err.message || 'Error generating dasha timeline' });
    }
});

app.post('/api/match', (req, res) => {
    try {
        const { person1, person2 } = req.body;
        if (!person1 || !person2) {
            return res.status(400).json({ error: 'person1 and person2 birth details are required' });
        }

        // Generate the intermediate charts in the backend
        const chart1 = calculateChart(person1);
        const chart2 = calculateChart(person2);

        // Core matching logic
        const matchResult = calculateMatch(chart1, chart2);
        res.json(matchResult);
    } catch (err: any) {
        res.status(500).json({ error: err.message || 'Error generating compatibility match' });
    }
});

app.listen(port, () => {
    console.log(`Drishti Backend running at http://localhost:${port}`);
});

