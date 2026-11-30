# Geo Sync

Share a map with people in the same session. One **Tracker** pans and zooms, and every **Viewer** follows that map center and zoom level. The coordinates shown are the center of the map, so participants can use Geo Sync without sharing their device location.

![Geo Sync join screen with a session ID field, Tracker and Viewer roles, and a topographic illustration](docs/images/join-session.webp)

[Open the hosted client](https://geo-sync-gray.vercel.app/) · [Backend endpoint](https://geo-sync.onrender.com)

## Try a session

1. Enter a session ID, choose **Tracker**, and select **Join session**.
2. On a second device or in another tab, enter the same ID and join as a **Viewer**.
3. Pan or zoom on the tracker’s map. The viewer’s map follows, and the position panel shows latitude, longitude, zoom, and connection status.

Each session accepts one tracker. Viewers can join before the tracker arrives or after the map has already moved. A late viewer receives the current position immediately. After a temporary disconnect, the client attempts to rejoin the same session.

## Run locally

Use Node.js 22.12 or later and npm. Run these commands from the repository root:

```sh
npm --prefix server ci
npm --prefix client ci
```

Copy `client/.env.example` to `client/.env`. The local settings are:

```dotenv
VITE_SOCKET_URL=http://localhost:5000
VITE_MAP_PROVIDER=leaflet
```

Start the backend in one terminal:

```sh
npm --prefix server run dev
```

Start the client in a second terminal and open the URL Vite prints, usually [localhost:5173](http://localhost:5173/).

```sh
npm --prefix client run dev
```

## How synchronization works

The React client uses Leaflet to display OpenStreetMap tiles. Focusing a field on the join form starts loading the map library in the background. When you select Join, the browser starts displaying the map and requesting visible tiles while the server confirms room membership. Position sharing starts after confirmation.

During a pan or zoom, the tracker sends updates at most about once every 60 milliseconds. When movement ends, it sends the final position reliably. The Socket.IO server keeps the latest position for each active tracker and sends it to viewers in that room. Session state is held in memory.

## Checks and deployment

Run the client checks from the repository root:

```sh
npm --prefix client run lint
npm --prefix client run build
```

| Service | Root directory | Build command | Start or output |
| --- | --- | --- | --- |
| Express and Socket.IO backend on Render | `server` | `npm ci` | `node src/server.js` |
| Vite frontend on Vercel | `client` | `npm run build` | `dist` |

Set `VITE_SOCKET_URL` to your deployed backend URL before building the frontend. The server listens on port 5000 and currently accepts Socket.IO connections from any origin. For a restricted deployment, configure the allowed frontend origin in [server.js](server/src/server.js).
