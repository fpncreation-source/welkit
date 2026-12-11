/**
 * Regiões configuradas para "Marés e vento".
 * Marés: previsão da estação de referência (apptour.mares) + correção em minutos para o local.
 * Vento: mapa do Windy pelas coordenadas + link para uma previsão especializada.
 */
export interface Region {
  key: string;
  name: string;
  tideStation: string;
  tideStationName: string;
  tideCorrection: number; // minutos
  lat: number;
  lon: number;
  windUrl: string;
  windName: string;
}

export const TIDE_STATIONS = [{ key: "pecem", name: "Porto do Pecém (CE)" }];

export const REGIONS: Region[] = [
  {
    key: "icarai-de-amontada",
    name: "Icaraí de Amontada (CE)",
    tideStation: "pecem",
    tideStationName: "Porto do Pecém",
    tideCorrection: 5,
    lat: -3.0203,
    lon: -39.6427,
    windUrl: "https://www.windfinder.com/forecast/icaraizinho",
    windName: "Windfinder",
  },
];

export const REGION_BY_KEY = Object.fromEntries(REGIONS.map((r) => [r.key, r])) as Record<string, Region>;

/** Junta a região escolhida com ajustes manuais guardados em section.data. */
export function seaConfig(data: Record<string, string> = {}) {
  const r = REGION_BY_KEY[data.region] ?? REGIONS[0];
  const num = (v: string | undefined, d: number) => (v != null && v !== "" && !isNaN(Number(v)) ? Number(v) : d);
  return {
    regionName: data.region_name || r.name,
    tides: data.tides !== "off",
    wind: data.wind !== "off",
    station: data.station || r.tideStation,
    stationName: TIDE_STATIONS.find((s) => s.key === (data.station || r.tideStation))?.name ?? r.tideStationName,
    correction: num(data.correction, r.tideCorrection),
    lat: num(data.lat, r.lat),
    lon: num(data.lon, r.lon),
    windUrl: data.wind_url || r.windUrl,
    windName: data.wind_url ? "" : r.windName,
  };
}

export function windyEmbed(lat: number, lon: number) {
  const p = new URLSearchParams({
    lat: String(lat), lon: String(lon), detailLat: String(lat), detailLon: String(lon),
    zoom: "10", level: "surface", overlay: "wind", product: "ecmwf", menu: "", message: "true", marker: "true",
    calendar: "now", pressure: "", type: "map", location: "coordinates", detail: "true",
    metricWind: "km/h", metricTemp: "°C", radarRange: "-1",
  });
  return `https://embed.windy.com/embed2.html?${p.toString()}`;
}

export const windyLink = (lat: number, lon: number) => `https://www.windy.com/${lat.toFixed(3)}/${lon.toFixed(3)}?wind,${lat.toFixed(3)},${lon.toFixed(3)},11`;
