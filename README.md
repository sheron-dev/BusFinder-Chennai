# BusFinder-Chennai
BusFinder Chennai
A Chennai Metropolitan Transport Corporation (MTC) bus-information and journey-planning web application. BusFinder helps people search bus routes and stops, inspect scheduled trip information, discover nearby stops, plan direct or one-transfer journeys, and ask travel questions through an AI chat assistant powered by Google Gemini.
Data notice: BusFinder is an independent project and is not affiliated with MTC or any government organisation. It uses an unofficial GTFS feed. Timetable records are not live GPS data, may be incomplete or outdated, and have not been independently verified against current MTC operations. Confirm important travel details before departure.

Contents
- Features
- Technology
- Project structure
- Requirements
- Setup
- Run the application
- How to use BusFinder
- AI chat assistant
- Backend API
- GTFS dataset
- Build and preview
- Troubleshooting
- Security
- Current limitations
Features
Bus and stop discovery
- Search bus stops by stop name or stop ID.
- Search route entries by bus number or route name/destination.
- Browse the route directory and inspect route details.
- Open a stop to view route associations and timetable records available for that stop.
- Find nearby stops using browser location permission. Location access is optional; manual search still works.
- Includes spelling normalisation for common stop-name variations, such as Sholinganallur / Shozhinganallur.
Journey planning
- Select a boarding stop and destination from the stop suggestions.
- Search for direct scheduled journeys.
- Search for a supported journey involving one transfer when a direct option is not found.
- Inspect departure/arrival times, journey duration, transfer details, and stop sequences where returned by the dataset.
- Swap the selected origin and destination.
Night-bus directory
- Browse route entries identified by the backend as having scheduled night-service trips in the loaded feed.
- Night-service classification is based on timetable records, not live operating status.
BusFinder AI chat
- Ask travel questions in natural language, including English, Tamil, or Tanglish.
- Ask about routes, stops, scheduled services, and journeys.
- Ask follow-up questions within the current chat session.
- Gemini interprets the question; the backend retrieves relevant route and timetable evidence from the local GTFS data and journey-planning logic.
- The assistant is instructed not to invent route numbers, bus stops, scheduled departures, fares, delays, or live locations.
Technology
- Frontend: React, Vite, JavaScript, CSS
- Backend: Node.js and Express
- Bus data: GTFS files read from mtc-gtfs.zip
- GTFS parsing: adm-zip and csv-parse
- AI chat: Google Gemini using the @google/genai SDK
- Configuration: environment variables loaded by dotenv
Project structure
The main files and folders are organised approximately as follows:
chenai-bus-finder/
├── public/                  # Public static assets
├── src/
│   ├── assets/              # Frontend images and assets
│   ├── App.jsx              # Main React application and API integration
│   ├── App.css              # Main application and chat styling
│   ├── ChatWidget.jsx       # Floating BusFinder AI chat interface
│   ├── index.css            # Global styles
│   └── main.jsx             # React entry point
├── mtc-gtfs.zip             # GTFS dataset required by the backend
├── server.cjs               # Express API and GTFS loading/search logic
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── eslint.config.js
├── .env                     # Local secrets; create this yourself; do not commit
└── .gitignore
Some asset filenames may differ depending on the current project version. Keep mtc-gtfs.zip in the project root, in the same folder as server.cjs.
Requirements
Install the following before setting up the project:
1. Node.js 22 LTS (Node.js 22.12 or newer is recommended for the Vite version used by this project).
2. npm, which is installed with Node.js.
3. VS Code or another code editor.
4. An internet connection for installing npm packages and using the Gemini API.
5. A Google Gemini API key for the AI chat feature. Create one in Google AI Studio.
Check that Node.js and npm are installed:
node --version
npm --version
Setup
1. Get the project files
Clone the GitHub repository, or download the repository ZIP and extract it. Then open the extracted project folder in VS Code.

To clone using Git:
git clone <YOUR-GITHUB-REPOSITORY-URL>
cd chenai-bus-finder
Replace <YOUR-GITHUB-REPOSITORY-URL> with the repository URL. The folder name may differ if you named the repository differently.
2. Check the GTFS dataset
Make sure mtc-gtfs.zip exists in the project root beside server.cjs. The backend reads the GTFS files directly from this ZIP; do not move it into src/.
3. Install dependencies
Open a terminal in the project root (the folder containing package.json) and run:
npm install
This installs the frontend and backend packages. It creates the node_modules/ folder locally. node_modules/ should not be committed to GitHub.
4. Configure the Gemini API key
Create a file named .env in the project root, beside server.cjs and package.json.

Add the following settings:
GEMINI_API_KEY=PASTE_YOUR_GEMINI_API_KEY_HERE
GEMINI_MODEL=gemini-3.5-flash-lite
Replace PASTE_YOUR_GEMINI_API_KEY_HERE with your own key from Google AI Studio. Do not include the placeholder text. Keep the model setting as shown unless you intentionally configure another model that is available to your API project.

Important: .env must be in the project root, not inside src/. Never put the API key in React code or in a VITE_ variable. The backend reads the key from the server environment.
5. Keep secrets out of Git
The .gitignore file should include at least:
node_modules/
dist/
.env
.env.*
!.env.example
Do not commit or publish .env. Each person setting up their own local copy should create their own .env file. If a project owner intentionally shares an API key with a collaborator, share it privately rather than placing it in the repository.
Run the application
The frontend and backend run as two separate processes. Start each one in its own VS Code terminal.
Terminal 1 — Start the backend
From the project root, run:
node server.cjs
The backend loads the GTFS dataset and should print messages similar to:
Opening Chennai MTC GTFS ZIP...
Dataset loaded successfully.
Routes: ...; stops: ...; trips: ...
Stop-time rows: ...; indexed: ...; skipped: ...
Chennai Bus Finder API listening at http://localhost:3001
Health check: http://localhost:3001/api/health
Keep this terminal open while using the website. If the dataset fails to load, check that mtc-gtfs.zip is present beside server.cjs.
Terminal 2 — Start the frontend
Open a second terminal in the same project folder and run:
npm run dev
Vite will show a local URL, usually:
http://localhost:5173
Open the displayed URL in a browser. Keep both terminals running. The frontend uses the backend at http://localhost:3001/api by default.
Check the backend health
Open this URL in your browser:
http://localhost:3001/api/health
A successful response includes "ok": true and dataset counts.
How to use BusFinder
Search for a bus stop
1. Open the home page or choose Bus stops.
2. Enter part of a stop name or stop ID.
3. Select a matching stop to see its available route and scheduled-trip information.
4. Use Find near me to sort nearby stops by distance. Your browser may ask for location permission. You can deny permission and continue using manual search.
Search for a route
1. Choose All routes or the route search on the home page.
2. Enter a bus number or destination/route-name text.
3. Select a route entry to inspect its details and available scheduled trips.
4. Select a scheduled trip to view its stop sequence.
The feed can contain multiple route entries/variants with the same public route number, so the directory count is a count of feed entries, not necessarily unique bus numbers.
Plan a journey
1. Open Plan a journey.
2. Enter the starting stop and choose a result from the suggestions.
3. Enter the destination and choose a result from the suggestions.
4. Select Find buses.
5. Review direct options or, when available, one-transfer itineraries.
6. Select View stops to inspect the trip's stop sequence.
Typing a stop name is not enough; choose the stop from the suggestion list so the planner has its stop ID. If no result is found, try another spelling or a nearby stop. The planner currently does not include walking directions between nearby stop IDs or journeys requiring more than one transfer.
Use BusFinder AI
1. Click the floating Ask BusFinder AI chat button.
2. Type a natural-language question, for example:
   - Tambaram to Guindy
   - How can I go from Velachery to T. Nagar?
   - Which buses serve T. Nagar?
   - Are there night buses?
3. Press Enter or the send button.
4. Continue with a follow-up question in the same chat panel. Use the new-conversation control to clear the current conversation.
The chat requires the backend to be running, a valid Gemini API key in .env, internet access, and available Gemini API quota/model capacity. Chat messages are held in the chat component's browser state; this project version does not save conversations to a database.
AI chat assistant
Request flow
User's question
      |
      v
React ChatWidget
      |
      v
POST /api/chat on the Express backend
      |
      v
Backend interprets the request and retrieves GTFS evidence
      |
      v
Google Gemini generates a conversational explanation
      |
      v
ChatWidget displays the response
The backend is the source of truth for route, stop, bus-number, and timetable facts. Gemini is used to understand the user's language and explain the retrieved information. This reduces the risk of presenting model-generated guesses as actual MTC timetable information, but does not make the underlying dataset authoritative or guarantee that every AI answer will be perfect.
Gemini API configuration
- GEMINI_API_KEY: required secret API key.
- GEMINI_MODEL: model name used by the backend. The working local configuration documented for this project is gemini-3.5-flash-lite.
Gemini availability, rate limits, quotas, pricing, and model access are controlled by Google and may change. Check the current Gemini API documentation and Google AI Studio if requests fail or limits are reached. A 429 or 503 response can indicate a quota/rate limit or temporary model availability issue. Retry after a short delay and check the API project limits; changing the API key alone does not reset project-level quota.
Backend API
The Express server exposes these application endpoints on http://localhost:3001 by default:
Method	Endpoint	Purpose
GET	/api/health	Backend status, dataset counts, and feed notice
GET	/api/stops?search=<text>&limit=<n>&offset=<n>	Search and paginate stops
GET	/api/stops?lat=<lat>&lon=<lon>&limit=<n>	Return nearby stops sorted by distance
GET	/api/stops/:stopId/buses?limit=<n>	Return scheduled bus records for a stop
GET	/api/routes?search=<text>&category=<all|night|frequent>&limit=<n>&offset=<n>	Search and paginate route entries
GET	/api/routes/:routeId	Route details and scheduled journeys
GET	/api/plan?fromStopId=<id>&toStopId=<id>&limit=<n>	Search direct or supported one-transfer journeys
GET	/api/trips/:tripId/stops	Return a trip's stop sequence
POST	/api/chat	Send a natural-language question to BusFinder AI
The chat endpoint accepts JSON with a message string and an optional history array. Do not call the Gemini API directly from the browser; send chat requests through the backend so the API key remains server-side.
GTFS dataset
The backend expects a ZIP file named mtc-gtfs.zip in the project root. It reads GTFS files such as routes.txt, stops.txt, trips.txt, calendar.txt, and stop_times.txt from inside the archive.

The previously loaded feed contained approximately:
- 4,611 route records
- 5,580 stop records
- 47,047 trips
- 1,360,443 stop-time rows indexed
These are feed-record counts from the loaded dataset, not counts of unique route numbers, currently operating buses, or live vehicles. The previously inspected feed did not include calendar_dates.txt; service exceptions may therefore not be represented. The values can change if the dataset ZIP is updated.
Build and preview
Create a production frontend build:
npm run build
Preview the generated frontend build locally:
npm run preview
The preview command serves the built frontend, usually at http://localhost:4173. The Express backend must still be started separately with node server.cjs; npm run preview does not start the API server.

Run the project's lint script with:
npm run lint
Troubleshooting
The website says the bus-data API is offline
- Make sure node server.cjs is running in a terminal.
- Check that the terminal says the API is listening on port 3001.
- Open http://localhost:3001/api/health to check the backend.
- If you changed the port or frontend API URL, check the relevant environment configuration.
The backend cannot find mtc-gtfs.zip
- Put mtc-gtfs.zip in the project root beside server.cjs.
- Check that the filename is exactly mtc-gtfs.zip.
- Make sure the ZIP is not corrupted and contains the required GTFS text files.
The chatbot says Gemini is not configured
- Check that .env is in the project root beside server.cjs.
- Confirm that it contains GEMINI_API_KEY=... with a valid key.
- Do not put .env inside src/.
- Stop the backend with Ctrl+C and restart it using node server.cjs after editing .env.
Gemini returns 429, 503, or another provider error
- Check the API key and model name.
- Check internet access and the current Gemini API service status, rate limits, quota, and billing settings.
- Wait briefly and retry for temporary overload or rate-limit errors.
- Do not assume creating a second key in the same Google Cloud project will reset project-level quota.
npm install fails
- Confirm Node.js and npm are installed (node --version, npm --version).
- Run npm install from the folder containing package.json.
- Check your internet connection and retry.
- If a previous install was interrupted, close running Node processes and run npm install again.
A stop or journey cannot be found
- Select a stop from the autocomplete suggestions rather than only typing its name.
- Try a shorter search term or an alternate spelling.
- The unofficial feed may not contain the requested stop, trip, or service pattern.
Security
- Never commit .env, API keys, passwords, or private credentials.
- Keep API keys on the backend. Never add them to React files or VITE_* variables.
- Do not publish a ZIP containing .env to GitHub or another public file host.
- If an API key is accidentally committed or shared publicly, revoke it and create a replacement immediately.
- Before making the service public, add suitable authentication or abuse controls, request limits, monitoring, and cost controls. A local-development API is not automatically production-hardened.
Current limitations
- Timetable data is from an unofficial GTFS feed and may be incomplete, stale, or inconsistent with current MTC operations.
- The application does not provide live GPS locations, live traffic, delay predictions, or guaranteed real-time arrival information.
- The journey planner currently searches direct and supported one-transfer options; it does not provide full multi-transfer optimisation or walking directions between stops.
- The night-bus directory is based on schedule records in the feed, not a real-time confirmation that a bus is operating now.
- Availability of AI chat depends on the Gemini API, network connectivity, model access, and API quota.
- Chat history is temporary in the current browser session and is not stored in a database.
License and attribution
Add a project license before redistributing the source code if you intend to grant reuse rights. Retain any attribution or usage conditions supplied with the GTFS data source. The BusFinder application is an independent project and is not an official MTC service.
