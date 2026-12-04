import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudHail,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react';

export function weatherCodeToIcon(code, isDay = true) {
  if (code === 0) {
    return {
      label: isDay ? 'Clear sky' : 'Clear night',
      Icon: isDay ? Sun : Moon,
    };
  }
  if (code === 1 || code === 2) {
    return {
      label: code === 1 ? 'Mainly clear' : 'Partly cloudy',
      Icon: isDay ? CloudSun : CloudMoon,
    };
  }
  if (code === 3) {
    return { label: 'Overcast', Icon: Cloud };
  }
  if (code === 45 || code === 48) {
    return { label: 'Foggy', Icon: CloudFog };
  }
  if (code >= 51 && code <= 57) {
    return { label: 'Drizzle', Icon: CloudDrizzle };
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return { label: 'Rain', Icon: CloudRain };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { label: 'Snow', Icon: CloudSnow };
  }
  if (code === 95) {
    return { label: 'Thunderstorm', Icon: CloudLightning };
  }
  if (code === 96 || code === 99) {
    return { label: 'Thunderstorm with hail', Icon: CloudHail };
  }
  return { label: 'Cloudy', Icon: Cloud };
}
