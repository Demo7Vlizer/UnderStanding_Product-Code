# Marketplace Local Persistence (Python backend)

This project can persist Marketplace groups into local files using a small Flask server.

## Run the server

Requirements:
- Python 3.9+
- pip

Install dependencies:

```
pip install flask flask-cors
```

Run the server:

```
python server.py
```

The server will:
- Save images to `uploads/`
- Save metadata to `data/marketplace-data.json`
- Serve uploaded images at `http://127.0.0.1:5001/uploads/<filename>`
- Provide APIs:
  - `GET /api/groups` – returns all groups
  - `POST /api/groups/save` – save ONE group payload

## Frontend wiring (high-level)

- When saving a group, POST the current group object (with `images` array including `data` as data URIs) to `/api/groups/save`.
- The server stores images on disk and strips inline `data`, replacing with `fileUrl` that the UI should use when rendering.
- On load, call `GET /api/groups` and replace in-memory `marketplaceGroups` with the response.

If you prefer, we can auto-wire the current `script.js` to these endpoints. Open an issue or ask in chat and we’ll connect the Save/Load buttons to this backend.
