const form = document.getElementById('poll-form');
const resultsCard = document.getElementById('results-card');
const resultsList = document.getElementById('results-list');
const preferredPlaceInput = document.getElementById('preferred-place');
const dinnerDetailInput = document.getElementById('dinner-detail');
const dietaryRestrictionsInput = document.getElementById('dietary-restrictions');
const storageKey = 'tripPollVotesV2';

const questionDefinitions = {
  arrivalTime: ['Morning', 'Midday', 'Afternoon', 'Evening'],
  wineryInterest: ['Yes', 'No', 'Maybe'],
  dinnerOption: ['Dinner at the house', 'Dinner in town', 'Dinner at a winery', 'Other'],
  overnightStay: ['Yes', 'No', 'Maybe'],
  sundayMorningPlan: ['Bike', 'Run', 'Hang out by the pool', 'Other'],
  lunchPreference: ['Up for anything as long as there is food', 'Veggies only', 'Vegan only', 'Other'],
};

const questionTitles = {
  arrivalTime: 'Arrival time',
  wineryInterest: 'Winery/brewery interest',
  dinnerOption: 'Dinner option',
  overnightStay: 'Overnight stay',
  sundayMorningPlan: 'Sunday morning plan',
  lunchPreference: 'Lunch preference',
};

const votes = loadVotes();
const preferences = loadPreferences();
renderResults();

function createDefaultVotes() {
  return Object.fromEntries(
    Object.entries(questionDefinitions).map(([question, options]) => [
      question,
      options.reduce((acc, option) => {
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

  return Object.entries(defaults).reduce((acc, [question, counts]) => {
    const existing = parsed?.[question];
    acc[question] = existing && typeof existing === 'object' && !Array.isArray(existing)
      ? { ...counts, ...existing }
      : counts;
    return acc;
  }, {});
}

function loadVotes() {
  try {
    const stored = localStorage.getItem(storageKey);
    if (!stored) {
      return createDefaultVotes();
    }
    const parsed = JSON.parse(stored);
    return normalizeVotes(parsed);
  } catch (error) {
    console.warn('Could not load saved votes:', error);
    return createDefaultVotes();
  }
}

function loadPreferences() {
  try {
    const stored = localStorage.getItem(`${storageKey}-preferences`);
    if (!stored) {
      return createDefaultPreferences();
    }
    const parsed = JSON.parse(stored);
    return {
      ...createDefaultPreferences(),
      ...parsed,
      preferredPlaces: Array.isArray(parsed?.preferredPlaces) ? parsed.preferredPlaces : [],
      dinnerDetails: Array.isArray(parsed?.dinnerDetails) ? parsed.dinnerDetails : [],
      dietaryRestrictions: Array.isArray(parsed?.dietaryRestrictions) ? parsed.dietaryRestrictions : [],
    };
  } catch (error) {
    console.warn('Could not load saved preferences:', error);
    return createDefaultPreferences();
  }
}

function saveVotes() {
  localStorage.setItem(storageKey, JSON.stringify(votes));
}

function savePreferences() {
  localStorage.setItem(`${storageKey}-preferences`, JSON.stringify(preferences));
}

function getQuestionTotal(question) {
  return Object.values(votes[question]).reduce((sum, count) => sum + count, 0);
}

function hasAnyVotes() {
  return Object.values(votes).some((questionVotes) =>
    Object.values(questionVotes).some((count) => count > 0)
  ) || preferences.preferredPlaces.length > 0 || preferences.dinnerDetails.length > 0 || preferences.dietaryRestrictions.length > 0;
}

function renderResults() {
  resultsList.innerHTML = '';

  Object.entries(votes).forEach(([question, counts]) => {
    const total = getQuestionTotal(question);
    const section = document.createElement('div');
    section.className = 'result-section';

    const title = questionTitles[question] || question;
    section.innerHTML = `<h3>${title}</h3>`;

    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);

    sorted.forEach(([label, count]) => {
      const percent = total === 0 ? 0 : Math.round((count / total) * 100);
      const item = document.createElement('div');
      item.className = 'result-item';

      item.innerHTML = `
        <div class="result-label">
          <span>${label}</span>
          <span>${count} vote${count === 1 ? '' : 's'} (${percent}%)</span>
        </div>
        <div class="result-bar">
          <div class="result-fill" style="width: ${percent}%;"></div>
        </div>
      `;

      section.appendChild(item);
    });

    resultsList.appendChild(section);
  });

  if (preferences.preferredPlaces.length > 0) {
    const preferredSection = document.createElement('div');
    preferredSection.className = 'result-section';
    preferredSection.innerHTML = `
      <h3>Preferred winery/brewery</h3>
      <ul class="preference-list">
        ${preferences.preferredPlaces.map((place) => `<li>${place}</li>`).join('')}
      </ul>
    `;
    resultsList.appendChild(preferredSection);
  }

  if (preferences.dinnerDetails.length > 0) {
    const dinnerSection = document.createElement('div');
    dinnerSection.className = 'result-section';
    dinnerSection.innerHTML = `
      <h3>Dinner details</h3>
      <ul class="preference-list">
        ${preferences.dinnerDetails.map((detail) => `<li>${detail}</li>`).join('')}
      </ul>
    `;
    resultsList.appendChild(dinnerSection);
  }

  if (preferences.dietaryRestrictions.length > 0) {
    const dietarySection = document.createElement('div');
    dietarySection.className = 'result-section';
    dietarySection.innerHTML = `
      <h3>Dietary restrictions</h3>
      <ul class="preference-list">
        ${preferences.dietaryRestrictions.map((detail) => `<li>${detail}</li>`).join('')}
      </ul>
    `;
    resultsList.appendChild(dietarySection);
  }

  resultsCard.classList.toggle('hidden', !hasAnyVotes());
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  votes.arrivalTime[form.arrivalTime.value] = (votes.arrivalTime[form.arrivalTime.value] || 0) + 1;
  votes.wineryInterest[form.wineryInterest.value] = (votes.wineryInterest[form.wineryInterest.value] || 0) + 1;
  votes.dinnerOption[form.dinnerOption.value] = (votes.dinnerOption[form.dinnerOption.value] || 0) + 1;
  votes.overnightStay[form.overnightStay.value] = (votes.overnightStay[form.overnightStay.value] || 0) + 1;
  votes.sundayMorningPlan[form.sundayMorningPlan.value] = (votes.sundayMorningPlan[form.sundayMorningPlan.value] || 0) + 1;
  votes.lunchPreference[form.lunchPreference.value] = (votes.lunchPreference[form.lunchPreference.value] || 0) + 1;

  const trimmedPlace = preferredPlaceInput.value.trim();
  if (trimmedPlace) {
    preferences.preferredPlaces.push(trimmedPlace);
  }

  const trimmedDinnerDetail = dinnerDetailInput.value.trim();
  if (trimmedDinnerDetail) {
    preferences.dinnerDetails.push(trimmedDinnerDetail);
  }

  const trimmedRestrictions = dietaryRestrictionsInput.value.trim();
  if (trimmedRestrictions) {
    preferences.dietaryRestrictions.push(trimmedRestrictions);
  }

  saveVotes();
  savePreferences();
  renderResults();
  form.reset();
});

