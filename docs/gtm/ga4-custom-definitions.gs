// docs/gtm/ga4-custom-definitions.gs: registers Språkvind's event parameters in GA4 in one go (Google Apps Script).
// How: script.google.com → New project → paste this → Services (+) → add "Google Analytics Admin API" →
// put your property id below → Run "registerAll" → allow access. Already registered ones are skipped.
// The property id is a number: GA4 → Admin → Property details (top right), e.g. 123456789.
const PROPERTY_ID = '568177609'; // Språkvind's GA4 property

const DIMENSIONS = [
  ['activity', 'Activity', 'Which activity (study_hall, casino, run, market, pet, witness)'],
  ['sub_game', 'Sub game', 'Market: the shop or service'],
  // `lang`, not `language`: GA4 already collects `language` (the browser's), so a custom one never shows up
  ['lang', 'Learning language', 'Language code being learned'],
  ['difficulty', 'Difficulty', 'Witness easy/medium/hard, Pet level_1..level_4'],
  ['word_packs', 'Word packs', 'Pack ids joined with +, smart_mix or surprise'],
  ['game_parameters', 'Game parameters', 'Activity settings, e.g. shop=fruta;hard=on'],
  ['question_count', 'Question count', 'Planned length, or survival / surprise'],
  ['exit_reason', 'Exit reason', 'leave / activity / language'],
  ['from_language', 'From language', 'Language before the switch'],
  ['item', 'Item', 'Store or pet item'],
  ['item_type', 'Item type', 'pet_item / room_colour / room_set'],
  ['setting', 'Setting', 'Which setting changed'],
  ['setting_value', 'Setting value', 'Its new value'],
  ['custom_language', 'Custom language', 'Code of a loaded language file'],
  ['step', 'Welcome step', 'First-visit choice'],
  ['message', 'Error message', 'js_error message'],
  ['source', 'Error source', 'js_error file'],
  ['line', 'Error line', 'js_error line']
];

const METRICS = [
  ['questions_answered', 'Questions answered', 'STANDARD'],
  ['percent_correct', 'Percent correct', 'STANDARD'],
  ['chips_earned_own', 'Chips earned own', 'STANDARD'],
  ['chips_earned_charity', 'Chips earned charity', 'STANDARD'],
  ['chips_won_today', 'Chips won today', 'STANDARD'],
  ['replay_added', 'Words added to replay', 'STANDARD'],
  ['replay_words', 'Replay words', 'STANDARD'],
  ['duration_seconds', 'Duration', 'SECONDS'],
  ['cost', 'Cost in chips', 'STANDARD'],
  ['chips_before', 'Chips before purchase', 'STANDARD'],
  ['score', 'Score', 'STANDARD']
];

function registerAll() {
  const parent = 'properties/' + PROPERTY_ID;
  for (const [p, name, desc] of DIMENSIONS) {
    try {
      AnalyticsAdmin.Properties.CustomDimensions.create(
        { parameterName: p, displayName: name, description: desc, scope: 'EVENT' },
        parent
      );
      Logger.log('dimension added: ' + p);
    } catch (e) {
      Logger.log('dimension skipped: ' + p + ' (' + e.message + ')');
    }
  }
  for (const [p, name, unit] of METRICS) {
    try {
      AnalyticsAdmin.Properties.CustomMetrics.create(
        { parameterName: p, displayName: name, measurementUnit: unit, scope: 'EVENT' },
        parent
      );
      Logger.log('metric added: ' + p);
    } catch (e) {
      Logger.log('metric skipped: ' + p + ' (' + e.message + ')');
    }
  }
}
