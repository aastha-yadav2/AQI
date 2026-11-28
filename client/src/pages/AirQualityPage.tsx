import { motion } from 'framer-motion';
import { CloudSun, Info, Wind } from 'lucide-react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge, Card } from '@/components/ui/Primitives';
import { useBreatheWise } from '@/context/BreatheWiseContext';
import { formatRelativeTime, getAqiTone } from '@/lib/utils';

export function AirQualityPage() {
  const { environment } = useBreatheWise();
  const tone = getAqiTone(environment?.aqi ?? null);

  const pollutants = [
    { name: 'PM2.5', value: environment?.pollutants.pm25, unit: 'µg/m³', note: 'Fine inhalable particles' },
    { name: 'PM10', value: environment?.pollutants.pm10, unit: 'µg/m³', note: 'Coarse dust & road particles' },
    { name: 'NO₂', value: environment?.pollutants.no2, unit: 'µg/m³', note: 'Traffic & combustion gas' },
    { name: 'O₃', value: environment?.pollutants.o3, unit: 'µg/m³', note: 'Ground-level ozone' },
    { name: 'SO₂', value: environment?.pollutants.so2 ?? null, unit: 'µg/m³', note: 'Sulfur dioxide' },
    { name: 'CO', value: environment?.pollutants.co ?? null, unit: 'µg/m³', note: 'Carbon monoxide' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-wider font-semibold text-[#7D8781]">
            Environmental Telemetry
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#163C35] mt-1">
            Air Quality & Weather Context
          </h1>
        </div>
        <Badge variant={environment?.status === 'live' ? 'air' : 'amber'}>
          {environment?.dataSource} • Updated{' '}
          {environment ? formatRelativeTime(environment.lastUpdated) : '--'}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold uppercase text-[#7D8781]">Current US AQI</span>
            <div className="text-5xl font-semibold text-[#163C35] tabular-nums mt-2">
              {environment?.aqi ?? 'N/A'}
            </div>
            <span className={`inline-block mt-2 rounded-full border px-3 py-0.5 text-xs font-semibold ${tone.badgeBg}`}>
              {environment?.aqiCategory ?? 'Unavailable'}
            </span>
          </div>
          <p className="text-xs text-[#7D8781] mt-4">
            Dominant pollutant: <strong className="text-[#1E2522]">{environment?.dominantPollutant ?? 'Unknown'}</strong>
          </p>
        </Card>

        <Card className="md:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <CloudSun className="h-4 w-4 text-[#163C35]" />
            <h2 className="text-lg font-semibold text-[#163C35]">Dispersion & Weather</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-xl bg-[#F2F4EC] p-3">
              <span className="text-[#7D8781]">Temperature</span>
              <p className="text-lg font-semibold tabular-nums mt-1">
                {environment?.weather.temperatureC ?? 'N/A'}°C
              </p>
            </div>
            <div className="rounded-xl bg-[#F2F4EC] p-3">
              <span className="text-[#7D8781]">Wind Speed</span>
              <p className="text-lg font-semibold tabular-nums mt-1">
                {environment?.weather.windSpeedKmh ?? 'N/A'} km/h
              </p>
            </div>
            <div className="rounded-xl bg-[#F2F4EC] p-3">
              <span className="text-[#7D8781]">Humidity</span>
              <p className="text-lg font-semibold tabular-nums mt-1">
                {environment?.weather.humidityPercent ?? 'N/A'}%
              </p>
            </div>
            <div className="rounded-xl bg-[#F2F4EC] p-3">
              <span className="text-[#7D8781]">Conditions</span>
              <p className="text-sm font-semibold mt-1">{environment?.weather.conditionLabel ?? 'N/A'}</p>
            </div>
          </div>
          <p className="text-xs text-[#7D8781] mt-3 flex items-center gap-1.5">
            <Wind className="h-3.5 w-3.5 text-[#163C35]" />
            {(environment?.weather.windSpeedKmh ?? 10) < 8
              ? 'Low wind speed reduces natural dispersion, allowing ground-level pollutants to linger.'
              : 'Moderate to brisk wind helps disperse localized emissions faster.'}
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {pollutants.map((p) => (
          <Card key={p.name} className="p-4">
            <span className="text-xs font-semibold text-[#7D8781]">{p.name}</span>
            <div className="text-xl font-semibold text-[#163C35] tabular-nums mt-1">
              {p.value !== null && p.value !== undefined ? p.value : 'N/A'}
            </div>
            <span className="text-[11px] text-[#7D8781] block">{p.unit}</span>
            <p className="text-[11px] text-[#7D8781] mt-2">{p.note}</p>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="text-lg font-semibold text-[#163C35] mb-1">Hourly PM2.5 Forecast</h2>
        <p className="text-xs text-[#7D8781] mb-4">
          Use lower-concentration windows for essential errands and brief indoor ventilation.
        </p>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              accessibilityLayer
              title="Hourly PM2.5 forecast"
              desc="Forecast PM2.5 concentration in micrograms per cubic meter for each hour."
              data={environment?.hourly ?? []}
            >
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#7D8781' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#7D8781' }} axisLine={false} tickLine={false} width={36} />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid rgba(22,60,53,0.15)',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="pm25" name="PM2.5 (µg/m³)" fill="#163C35" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {environment?.limitations && environment.limitations.length > 0 && (
        <div className="rounded-xl bg-white border border-[#163C35]/10 p-4 text-xs text-[#7D8781] flex items-start gap-2">
          <Info className="h-4 w-4 text-[#163C35] shrink-0 mt-0.5" />
          <ul className="space-y-1">
            {environment.limitations.map((lim, i) => (
              <li key={i}>{lim}</li>
            ))}
          </ul>
        </div>
      )}
    </motion.div>
  );
}
