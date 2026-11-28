import { getDemoScenario } from '../data/demoScenarios.js';
import { AqiCategory, DemoScenarioId, EnvironmentalContext } from '../types/schemas.js';

export function classifyUsAqi(aqi: number | null): AqiCategory {
  if (aqi === null || Number.isNaN(aqi)) return 'Unavailable';
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}

function describeWeatherCode(code: number | null | undefined): string {
  if (code === null || code === undefined) return 'Conditions reported';
  if (code === 0) return 'Clear sky';
  if (code <= 3) return 'Partly cloudy';
  if (code <= 48) return 'Fog or haze';
  if (code <= 67) return 'Rain / Drizzle';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Rain showers';
  return 'Thunderstorm / Unsettled';
}

function determineDominantPollutant(p: {
  pm25: number | null;
  pm10: number | null;
  no2: number | null;
  o3: number | null;
}): string | null {
  const candidates: Array<{ name: string; ratio: number }> = [];
  if (p.pm25 !== null) candidates.push({ name: 'PM2.5', ratio: p.pm25 / 35 });
  if (p.pm10 !== null) candidates.push({ name: 'PM10', ratio: p.pm10 / 150 });
  if (p.no2 !== null) candidates.push({ name: 'NO2', ratio: p.no2 / 100 });
  if (p.o3 !== null) candidates.push({ name: 'O3', ratio: p.o3 / 100 });
  candidates.sort((a, b) => b.ratio - a.ratio);
  return candidates[0]?.name ?? null;
}

export async function searchLocations(query: string) {
  const trimmed = query.trim();
  if (!trimmed) return [];
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=6&language=en&format=json`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      results?: Array<{
        id: number;
        name: string;
        admin1?: string;
        country?: string;
        latitude: number;
        longitude: number;
      }>;
    };
    return (data.results ?? []).map((r) => ({
      id: String(r.id),
      name: r.name,
      region: r.admin1 || '',
      country: r.country || '',
      label: [r.name, r.admin1, r.country].filter(Boolean).join(', '),
      latitude: r.latitude,
      longitude: r.longitude,
    }));
  } catch {
    return [];
  }
}

export async function fetchLiveEnvironment(params: {
  latitude: number;
  longitude: number;
  locationName?: string;
  demoScenario?: DemoScenarioId;
  forceDemo?: boolean;
}): Promise<EnvironmentalContext> {
  if (params.forceDemo) {
    return getDemoScenario(params.demoScenario || 'high_pollution');
  }

  const { latitude, longitude } = params;

  try {
    const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=us_aqi,pm10,pm2_5,nitrogen_dioxide,ozone,sulphur_dioxide,carbon_monoxide&hourly=us_aqi,pm2_5&forecast_days=1&timezone=auto`;
    const wxUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,wind_speed_10m&forecast_days=1&timezone=auto`;

    const [aqRes, wxRes] = await Promise.all([
      fetch(aqUrl, { signal: AbortSignal.timeout(6500) }),
      fetch(wxUrl, { signal: AbortSignal.timeout(6500) }),
    ]);

    if (!aqRes.ok || !wxRes.ok) {
      throw new Error(`Upstream HTTP ${aqRes.status}/${wxRes.status}`);
    }

    const aq = (await aqRes.json()) as {
      current?: {
        time?: string;
        us_aqi?: number | null;
        pm2_5?: number | null;
        pm10?: number | null;
        nitrogen_dioxide?: number | null;
        ozone?: number | null;
        sulphur_dioxide?: number | null;
        carbon_monoxide?: number | null;
      };
      hourly?: {
        time?: string[];
        us_aqi?: Array<number | null>;
        pm2_5?: Array<number | null>;
      };
    };

    const wx = (await wxRes.json()) as {
      current?: {
        time?: string;
        temperature_2m?: number | null;
        apparent_temperature?: number | null;
        relative_humidity_2m?: number | null;
        precipitation?: number | null;
        weather_code?: number | null;
        wind_speed_10m?: number | null;
        wind_direction_10m?: number | null;
      };
      hourly?: {
        time?: string[];
        temperature_2m?: Array<number | null>;
        wind_speed_10m?: Array<number | null>;
      };
    };

    const currentAqi = aq.current?.us_aqi ?? null;
    const pollutants = {
      pm25: aq.current?.pm2_5 ?? null,
      pm10: aq.current?.pm10 ?? null,
      no2: aq.current?.nitrogen_dioxide ?? null,
      o3: aq.current?.ozone ?? null,
      so2: aq.current?.sulphur_dioxide ?? null,
      co: aq.current?.carbon_monoxide ?? null,
    };

    const times = aq.hourly?.time ?? wx.hourly?.time ?? [];
    const hourly = times
      .filter((_, idx) => idx % 3 === 0)
      .slice(0, 8)
      .map((t, idx) => {
        const origIdx = idx * 3;
        return {
          time: t,
          label: t.slice(11, 16),
          aqi: aq.hourly?.us_aqi?.[origIdx] ?? null,
          pm25: aq.hourly?.pm2_5?.[origIdx] ?? null,
          temperatureC: wx.hourly?.temperature_2m?.[origIdx] ?? null,
          windSpeedKmh: wx.hourly?.wind_speed_10m?.[origIdx] ?? null,
        };
      });

    const updatedAt = aq.current?.time || wx.current?.time || new Date().toISOString();
    const limitations: string[] = [
      'Regional atmospheric model & station blend (Open-Meteo Air Quality); hyperlocal street-level traffic spikes may be higher.',
    ];
    if (currentAqi === null) {
      limitations.push('US AQI index was unavailable for this coordinate at this timestamp.');
    }

    return {
      location: {
        name: params.locationName || `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`,
        latitude,
        longitude,
      },
      aqi: currentAqi !== null ? Math.round(currentAqi) : null,
      aqiCategory: classifyUsAqi(currentAqi),
      dominantPollutant: determineDominantPollutant(pollutants),
      pollutants,
      weather: {
        temperatureC: wx.current?.temperature_2m ?? null,
        apparentTemperatureC: wx.current?.apparent_temperature ?? null,
        humidityPercent: wx.current?.relative_humidity_2m ?? null,
        windSpeedKmh: wx.current?.wind_speed_10m ?? null,
        windDirectionDeg: wx.current?.wind_direction_10m ?? null,
        conditionLabel: describeWeatherCode(wx.current?.weather_code),
        precipitationMm: wx.current?.precipitation ?? null,
        source: 'Open-Meteo Weather API',
        status: 'live',
        updatedAt: wx.current?.time || updatedAt,
      },
      hourly,
      dataSource: 'Open-Meteo Air Quality & Weather (Live)',
      status: currentAqi !== null ? 'live' : 'delayed',
      isDemo: false,
      lastUpdated: updatedAt,
      limitations,
    };
  } catch (err) {
    const fallback = getDemoScenario(params.demoScenario || 'high_pollution');
    return {
      ...fallback,
      demoBanner: 'DEMO ENVIRONMENT — simulated environmental data (live API unreachable)',
      limitations: [
        `Live environmental API could not be reached (${err instanceof Error ? err.message : 'network error'}). Showing clearly labeled demo data.`,
        ...fallback.limitations,
      ],
    };
  }
}
