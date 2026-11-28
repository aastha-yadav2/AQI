import {
  ActionItem,
  DailyPlanResponse,
  EnvironmentalContext,
  IndoorAssessmentRequest,
  IndoorRecommendationsResponse,
  UserProfile,
  WhatIfRequest,
  WhatIfResponse,
} from '../types/schemas.js';

export interface SafetyTier {
  level: 'low' | 'moderate' | 'elevated' | 'high' | 'unavailable';
  sensitiveMember: boolean;
  lowWind: boolean;
  bestOutdoorWindow: string;
}

export function evaluateDeterministicSafety(
  env: EnvironmentalContext,
  profile: UserProfile
): SafetyTier {
  const aqi = env.aqi;
  const sensitiveMember =
    profile.hasChildren ||
    profile.hasElderly ||
    profile.respiratorySensitivity === 'mild' ||
    profile.respiratorySensitivity === 'sensitive';

  const wind = env.weather.windSpeedKmh ?? 10;
  const lowWind = wind < 8;

  // Find lowest AQI window from hourly data if available
  let bestOutdoorWindow = 'Mid-afternoon (13:00–16:00) when dispersion is typically stronger';
  const validHourly = env.hourly.filter((h) => h.aqi !== null);
  if (validHourly.length > 0) {
    const sorted = [...validHourly].sort((a, b) => (a.aqi ?? 999) - (b.aqi ?? 999));
    const best = sorted[0];
    bestOutdoorWindow = `Around ${best.label} (forecast AQI ~${best.aqi})`;
  }

  if (aqi === null) {
    return { level: 'unavailable', sensitiveMember, lowWind, bestOutdoorWindow };
  }
  if (aqi <= 50) {
    return { level: 'low', sensitiveMember, lowWind, bestOutdoorWindow };
  }
  if (aqi <= 100) {
    return {
      level: sensitiveMember ? 'elevated' : 'moderate',
      sensitiveMember,
      lowWind,
      bestOutdoorWindow,
    };
  }
  if (aqi <= 150) {
    return { level: 'elevated', sensitiveMember, lowWind, bestOutdoorWindow };
  }
  return { level: 'high', sensitiveMember, lowWind, bestOutdoorWindow };
}

export function buildDeterministicDailyPlan(
  env: EnvironmentalContext,
  profile: UserProfile
): DailyPlanResponse {
  const safety = evaluateDeterministicSafety(env, profile);
  const aqiText = env.aqi !== null ? `AQI ${env.aqi} (${env.aqiCategory})` : 'AQI unavailable';
  const windText =
    env.weather.windSpeedKmh !== null ? `${env.weather.windSpeedKmh} km/h wind` : 'wind data unavailable';
  const primaryActivity = profile.outdoorActivities[0] || 'outdoor exercise';

  const activityPlanner: ActionItem[] = [];
  const commutePlanner: ActionItem[] = [];
  const errandPlanner: ActionItem[] = [];
  const homeEnvironment: ActionItem[] = [];

  if (safety.level === 'high') {
    activityPlanner.push({
      id: 'act-move-indoor',
      category: 'CHANGE',
      action: `Move ${primaryActivity.toLowerCase()} indoors or switch to low-intensity mobility at home.`,
      reason: `${aqiText} with ${windText} increases inhaled particulate load during heavy breathing.`,
      priority: 'high',
      sourceType: 'rules_based',
      domain: 'activity',
    });
    activityPlanner.push({
      id: 'act-avoid-prolonged',
      category: 'AVOID',
      action: 'Avoid prolonged outdoor exertion, especially near traffic corridors or during evening inversion.',
      reason: 'High particulate levels linger near ground level when wind dispersion is weak.',
      priority: 'high',
      sourceType: 'rules_based',
      domain: 'activity',
    });
    commutePlanner.push({
      id: 'com-closed-cabin',
      category: 'CHANGE',
      action:
        profile.preferredTransport === 'cycling' || profile.preferredTransport === 'walking'
          ? 'Switch today’s walking/cycling commute to public or shared enclosed transit if feasible.'
          : 'Keep windows closed in transit and choose routes away from congested arterial roads.',
      reason: 'Reducing breathing rate and roadside exposure lowers peak commute intake.',
      priority: 'high',
      sourceType: 'environmentally_informed',
      domain: 'commute',
    });
    errandPlanner.push({
      id: 'err-consolidate',
      category: 'CHANGE',
      action: `Consolidate outdoor errands into one short trip (${safety.bestOutdoorWindow}).`,
      reason: 'Combining stops minimizes total time spent in elevated outdoor particulates.',
      priority: 'medium',
      sourceType: 'environmentally_informed',
      domain: 'errand',
    });
    homeEnvironment.push({
      id: 'hom-keep-closed',
      category: 'AVOID',
      action: 'Keep exterior windows closed during peak outdoor pollution hours; rely on wet mopping instead of dry sweeping.',
      reason: `Outdoor ${aqiText} is higher than typical indoor baseline when combustion sources are controlled.`,
      priority: 'high',
      sourceType: 'rules_based',
      domain: 'home',
    });
    homeEnvironment.push({
      id: 'hom-keep-indoor',
      category: 'KEEP',
      action: profile.hasAirPurifier
        ? 'Keep your indoor routines going and run your air purifier on medium in the main living/sleeping room.'
        : 'Continue normal indoor work/study while running your kitchen exhaust fan during cooking.',
      reason: 'Controlling indoor combustion and dust keeps indoor exposure lower without extra cost.',
      priority: 'medium',
      sourceType: 'rules_based',
      domain: 'home',
    });
  } else if (safety.level === 'elevated') {
    activityPlanner.push({
      id: 'act-shift-timing',
      category: 'CHANGE',
      action: `Shift ${primaryActivity.toLowerCase()} to ${safety.bestOutdoorWindow} and reduce high-intensity intervals by 25–30%.`,
      reason: `${aqiText} warrants moderating sustained exertion${safety.sensitiveMember ? ', especially with sensitive household members' : ''}.`,
      priority: 'high',
      sourceType: 'rules_based',
      domain: 'activity',
    });
    activityPlanner.push({
      id: 'act-avoid-rush-roadside',
      category: 'AVOID',
      action: 'Avoid exercising beside busy roads during morning (08:00–10:00) and evening (18:00–21:00) traffic peaks.',
      reason: 'Traffic NO2 and PM2.5 concentrate within 100 meters of congested roads.',
      priority: 'medium',
      sourceType: 'environmentally_informed',
      domain: 'activity',
    });
    commutePlanner.push({
      id: 'com-route-shift',
      category: 'CHANGE',
      action: 'Choose quieter side streets or covered transit stops instead of idling at busy intersections.',
      reason: 'Lower roadside exhaust concentration reduces short-term exposure during your commute.',
      priority: 'medium',
      sourceType: 'environmentally_informed',
      domain: 'commute',
    });
    errandPlanner.push({
      id: 'err-midday-window',
      category: 'KEEP',
      action: `Keep essential errands on your schedule, ideally timed around ${safety.bestOutdoorWindow}.`,
      reason: 'Short errands during better dispersion windows carry lower exposure.',
      priority: 'low',
      sourceType: 'environmentally_informed',
      domain: 'errand',
    });
    homeEnvironment.push({
      id: 'hom-timed-vent',
      category: 'CHANGE',
      action: `Ventilate briefly for 15–20 minutes only during ${safety.bestOutdoorWindow}, then close windows.`,
      reason: 'Brief timed ventilation refreshes indoor air without letting peak evening haze build up.',
      priority: 'medium',
      sourceType: 'environmentally_informed',
      domain: 'home',
    });
  } else {
    activityPlanner.push({
      id: 'act-keep-outdoor',
      category: 'KEEP',
      action: `Keep your planned ${primaryActivity.toLowerCase()} outdoors today — conditions are favorable.`,
      reason: `${aqiText} and ${windText} support normal outdoor activity.`,
      priority: 'low',
      sourceType: 'rules_based',
      domain: 'activity',
    });
    commutePlanner.push({
      id: 'com-keep-active',
      category: 'KEEP',
      action: 'Keep active or low-emission commuting (walking, cycling, or public transit) as planned.',
      reason: 'Current air quality supports regular outdoor commuting.',
      priority: 'low',
      sourceType: 'environmentally_informed',
      domain: 'commute',
    });
    errandPlanner.push({
      id: 'err-keep-errands',
      category: 'KEEP',
      action: 'Proceed with outdoor errands and market visits at your preferred time.',
      reason: `${aqiText} poses minimal restriction for routine errands.`,
      priority: 'low',
      sourceType: 'environmentally_informed',
      domain: 'errand',
    });
    homeEnvironment.push({
      id: 'hom-cross-vent',
      category: 'KEEP',
      action: 'Open opposite windows for 20–30 minutes to cross-ventilate living spaces and clear indoor cooking humidity.',
      reason: 'Cleaner outdoor air helps dilute indoor dust and cooking byproducts.',
      priority: 'medium',
      sourceType: 'rules_based',
      domain: 'home',
    });
  }

  if (profile.hasChildren && safety.level !== 'low') {
    activityPlanner.push({
      id: 'act-children-guidance',
      category: safety.level === 'high' ? 'AVOID' : 'CHANGE',
      action:
        safety.level === 'high'
          ? 'Avoid prolonged outdoor playground time for children today; set up active indoor play.'
          : 'Limit children’s vigorous outdoor play to 30–45 minutes in green areas away from traffic.',
      reason: 'Children breathe faster per kilogram of body weight and are more sensitive to particulates.',
      priority: 'high',
      sourceType: 'rules_based',
      domain: 'activity',
    });
  }

  const actions = [...activityPlanner, ...commutePlanner, ...errandPlanner, ...homeEnvironment];

  const summary =
    safety.level === 'high'
      ? `Outdoor conditions (${aqiText}) make extended outdoor exertion less desirable today. Shift vigorous workouts indoors, consolidate errands, and keep indoor air clean without relying on expensive gear.`
      : safety.level === 'elevated'
        ? `Air quality is ${aqiText}. You don't need to cancel your day—adjust timing toward ${safety.bestOutdoorWindow}, moderate intense outdoor sessions, and keep commutes away from heavy traffic.`
        : safety.level === 'unavailable'
          ? 'Live AQI data is currently unavailable for this location. Use conservative precautions near heavy traffic and switch to a demo scenario if evaluating features.'
          : `Conditions are favorable (${aqiText}). Keep your outdoor activities and active commute on track, and take advantage of cleaner air to cross-ventilate your home.`;

  return {
    summary,
    conditions: `${env.location.name}: ${aqiText}${env.dominantPollutant ? ` (dominant: ${env.dominantPollutant})` : ''}, ${env.weather.temperatureC ?? '--'}°C, ${env.weather.conditionLabel}, ${windText}.`,
    actions,
    categories: {
      activityPlanner,
      commutePlanner,
      errandPlanner,
      homeEnvironment,
    },
    alternativeActivities:
      safety.level === 'high'
        ? ['Indoor bodyweight or mobility circuit', 'Indoor badminton/table tennis', 'Evening reading or study session at a ventilated indoor space']
        : ['Park loop away from main roads', 'Shorter 30-minute tempo session during lower-AQI hours'],
    indoorRecommendations: [
      'Use damp mopping/dusting instead of dry sweeping to avoid resuspending settled particles.',
      profile.cookingFuel !== 'electric_induction'
        ? 'Run your exhaust fan or crack a kitchen window briefly while cooking, then close once steam clears.'
        : 'Keep cooking lids on pots to reduce indoor steam and fine aerosol buildup.',
      'Avoid incense, candles, or indoor smoke today.',
    ],
    limitations: env.limitations,
    generatedBy: 'deterministic_rules',
    generatedAt: new Date().toISOString(),
  };
}

export function evaluateWhatIfDeterministic(
  req: WhatIfRequest,
  env: EnvironmentalContext,
  profile: UserProfile
): WhatIfResponse {
  const safety = evaluateDeterministicSafety(env, profile);
  const aqi = env.aqi;
  const lowerAct = req.activity.toLowerCase();
  const isVigorous =
    lowerAct.includes('run') ||
    lowerAct.includes('basketball') ||
    lowerAct.includes('football') ||
    lowerAct.includes('soccer') ||
    lowerAct.includes('cycl') ||
    lowerAct.includes('sport') ||
    lowerAct.includes('workout') ||
    lowerAct.includes('play');

  const isChildren = lowerAct.includes('child') || lowerAct.includes('kid') || profile.hasChildren;
  const isCommute = lowerAct.includes('commut') || lowerAct.includes('college') || lowerAct.includes('office');
  const isErrand = lowerAct.includes('market') || lowerAct.includes('shop') || lowerAct.includes('grocery');

  let recommendedDecision: WhatIfResponse['recommendedDecision'] = 'Proceed with current plan';
  let riskLevel: WhatIfResponse['riskLevel'] = 'low';
  let whyWeRecommendIt = '';
  const alternativeOptions: string[] = [];
  const whatYouCanDoInstead: string[] = [];

  if (aqi === null) {
    recommendedDecision = 'Modify the activity';
    riskLevel = 'moderate';
    whyWeRecommendIt =
      'Current AQI data is unavailable for this location. Until live measurements return, keep exertion moderate and avoid congested roads.';
    alternativeOptions.push('Check back once live station data updates', 'Choose a green park away from main traffic');
    whatYouCanDoInstead.push('Keep the session shorter (30–40 min) and monitor how you feel.');
  } else if (safety.level === 'high') {
    riskLevel = 'high';
    if (isVigorous || isChildren) {
      recommendedDecision = 'Consider an indoor alternative';
      whyWeRecommendIt = `Current AQI is ${aqi} (${env.aqiCategory}) with ${env.weather.windSpeedKmh ?? '--'} km/h wind. ${req.durationMinutes} minutes of ${req.activity} significantly increases breathing rate and particulate intake${isChildren ? ', and children are more sensitive to fine particles' : ''}.`;
      alternativeOptions.push(
        `Move "${req.activity}" to an indoor court, gym, or community hall`,
        `Wait for ${safety.bestOutdoorWindow} and cap duration to 25–30 minutes at light intensity`
      );
      whatYouCanDoInstead.push(
        'Do a 35-minute indoor bodyweight, stretching, or skill-drill session',
        isChildren ? 'Set up an indoor obstacle course or creative movement game' : 'Reschedule the outdoor match to a lower-AQI day'
      );
    } else if (isCommute) {
      recommendedDecision = 'Modify the activity';
      whyWeRecommendIt = `Current AQI is ${aqi} (${env.aqiCategory}). Since commuting is essential, the goal is reducing roadside exposure rather than cancelling your trip.`;
      alternativeOptions.push(
        req.transportMode === 'walking' || req.transportMode === 'cycling'
          ? 'Switch from walking/cycling to enclosed public or shared transport today'
          : 'Travel slightly outside peak traffic hours if your schedule allows',
        'Use a well-fitting N95/KN95 mask on open segments if available'
      );
      whatYouCanDoInstead.push(
        'Take an enclosed transit route and avoid waiting directly next to idling vehicles',
        'Keep vehicle/bus windows closed along congested corridors'
      );
    } else {
      recommendedDecision = 'Reduce duration';
      whyWeRecommendIt = `Current AQI is ${aqi} (${env.aqiCategory}). A ${req.durationMinutes}-minute outdoor trip adds unnecessary exposure when wind dispersion is low.`;
      alternativeOptions.push(
        `Shift timing to ${safety.bestOutdoorWindow}`,
        'Consolidate errands into a single 20–30 minute loop'
      );
      whatYouCanDoInstead.push(
        'Order essentials or pick up from a single nearby store instead of open-air browsing',
        'Combine trips with another household member to reduce total outdoor time'
      );
    }
  } else if (safety.level === 'elevated') {
    riskLevel = 'elevated';
    if (isVigorous && req.durationMinutes >= 60) {
      recommendedDecision = 'Reduce duration';
      whyWeRecommendIt = `At AQI ${aqi} (${env.aqiCategory}), ${req.durationMinutes} minutes of vigorous activity raises total inhaled dose. Trimming duration or shifting timing keeps you active with lower exposure.`;
      alternativeOptions.push(
        `Move to ${safety.bestOutdoorWindow}`,
        'Choose a tree-lined park at least 150m away from arterial roads'
      );
      whatYouCanDoInstead.push(
        'Split into a 35-minute moderate outdoor session + 20 minutes of indoor cooldown/core work',
        'Lower intensity (brisk walk or half-court drills instead of full-court sprints)'
      );
    } else if (isErrand) {
      recommendedDecision = 'Change timing';
      whyWeRecommendIt = `At AQI ${aqi} (${env.aqiCategory}), market and street-side errands are much more comfortable during ${safety.bestOutdoorWindow} when afternoon mixing improves dispersion.`;
      alternativeOptions.push(
        `Reschedule to ${safety.bestOutdoorWindow}`,
        'Visit an indoor/covered market rather than a roadside market'
      );
      whatYouCanDoInstead.push('Prepare a tight list beforehand so the trip takes under 30 minutes.');
    } else {
      recommendedDecision = 'Choose an alternative location';
      whyWeRecommendIt = `AQI is ${aqi} (${env.aqiCategory}). Moving away from traffic-heavy streets noticeably lowers local PM2.5 and NO2 exposure.`;
      alternativeOptions.push('Use a residential park or campus ground away from main roads', `Aim for ${safety.bestOutdoorWindow}`);
      whatYouCanDoInstead.push('Keep hydration handy and take short breaks if you notice throat irritation.');
    }
  } else {
    riskLevel = 'low';
    recommendedDecision = 'Proceed with current plan';
    whyWeRecommendIt = `Current AQI is ${aqi} (${env.aqiCategory}) with ${env.weather.windSpeedKmh ?? '--'} km/h wind. Environmental conditions support your ${req.durationMinutes}-minute plan at ${req.plannedTime}.`;
    alternativeOptions.push('Enjoy the full session as planned', 'Prefer green routes when convenient');
    whatYouCanDoInstead.push('No major change needed today — stay hydrated and enjoy the outdoors.');
  }

  return {
    yourPlan: `${req.activity} at ${req.plannedTime} for ${req.durationMinutes} min in ${req.location} via ${req.transportMode.replace(/_/g, ' ')}`,
    environmentalContext: `${env.location.name}: ${aqi !== null ? `AQI ${aqi} (${env.aqiCategory})` : 'AQI unavailable'}, ${env.weather.temperatureC ?? '--'}°C, ${env.weather.conditionLabel}, Wind ${env.weather.windSpeedKmh ?? '--'} km/h (${env.isDemo ? 'Demo scenario' : 'Live data'}).`,
    recommendedDecision,
    riskLevel,
    whyWeRecommendIt,
    alternativeOptions,
    whatYouCanDoInstead,
    sourceType: 'environmentally_informed',
    limitations: env.limitations,
  };
}

export function buildIndoorRecommendations(
  req: IndoorAssessmentRequest
): IndoorRecommendationsResponse {
  const outdoorAqi = req.outdoorAqi ?? null;
  const highOutdoor = outdoorAqi !== null && outdoorAqi > 100;

  const ventilationGuidance = highOutdoor
    ? {
        shouldOpenWindows: false,
        windowAdvice: `Keep windows mostly closed right now because outdoor AQI is ${outdoorAqi}. Opening windows continuously will pull outdoor particulates indoors.`,
        bestWindowTiming: 'If you need brief fresh air, open windows for 10–15 minutes during mid-afternoon (13:00–16:00) when dispersion is typically highest.',
        basedOnOutdoorAqi: outdoorAqi,
      }
    : outdoorAqi === null
      ? {
          shouldOpenWindows: false,
          windowAdvice: 'Outdoor AQI is currently unavailable. Ventilate briefly after cooking, and avoid keeping windows wide open facing busy roads.',
          bestWindowTiming: 'Prefer brief 15-minute cross-ventilation away from peak traffic hours.',
          basedOnOutdoorAqi: null,
        }
      : {
          shouldOpenWindows: true,
          windowAdvice: `Outdoor air quality is favorable (AQI ${outdoorAqi}). Cross-ventilate your space for 20–30 minutes to dilute indoor dust and cooking humidity.`,
          bestWindowTiming: 'Morning or mid-afternoon cross-ventilation works well today.',
          basedOnOutdoorAqi: outdoorAqi,
        };

  const level1NoCost = [
    {
      id: 'l1-wet-mop',
      title: 'Wet mop & damp-dust instead of dry sweeping',
      detail: 'Use a damp cloth or wet mop on floors and shelves so settled dust is removed rather than kicked back into breathing height.',
      reason: 'Dry sweeping resuspends fine PM10/PM2.5 particles for hours.',
      sourceType: 'rules_based' as const,
    },
    {
      id: 'l1-cooking',
      title: 'Cover pots & manage cooking emissions',
      detail:
        req.cookingFuel === 'solid_biomass'
          ? 'Keep combustion smoke vented away from sleeping areas and cook with lids on whenever possible.'
          : 'Use lids while boiling/simmering and avoid overheating cooking oils indoors.',
      reason: 'Cooking is one of the largest indoor PM2.5 sources in homes.',
      sourceType: 'rules_based' as const,
    },
    {
      id: 'l1-combustion',
      title: 'Eliminate indoor smoke, incense, and aerosol sprays',
      detail: req.indoorSmokingExposure
        ? 'Keep all smoking strictly outdoors away from windows and doors; avoid incense or mosquito coils indoors.'
        : 'Pause incense sticks, scented candles, and aerosol sprays, especially in bedrooms.',
      reason: 'Indoor combustion spikes fine particulates rapidly in enclosed rooms.',
      sourceType: 'rules_based' as const,
    },
  ];

  const level2LowCost = [
    {
      id: 'l2-draft-seal',
      title: 'Use a simple rolled towel or door sweep at main gaps',
      detail: highOutdoor
        ? 'Place a damp or fabric draft stopper under exterior doors during high-pollution evenings.'
        : 'Seal gaps facing dusty corridors or roadside balconies.',
      reason: 'Reduces passive infiltration of outdoor dust and traffic haze at near-zero cost.',
      sourceType: 'environmentally_informed' as const,
    },
    {
      id: 'l2-entry-zone',
      title: 'Create a shoe-free entry mat zone',
      detail: 'Leave outdoor shoes near the entrance and wipe down school/gym bags before bringing them into bedrooms.',
      reason: 'Outdoor dust and heavy particulates track indoors on footwear.',
      sourceType: 'rules_based' as const,
    },
    {
      id: 'l2-kitchen-vent',
      title: 'Targeted kitchen exhaust timing',
      detail:
        req.ventilationAvailability === 'limited_mechanical'
          ? 'Use a small table fan facing outward at the kitchen window only while cooking to push fumes out.'
          : 'Run your kitchen exhaust fan during cooking and for 10 minutes afterward.',
      reason: 'Exhausting at the source prevents cooking particulates from spreading to living rooms.',
      sourceType: 'rules_based' as const,
    },
  ];

  const recommendedCadr = Math.round(req.roomSizeSqFt * 0.65);
  const level3Equipment = [
    {
      id: 'l3-purifier-sizing',
      title: req.hasAirPurifier
        ? `Optimize your existing purifier for ${req.roomSizeSqFt} sq ft`
        : req.budget === 'low'
          ? `Budget-aware filtration for ${req.roomSizeSqFt} sq ft`
          : `True HEPA purifier sized for ${req.roomSizeSqFt} sq ft`,
      detail: req.hasAirPurifier
        ? 'Place it in the bedroom where you spend 7–8 hours, keep doors closed, and check the pre-filter every 2 weeks.'
        : req.budget === 'low'
          ? `If buying later, look for a simple True HEPA (H13) unit without ionizers, targeting ~${recommendedCadr} m³/h CADR for your main sleeping room first.`
          : `Choose a True HEPA (H13) purifier with CADR around ${recommendedCadr}–${Math.round(recommendedCadr * 1.2)} m³/h for ${req.roomSizeSqFt} sq ft; avoid ozone-generating ionizers.`,
      reason: 'Sizing CADR to room area ensures 4–5 air changes per hour without overspending.',
      sourceType: 'rules_based' as const,
    },
    {
      id: 'l3-filter-maintenance',
      title: 'Prioritize replacement filter cost over smart features',
      detail: 'Check annual HEPA replacement filter availability and price before purchasing any unit.',
      reason: 'Clogged filters lose effectiveness; affordable filter replacements keep long-term costs low.',
      sourceType: 'rules_based' as const,
    },
  ];

  return {
    ventilationGuidance,
    level1NoCost,
    level2LowCost,
    level3Equipment,
    limitations: [
      'Indoor air guidance is based on household inputs and outdoor AQI; actual indoor levels vary with building tightness.',
      'No equipment or habit guarantees 100% particle removal.',
    ],
  };
}
