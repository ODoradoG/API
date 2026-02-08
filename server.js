require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const app = express();
const port = process.env.PORT || 3021;

// Middleware per parsejar el cos de les sol·licituds a JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const uri = process.env.MONGO_URI;
console.log("URI: ", uri);

const clientOptions = { };

mongoose.connect(uri, clientOptions)
  .then(() => console.log('Connected to MongoDB: estadis'))
  .catch(err => console.log('Error connecting to MongoDB:', err));

const estadisSchema = new mongoose.Schema({
  nom: { type: String, required: true },
  ciutat: { type: String, required: true },
  pais: { type: String, required: true },
  clubPrincipal: { type: String },
  capacitat: { type: Number },
  anyInauguracio: { type: Number },
  ubicacio: { 
    type: { type: String, enum: ['Point'] },
    coordinates: { type: [Number] }
  }
}, { versionKey: false });

const Estadis = mongoose.model('Estadi', estadisSchema, 'estadis');

/******************************************************** */
/******************************************************** */
/******************************************************** */
/******************************************************** */
/******************************************************** */
/**
 * END POINTS
 */

// Ruta a l'arrel
app.get('/', (req, res) => {
  res.send('Yout API is running!');
});

app.get('/list/:dataini/:datafi', async (req, res) => {
  try {
    const { dataini, datafi } = req.params;
    const anyIni = parseInt(dataini);
    const anyFi = parseInt(datafi);
    const estadis = await Estadis.find({
      $expr: {
        $and: [
          { $gte: [{ $toInt: "$anyInauguracio" }, anyIni] },
          { $lte: [{ $toInt: "$anyInauguracio" }, anyFi] }
        ]
      }
    });

    if (estadis.length === 0) {
      return res.status(404).json({ message: 'No estadis found in this year range' });
    }

    res.status(200).json(estadis);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching estadis', error: err.message });
  }
});

app.get('/list', async (req, res) => {
  try {
    const estadis = await Estadis.find();
    res.status(200).json(estadis);
    console.log("working");
  } catch (err) {
    res.status(500).json({ message: 'Error fetching estadis', error: err.message });
  }
});

app.post('/add', async (req, res) => {
  try {
    const { nom, ciutat, pais, clubPrincipal, capacitat, anyInauguracio, ubicacio } = req.body;
    console.log("CREATING ESTADI...: ", req.body);
    
    const estadi = new Estadis({ 
      nom, 
      ciutat, 
      pais, 
      clubPrincipal, 
      capacitat,
      anyInauguracio: anyInauguracio ? Number(anyInauguracio) : 2000,
      ubicacio: ubicacio || { type: "Point", coordinates: [0.5, 0.5] }
    });

    const savedEstadi = await estadi.save();

    res.status(201).json({ message: 'Estadi added successfully', estadi: savedEstadi });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error adding estadi', error });
  }
});


app.put('/update/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log("UPDATING ESTADI: ", id);
    
    const estadi = await Estadis.findByIdAndUpdate(id, req.body, { new: true });

    res.json({ 
      message: 'Estadi UPDATED',
      estadi: estadi 
    });
  } catch (err) {
    res.status(500).json({ message: 'Error updating estadi', error: err.message });
  }
});

app.delete('/delete/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const estadi = await Estadis.findByIdAndDelete(id);

    console.log("DELETING ESTADI: ", id);
    res.json({ 
      message: 'Estadi DELETED',
      estadi: estadi 
    });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting estadi', error: err.message });
  }
});

/******************************************************** */
/******************************************************** */
/******************************************************** */
/******************************************************** */
/******************************************************** */
// changed
// Inicia el servidor
app.listen(port, '0.0.0.0', () => {
  console.log(`Server is running on http://localhost:${port}`);
});