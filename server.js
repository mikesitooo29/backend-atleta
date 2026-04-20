const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('✅ Conectado a MongoDB Atlas'))
    .catch(err => console.error('❌ Error de conexión:', err));

const entrenamientoSchema = new mongoose.Schema({
    texto:   { type: String, required: true },
    km:      { type: Number, required: true },
    minutos: { type: Number, required: true },
    fecha:   { type: Date, default: Date.now }
});

const Entrenamiento = mongoose.model('Entrenamiento', entrenamientoSchema);

app.post('/training', async (req, res) => {
    try {
        const { texto, km, minutos } = req.body;
        if (!texto || km === undefined || minutos === undefined) {
            return res.status(400).json({ error: 'Faltan campos: texto, km, minutos' });
        }
        const nuevo = new Entrenamiento({ texto, km, minutos });
        const guardado = await nuevo.save();
        res.status(201).json(guardado);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/trainings', async (req, res) => {
    try {
        const entrenamientos = await Entrenamiento.find().sort({ fecha: 1 }).lean();
        res.json(entrenamientos);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Servidor corriendo en puerto ${PORT}`));