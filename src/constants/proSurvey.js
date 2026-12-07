/**
 * DashBeam Pro survey call-to-action.
 *
 * Set SHOW_PRO_SURVEY to false when the survey closes: the end-of-page popup
 * on the landing page (ProSurveyPopup) and the Downloads page callout
 * (ProSurveyCallout) both render nothing while it is off.
 */
export const SHOW_PRO_SURVEY = true;

const PRO_SURVEY_URL = "https://tally.so/r/jePqO6";

/**
 * Survey link tagged with where it was clicked, so Tally's responses show
 * which placement converts. This query param is the only tracking.
 *
 * @param {"popup" | "downloads"} source
 */
export function proSurveyUrl(source) {
  return `${PRO_SURVEY_URL}?source=${source}`;
}
