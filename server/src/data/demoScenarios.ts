import { DemoScenarioId, EnvironmentalContext, UserProfile } from '../types/schemas.js';

function buildHourlySeries(baseAqi: number, basePm25: number, baseTemp: number, baseWind: number) {
  const hours = ['06:00', '09:00', '12:00', '15:00', '18:00', '21:00', '00:00'];
  const aqiOffsets = [18, 26, -12, -20, 22, 30, 14];
  const tempOffsets = [-4, -1, 4, 6, 2, -2, -5];
  const windOffsets = [-3, -1, 5, 7, 1, -2, -4];
  const nowDate = new Date().toISOString().slice(0, 10);

  return hours.map((label, idx) => {
    const aqi = Math.max(12, Math.round(baseAqi + aqiOffsets[idx]));
    const pm25 = Math.max(4, Number((basePm25 + aqiOffsets[idx] * 0.45).toFixed(1)));
    const temperatureC = Number((baseTemp + tempOffsets[idx]).toFixed(1));
    const windSpeedKmh = Math.max(2, Number((baseWind + windOffsets[idx]).toFixed(1)));
    return {
      time: `${nowDate}T${label}`,
      label,
      aqi,
      pm25,
      temperatureC,
      windSpeedKmh,
    };
  });
}

export function getDemoScenario(scenarioId: DemoScenarioId = 'high_pollution'): EnvironmentalContext {
  const now = new Date().toISOString();

  if (scenarioId === 'improved_air') {
    return {
      location: {
        name: 'Bengaluru (Demo)',
        region: 'Karnataka',
        country: 'India',
        latitude: 12.9716,
        longitude: 77.5946,
      },
      aqi: 44,
      aqiCategory: 'Good',
      dominantPollutant: 'PM2.5',
      pollutants: {
        pm25: 10.4,
        pm10: 21.8,
        no2: 14.2,
        o3: 38.0,
        so2: 4.1,
        co: 210,
      },
      weather: {
        temperatureC: 24.5,
        apparentTemperatureC: 24.0,
        humidityPercent: 56,
        windSpeedKmh: 15.2,
        windDirectionDeg: 240,
        conditionLabel: 'Breezy & Clear',
        precipitationMm: 0,
        source: 'Simulated Demo Scenario',
        status: 'demo',
        updatedAt: now,
      },
      hourly: buildHourlySeries(44, 10.4, 24.5, 15.2),
      dataSource: 'BreatheWise Demo Scenario (Improved Air Conditions)',
      status: 'demo',
      isDemo: true,
      demoScenarioId: 'improved_air',
      demoBanner: 'DEMO ENVIRONMENT — simulated environmental data',
      lastUpdated: now,
      limitations: [
        'Simulated scenario for hackathon evaluation; not a live sensor reading.',
        'Micro-local variations near busy roads may still be higher than area averages.',
      ],
    };
  }

  if (scenarioId === 'moderate_pollution') {
    return {
      location: {
        name: 'Mumbai (Demo)',
        region: 'Maharashtra',
        country: 'India',
        latitude: 19.076,
        longitude: 72.8777,
      },
      aqi: 118,
      aqiCategory: 'Unhealthy for Sensitive Groups',
      dominantPollutant: 'PM2.5',
      pollutants: {
        pm25: 42.6,
        pm10: 78.4,
        no2: 34.5,
        o3: 52.1,
        so2: 9.8,
        co: 480,
      },
      weather: {
        temperatureC: 29.2,
        apparentTemperatureC: 31.4,
        humidityPercent: 68,
        windSpeedKmh: 9.4,
        windDirectionDeg: 290,
        conditionLabel: 'Warm & Hazy',
        precipitationMm: 0,
        source: 'Simulated Demo Scenario',
        status: 'demo',
        updatedAt: now,
      },
      hourly: buildHourlySeries(118, 42.6, 29.2, 9.4),
      dataSource: 'BreatheWise Demo Scenario (Moderate Pollution Day)',
      status: 'demo',
      isDemo: true,
      demoScenarioId: 'moderate_pollution',
      demoBanner: 'DEMO ENVIRONMENT — simulated environmental data',
      lastUpdated: now,
      limitations: [
        'Simulated scenario for hackathon evaluation; not a live sensor reading.',
        'Sensitive groups (children, older adults, asthma/respiratory sensitivity) experience effects earlier.',
      ],
    };
  }

  return {
    location: {
      name: 'New Delhi (Demo)',
      region: 'Delhi',
      country: 'India',
      latitude: 28.6139,
      longitude: 77.209,
    },
    aqi: 192,
    aqiCategory: 'Unhealthy',
    dominantPollutant: 'PM2.5',
    pollutants: {
      pm25: 114.5,
      pm10: 186.2,
      no2: 58.4,
      o3: 44.0,
      so2: 16.3,
      co: 940,
    },
    weather: {
      temperatureC: 19.8,
      apparentTemperatureC: 19.2,
      humidityPercent: 74,
      windSpeedKmh: 4.8,
      windDirectionDeg: 310,
      conditionLabel: 'Calm & Dense Haze',
      precipitationMm: 0,
      source: 'Simulated Demo Scenario',
      status: 'demo',
      updatedAt: now,
    },
    hourly: buildHourlySeries(192, 114.5, 19.8, 4.8),
    dataSource: 'BreatheWise Demo Scenario (High Pollution Day)',
    status: 'demo',
    isDemo: true,
    demoScenarioId: 'high_pollution',
    demoBanner: 'DEMO ENVIRONMENT — simulated environmental data',
    lastUpdated: now,
    limitations: [
      'Simulated scenario for hackathon evaluation; not a live sensor reading.',
      'Low wind speed (4.8 km/h) reduces natural dispersion during morning and evening hours.',
    ],
  };
}

export const SAMPLE_LIFESTYLE_PROFILES: Record<string, UserProfile> = {
  college_commuter: {
    id: 'default-user',
    name: 'Aarav Mehta',
    locationName: 'New Delhi, India',
    latitude: 28.6139,
    longitude: 77.209,
    occupationLifestyle: 'College student & evening basketball player',
    dailyRoutine: 'Morning commute at 8:30 AM, classes until 4 PM, basketball or run around 6 PM',
    outdoorActivities: ['Basketball', 'Running', 'Walking'],
    preferredTransport: 'public_transport',
    householdSize: 3,
    hasChildren: false,
    hasElderly: false,
    respiratorySensitivity: 'none',
    budget: 'low',
    hasAirPurifier: false,
    hasExhaustFan: true,
    cookingFuel: 'lpg_gas',
    onboardingCompleted: true,
  },
  young_family: {
    id: 'default-user',
    name: 'Priya & Kabir Nair',
    locationName: 'Mumbai, India',
    latitude: 19.076,
    longitude: 72.8777,
    occupationLifestyle: 'Working parent with school-age children',
    dailyRoutine: 'School drop-off at 8 AM, errands at 11 AM, children outdoor play at 5 PM',
    outdoorActivities: ['Children outdoor play', 'Walking', 'Grocery errands'],
    preferredTransport: 'shared_transport',
    householdSize: 4,
    hasChildren: true,
    hasElderly: true,
    respiratorySensitivity: 'mild',
    budget: 'moderate',
    hasAirPurifier: true,
    hasExhaustFan: true,
    cookingFuel: 'lpg_gas',
    onboardingCompleted: true,
  },
  outdoor_runner: {
    id: 'default-user',
    name: 'Elena Chen',
    locationName: 'Bengaluru, India',
    latitude: 12.9716,
    longitude: 77.5946,
    occupationLifestyle: 'Remote software engineer & marathon trainee',
    dailyRoutine: 'Morning run at 6:30 AM, work from home, evening walk at 6:30 PM',
    outdoorActivities: ['Running', 'Cycling', 'Walking'],
    preferredTransport: 'cycling',
    householdSize: 2,
    hasChildren: false,
    hasElderly: false,
    respiratorySensitivity: 'none',
    budget: 'flexible',
    hasAirPurifier: true,
    hasExhaustFan: true,
    cookingFuel: 'electric_induction',
    onboardingCompleted: true,
  },
};
