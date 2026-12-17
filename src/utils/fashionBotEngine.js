import { runMLInference } from './voguebotMLEngine.js';

export function generateStylistResponse(userInput, preferences = {}, userImage = null, sessionContext = {}) {
  return runMLInference(userInput, preferences, userImage, sessionContext);
}
