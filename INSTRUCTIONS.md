# Price Comparison App

## Setup & Run

### 1. Backend (Server)
Open a terminal and run:
```bash
cd server
npm install
node server.js
```
The server will start on http://localhost:5000.

### 2. Frontend (Client)
Open a **new** terminal and run:
```bash
cd client
npm install
npm start
```
The app will open at http://localhost:5173.

## Usage
1. Enter a product name (e.g., "iPhone 13").
2. Click **Compare**.
3. See results from Amazon and Flipkart.

## Note
This app uses a placeholder API key for ScraperAPI. 
To make it fully functional for live scraping, replace `YOUR_API_KEY` in `server/server.js` with a valid key from [ScraperAPI](https://www.scraperapi.com/).
