import { Droplets, MapPin, Sun, Wind } from 'lucide-react';
import { GpsLocation } from '../../types/emulator';

interface Props {
  location: GpsLocation;
  offline: boolean;
}

export function WeatherApp({ location, offline }: Props) {
  const hourly = [
    { h: 'Now', t: location.tempC },
    { h: '+1h', t: location.tempC + 1 },
    { h: '+2h', t: location.tempC + 1 },
    { h: '+3h', t: location.tempC },
    { h: '+4h', t: location.tempC - 1 },
    { h: '+5h', t: location.tempC - 2 },
  ];

  const minT = Math.min(...hourly.map((x) => x.t));
  const maxT = Math.max(...hourly.map((x) => x.t));
  const span = Math.max(1, maxT - minT);

  return (
    <div
      className="h-full flex flex-col p-5 text-white overflow-y-auto phone-scroll"
      style={{
        background: 'linear-gradient(180deg, #0C4A6E 0%, #0369A1 55%, #0F172A 100%)',
      }}
    >
      <div className="flex items-center justify-between text-xs text-sky-100/90 mb-4">
        <span className="flex items-center gap-1.5 font-medium">
          <MapPin className="w-3.5 h-3.5" />
          {location.name}, {location.country}
        </span>
        <span className="font-mono tabular-nums text-[11px] opacity-80">
          {location.lat.toFixed(2)}, {location.lng.toFixed(2)}
        </span>
      </div>

      {offline ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <p className="text-base font-semibold mb-1">No network connection</p>
          <p className="text-xs text-sky-100/75">
            Turn on Wi-Fi or disable Airplane Mode in the device controls panel to refresh the forecast.
          </p>
        </div>
      ) : (
        <>
          <div className="my-4">
            <div className="text-[64px] font-light leading-none tabular-nums">{location.tempC}°</div>
            <p className="text-sm text-sky-100 mt-1">{location.condition}</p>
            <p className="text-xs text-sky-200/75 mt-0.5 tabular-nums">
              High {location.tempC + 2}° · Low {location.tempC - 4}°
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 backdrop-blur-md p-4 mb-3">
            <div className="text-xs text-sky-100/80 mb-3">Hourly Forecast</div>
            <div className="flex items-end justify-between gap-2 h-20">
              {hourly.map((item) => {
                const pct = 30 + ((item.t - minT) / span) * 65;
                return (
                  <div key={item.h} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-xs font-mono tabular-nums font-medium">{item.t}°</span>
                    <div
                      className="w-full rounded-t-md bg-sky-200/60"
                      style={{ height: `${pct}%` }}
                    />
                    <span className="text-[10px] text-sky-100/80">{item.h}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-white/10 p-3">
              <Droplets className="w-4 h-4 text-sky-200 mb-2" />
              <div className="text-sm font-mono font-semibold tabular-nums">{location.humidity}%</div>
              <div className="text-[11px] text-sky-100/75">Humidity</div>
            </div>
            <div className="rounded-2xl bg-white/10 p-3">
              <Wind className="w-4 h-4 text-sky-200 mb-2" />
              <div className="text-sm font-mono font-semibold tabular-nums">{location.windKmh}</div>
              <div className="text-[11px] text-sky-100/75">km/h</div>
            </div>
            <div className="rounded-2xl bg-white/10 p-3">
              <Sun className="w-4 h-4 text-sky-200 mb-2" />
              <div className="text-sm font-mono font-semibold tabular-nums">UV {location.uvIndex}</div>
              <div className="text-[11px] text-sky-100/75">UV Index</div>
            </div>
          </div>
          <p className="text-[11px] text-sky-100/65 mt-4">
            Switch cities using the GPS Location selector on the right panel to update live.
          </p>
        </>
      )}
    </div>
  );
}
