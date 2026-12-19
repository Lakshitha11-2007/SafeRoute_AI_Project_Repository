# SafeRoute AI — Hackathon Prototype

## Project title
**SafeRoute AI: AI-Powered Road Hazard Detection and Smart Safety Alert System**

## What this prototype demonstrates
- A road-hazard reporting interface.
- A sample dashboard with example hazard reports and severity labels.
- Adding a new report locally in the browser.
- Optional photo preview before submitting a report.

## Run locally
1. Extract the ZIP file.
2. Open `src/index.html` in Chrome, Edge, or Firefox.
3. Add a sample hazard report to demonstrate the interface.

No server or installation is required.

## Important scope note
This is a front-end demonstration prototype. It does **not** yet run a trained AI model, connect to live maps, verify reports, notify road authorities, or calculate safe routes. The hackathon proposal describes these as planned development stages. Do not present the current demo as if those capabilities are already implemented.

## Proposed next development stages
1. Build and evaluate an image classifier/object detector for potholes and damaged-road images using a labelled dataset.
2. Add backend storage and user/admin authentication.
3. Add map integration and verified geolocation for reports.
4. Develop a transparent risk score from verified reports, severity, and recency.
5. Test accuracy, false alerts, privacy, and usability.

## Suggested team roles
- Frontend: dashboard and report form.
- AI/ML: dataset preparation and image model.
- Backend: report storage and admin workflow.
- Documentation/presentation: testing, pitch, and demo.

## Demo safety
Use only sample or publicly permitted images. Do not record while driving. This prototype is not an emergency reporting service.
