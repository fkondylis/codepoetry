// Google Apps Script for the shared trip poll backend
// 1. Create a new Google Sheet.
// 2. In the sheet, rename the first sheet to "Responses".
// 3. Open Extensions > Apps Script.
// 4. Paste this code into the script editor and deploy as a Web App.
// 5. Copy the Web App URL into pollApiUrl in script.js.

const SHEET_NAME = 'Responses';
const QUESTION_KEYS = [
  'arrivalTime',
  'wineryInterest',
  'dinnerOption',
  'overnightStay',
  'sundayMorningPlan',
  'lunchPreference',
];
const QUESTION_OPTIONS = {
  arrivalTime: ['Morning', 'Midday', 'Afternoon', 'Evening'],
  wineryInterest: ['Yes', 'No', 'Maybe'],
  dinnerOption: ['Dinner at the house', 'Dinner in town', 'Dinner at a winery', 'Other'],
  overnightStay: ['Yes', 'No', 'Maybe'],
  sundayMorningPlan: ['Bike', 'Run', 'Hang out by the pool', 'Other'],
  lunchPreference: ['Up for anything as long as there is food', 'Veggies only', 'Vegan only', 'Other'],
};

function getSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Timestamp', 'Payload']);
  }

  return sheet;
}

function createDefaultVotes() {
  return Object.fromEntries(
    QUESTION_KEYS.map((question) => [
      question,
      QUESTION_OPTIONS[question].reduce((acc, option) => {
        acc[option] = 0;
        return acc;
      }, {}),
    ])
  );
}

function createDefaultPreferences() {
  return {
    preferredPlaces: [],
    dinnerDetails: [],
    dietaryRestrictions: [],
  };
}

function normalizeVotes(parsed) {
  const defaults = createDefaultVotes();
  const normalized = {};

  QUESTION_KEYS.forEach((question) => {
    const existing = parsed?.[question] || {};
    normalized[question] = { ...defaults[question], ...existing };
  });

  return normalized;
}

function normalizePreferences(parsed) {
  const defaults = createDefaultPreferences();
  const values = parsed || {};
  return {
    ...defaults,
    ...values,
    preferredPlaces: Array.isArray(values.preferredPlaces) ? values.preferredPlaces : [],
    dinnerDetails: Array.isArray(values.dinnerDetails) ? values.dinnerDetails : [],
    dietaryRestrictions: Array.isArray(values.dietaryRestrictions) ? values.dietaryRestrictions : [],
  };
}

function aggregatePayload(payload) {
  const nextVotes = normalizeVotes(payload?.votes || {});
  const nextPreferences = normalizePreferences(payload?.preferences || {});

  return {
    votes: nextVotes,
    preferences: nextPreferences,
  };
}

function buildStateFromRows(rows) {
  const state = {
    votes: createDefaultVotes(),
    preferences: createDefaultPreferences(),
  };

  rows.forEach((row) => {
    const payload = row[1];
    if (!payload) {
      return;
    }

    try {
      const parsed = JSON.parse(payload);
      const aggregated = aggregatePayload(parsed);

      QUESTION_KEYS.forEach((question) => {
        Object.entries(aggregated.votes[question]).forEach(([option, count]) => {
          state.votes[question][option] = (state.votes[question][option] || 0) + count;
        });
      });

      state.preferences.preferredPlaces = state.preferences.preferredPlaces.concat(aggregated.preferences.preferredPlaces || []);
      state.preferences.dinnerDetails = state.preferences.dinnerDetails.concat(aggregated.preferences.dinnerDetails || []);
      state.preferences.dietaryRestrictions = state.preferences.dietaryRestrictions.concat(aggregated.preferences.dietaryRestrictions || []);
    } catch (error) {
      console.warn('Could not parse payload', error);
    }
  });

  return state;
}

function doGet() {
  const sheet = getSheet();
  const rows = sheet.getRange(2, 1, Math.max(sheet.getLastRow() - 1, 0), 2).getDisplayValues();
  const state = buildStateFromRows(rows);

  return ContentService.createTextOutput(JSON.stringify(state)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const sheet = getSheet();
  const payload = JSON.parse(e.postData.contents || '{}');
  const timestamp = new Date().toISOString();

  sheet.appendRow([timestamp, JSON.stringify(payload)]);

  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
