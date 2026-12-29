# Vehicle Management Web Application (`MT1-LABEXAM`)

Full Stack Development – Node.js Lab Examination implementation using **Node.js**, the built-in **HTTP** and **FS** modules, and **Express.js** with ES Modules (`"type": "module"`).

## Project Structure

```text
MT1-LABEXAM/
|-- package.json
|-- httpServer.js
|-- expressApp.js
|-- public/
|   `-- info.html
|-- screenshots/
|-- .gitignore
`-- README.md
```

## Running the Servers

Install dependencies (already installed if `node_modules/` exists):

```bash
npm install
```

### Part A: Node.js HTTP Server (Port 3000)

```bash
node httpServer.js
```

Expected output:

```text
HTTP Server running at http://localhost:3000
```

Routes:
- `GET /` – Welcome page (HTML)
- `GET /vehicles` – All vehicle records (JSON)
- `GET /about` – Application information (HTML)
- `GET /info` – Static file `public/info.html` served via `fs.readFile()`
- `POST /add-vehicle` – Add a new vehicle record (JSON body)

### Part B: Express.js REST API (Port 4000)

```bash
node expressApp.js
```

Expected output:

```text
Express Server running at http://localhost:4000
```

Endpoints:
- `GET /vehicles` – Retrieve all vehicles
- `GET /vehicles/:id` – Retrieve vehicle by ID
- `POST /vehicles` – Add a new vehicle (`201 Created`)
- `PUT /vehicles/:id` – Update vehicle details
- `DELETE /vehicles/:id` – Delete a vehicle

### Sample `POST` Payload

```json
{
  "id": 4,
  "vehicleName": "Maruti Swift",
  "vehicleNumber": "DL8CAF5030",
  "type": "Hatchback",
  "price": 750000
}
```
