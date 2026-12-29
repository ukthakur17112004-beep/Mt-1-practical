import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const PORT = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const infoFilePath = path.join(__dirname, 'public', 'info.html');

// In-memory array of vehicle records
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

const sendResponse = (res, statusCode, contentType, body) => {
  res.writeHead(statusCode, { 'Content-Type': contentType });
  res.end(body);
};

const renderHtmlPage = (title, content) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body {
      margin: 0;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      background-color: #f4f6f9;
      color: #102a43;
      line-height: 1.6;
    }
    main {
      max-inline-size: 720px;
      margin: 3rem auto;
      padding: 2rem;
      background: #ffffff;
      border: 1px solid #d9e2ec;
      border-radius: 10px;
    }
    h1 { margin-block-start: 0; }
    nav ul {
      list-style: none;
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      padding: 0;
      margin: 1.25rem 0 0;
    }
    nav a {
      display: inline-block;
      padding: 0.45rem 0.9rem;
      border-radius: 6px;
      background-color: #1d4ed8;
      color: #ffffff;
      text-decoration: none;
      font-weight: 500;
    }
    nav a:hover, nav a:focus-visible {
      background-color: #1e40af;
    }
  </style>
</head>
<body>
  <main>
    ${content}
    <nav aria-label="Server routes">
      <ul>
        <li><a href="/">Home</a></li>
        <li><a href="/vehicles">Vehicles (JSON)</a></li>
        <li><a href="/about">About</a></li>
        <li><a href="/info">Info Page</a></li>
      </ul>
    </nav>
  </main>
</body>
</html>`;

const validateVehicle = (payload) => {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return 'Request body must be a valid JSON object.';
  }

  const { id, vehicleName, vehicleNumber, type, price } = payload;

  if (
    id === undefined ||
    vehicleName === undefined ||
    vehicleNumber === undefined ||
    type === undefined ||
    price === undefined
  ) {
    return 'Missing required fields: id, vehicleName, vehicleNumber, type, and price are required.';
  }

  if (typeof id !== 'number' || !Number.isInteger(id) || id <= 0) {
    return 'Field "id" must be a positive integer.';
  }

  if (vehicles.some((vehicle) => vehicle.id === id)) {
    return `A vehicle with id ${id} already exists.`;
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

const handleAddVehicle = (req, res) => {
  let body = '';

  req.on('data', (chunk) => {
    body += chunk.toString();
  });

  req.on('end', () => {
    if (!body.trim()) {
      sendResponse(
        res,
        400,
        'application/json',
        JSON.stringify({ error: 'Request body cannot be empty.' })
      );
      return;
    }

    let payload;
    try {
      payload = JSON.parse(body);
    } catch {
      sendResponse(
        res,
        400,
        'application/json',
        JSON.stringify({ error: 'Invalid JSON format.' })
      );
      return;
    }

    const validationError = validateVehicle(payload);
    if (validationError) {
      sendResponse(
        res,
        400,
        'application/json',
        JSON.stringify({ error: validationError })
      );
      return;
    }

    const newVehicle = {
      id: payload.id,
      vehicleName: payload.vehicleName.trim(),
      vehicleNumber: payload.vehicleNumber.trim(),
      type: payload.type.trim(),
      price: payload.price,
    };

    vehicles.push(newVehicle);

    sendResponse(
      res,
      201,
      'application/json',
      JSON.stringify({
        message: 'Vehicle added successfully',
        vehicle: newVehicle,
      })
    );
  });

  req.on('error', () => {
    sendResponse(
      res,
      500,
      'application/json',
      JSON.stringify({ error: 'Error reading request body.' })
    );
  });
};

const server = http.createServer((req, res) => {
  const { pathname } = new URL(req.url || '/', `http://localhost:${PORT}`);
  const method = req.method || 'GET';

  if (method === 'GET' && pathname === '/') {
    const html = renderHtmlPage(
      'Vehicle Management Web Application',
      `<h1>Welcome to the Vehicle Management Web Application</h1>
       <p>This server is built using the built-in Node.js <code>http</code> and <code>fs</code> modules.</p>
       <p>Use the navigation links below to inspect routes or send a <code>POST</code> request to <code>/add-vehicle</code> with a JSON payload.</p>`
    );
    sendResponse(res, 200, 'text/html; charset=utf-8', html);
    return;
  }

  if (method === 'GET' && pathname === '/vehicles') {
    sendResponse(res, 200, 'application/json', JSON.stringify(vehicles, null, 2));
    return;
  }

  if (method === 'GET' && pathname === '/about') {
    const html = renderHtmlPage(
      'About | Vehicle Management Web Application',
      `<h1>About This Application</h1>
       <p>The Vehicle Management Web Application maintains vehicle records in memory using a JavaScript array.</p>
       <ul>
         <li><strong>Part A (Port 3000):</strong> Built-in Node.js HTTP and FS modules (<code>httpServer.js</code>)</li>
         <li><strong>Part B (Port 4000):</strong> Express.js REST API for full CRUD operations (<code>expressApp.js</code>)</li>
       </ul>`
    );
    sendResponse(res, 200, 'text/html; charset=utf-8', html);
    return;
  }

  if (method === 'GET' && pathname === '/info') {
    fs.readFile(infoFilePath, 'utf-8', (err, data) => {
      if (err) {
        sendResponse(
          res,
          500,
          'application/json',
          JSON.stringify({ error: 'Internal Server Error: Unable to read public/info.html.' })
        );
        return;
      }
      sendResponse(res, 200, 'text/html; charset=utf-8', data);
    });
    return;
  }

  if (method === 'POST' && pathname === '/add-vehicle') {
    handleAddVehicle(req, res);
    return;
  }

  sendResponse(
    res,
    404,
    'application/json',
    JSON.stringify({ error: `Route not found: ${method} ${pathname}` })
  );
});

server.listen(PORT, () => {
  console.log(`HTTP Server running at http://localhost:${PORT}`);
});
