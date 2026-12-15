/* ============================================================================
 * RoadSense V2 — Public Questionnaire Loader
 * Loads the 30 workplace scenarios from data/questionnaire.json.
 * Scoring metadata is intentionally kept separate in data/scoring-key.json.
 * ============================================================================ */

(function (root) {
  'use strict';

  let cachedQuestionnaire = null;

  async function loadQuestionnaire() {
    if (cachedQuestionnaire) return cachedQuestionnaire;

    const response = await fetch('data/questionnaire.json', { cache: 'no-cache' });
    if (!response.ok) {
      throw new Error('Failed to load questionnaire data (HTTP ' + response.status + ').');
    }
    const data = await response.json();
    if (!data || !Array.isArray(data.questions) || data.questions.length !== 30) {
      throw new Error('Questionnaire dataset is incomplete or invalid.');
    }
    cachedQuestionnaire = data;
    return data;
  }

  function getCached() {
    return cachedQuestionnaire;
  }

  root.RoadSenseQuestionnaire = {
    load: loadQuestionnaire,
    getCached: getCached
  };
})(typeof window !== 'undefined' ? window : globalThis);
