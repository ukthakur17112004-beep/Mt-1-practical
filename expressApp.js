import express from 'express';

const app = express();
const PORT = 4000;

// Parse incoming JSON request bodies
app.use(express.json());

// Handle malformed JSON request bodies cleanly
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    res.status(400).json({ error: 'Invalid JSON format.' });
    return;
  }
  next(err);
});

// In-memory array containing sample vehicle records
const vehicles = [
  {
    id: 1,
    vehicleName: 'Hyundai Creta',
    vehicleNumber: 'HR26AB1234',
    type: 'SUV',
    price: 1500000,
  },
  {
    id: 2,
    vehicleName: 'Tata Nexon',
    vehicleNumber: 'MH12CD5678',
    type: 'Compact SUV',
    price: 1100000,
  },
  {
    id: 3,
    vehicleName: 'Honda City',
    vehicleNumber: 'KA01EF9012',
    type: 'Sedan',
    price: 1350000,
  },
];

const parseVehicleId = (idParam) => {
  if (!/^\d+$/.test(idParam)) {
    return null;
  }
  const parsedId = Number(idParam);
  return Number.isSafeInteger(parsedId) && parsedId > 0 ? parsedId : null;
};

const validateVehicleFields = (body, { requireId = true } = {}) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be a valid JSON object.';
  }

  const { id, vehicleName, vehicleNumber, type, price } = body;

  if (requireId) {
    if (id === undefined) {
      return 'Missing required fields: id, vehicleName, vehicleNumber, type, and price are required.';
    }
    if (typeof id !== 'number' || !Number.isInteger(id) || id <= 0) {
      return 'Field "id" must be a positive integer.';
    }
  }

  if (
    vehicleName === undefined ||
    vehicleNumber === undefined ||
    type === undefined ||
    price === undefined
  ) {
    return 'Missing required fields: vehicleName, vehicleNumber, type, and price are required.';
  }

  if (
    typeof vehicleName !== 'string' || !vehicleName.trim() ||
    typeof vehicleNumber !== 'string' || !vehicleNumber.trim() ||
    typeof type !== 'string' || !type.trim()
  ) {
    return 'Fields "vehicleName", "vehicleNumber", and "type" must be non-empty strings.';
  }

  if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) {
    return 'Field "price" must be a positive number.';
  }

  return null;
};

// GET /vehicles - Retrieve all vehicles
app.get('/vehicles', (req, res) => {
  res.status(200).json(vehicles);
});

// GET /vehicles/:id - Retrieve a vehicle by ID
app.get('/vehicles/:id', (req, res) => {
  const vehicleId = parseVehicleId(req.params.id);
  if (vehicleId === null) {
    res.status(400).json({ error: 'Invalid vehicle ID. Must be a positive integer.' });
    return;
  }

  const vehicle = vehicles.find((item) => item.id === vehicleId);
  if (!vehicle) {
    res.status(404).json({ error: `Vehicle with ID ${vehicleId} not found.` });
    return;
  }

  res.status(200).json(vehicle);
});

// POST /vehicles - Add a new vehicle
app.post('/vehicles', (req, res) => {
  const validationError = validateVehicleFields(req.body, { requireId: true });
  if (validationError) {
    res.status(400).json({ error: validationError });
    return;
  }

  const { id, vehicleName, vehicleNumber, type, price } = req.body;

  if (vehicles.some((item) => item.id === id)) {
    res.status(400).json({ error: `Vehicle with ID ${id} already exists.` });
    return;
  }

  const newVehicle = {
    id,
    vehicleName: vehicleName.trim(),
    vehicleNumber: vehicleNumber.trim(),
    type: type.trim(),
    price,
  };

  vehicles.push(newVehicle);

  res.status(201).json({
    message: 'Vehicle added successfully',
    vehicle: newVehicle,
  });
});

// PUT /vehicles/:id - Update vehicle details
app.put('/vehicles/:id', (req, res) => {
  const vehicleId = parseVehicleId(req.params.id);
  if (vehicleId === null) {
    res.status(400).json({ error: 'Invalid vehicle ID. Must be a positive integer.' });
    return;
  }

  const vehicleIndex = vehicles.findIndex((item) => item.id === vehicleId);
  if (vehicleIndex === -1) {
    res.status(404).json({ error: `Vehicle with ID ${vehicleId} not found.` });
    return;
  }

  const validationError = validateVehicleFields(req.body, { requireId: false });
  if (validationError) {
    res.status(400).json({ error: validationError });
    return;
  }

  const { vehicleName, vehicleNumber, type, price } = req.body;
  const updatedVehicle = {
    id: vehicleId,
    vehicleName: vehicleName.trim(),
    vehicleNumber: vehicleNumber.trim(),
    type: type.trim(),
    price,
  };

  vehicles[vehicleIndex] = updatedVehicle;

  res.status(200).json({
    message: 'Vehicle updated successfully',
    vehicle: updatedVehicle,
  });
});

// DELETE /vehicles/:id - Delete a vehicle
app.delete('/vehicles/:id', (req, res) => {
  const vehicleId = parseVehicleId(req.params.id);
  if (vehicleId === null) {
    res.status(400).json({ error: 'Invalid vehicle ID. Must be a positive integer.' });
    return;
  }

  const vehicleIndex = vehicles.findIndex((item) => item.id === vehicleId);
  if (vehicleIndex === -1) {
    res.status(404).json({ error: `Vehicle with ID ${vehicleId} not found.` });
    return;
  }

  const [deletedVehicle] = vehicles.splice(vehicleIndex, 1);

  res.status(200).json({
    message: 'Vehicle deleted successfully',
    vehicle: deletedVehicle,
  });
});

// Handle invalid routes (Express 5 compatible fallback middleware)
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
