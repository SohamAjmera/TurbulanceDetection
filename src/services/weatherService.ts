interface WeatherData {
  lat: number;
  lng: number;
  altitude: number;
  wind_speed: number;
  wind_direction: number;
  temperature: number;
  pressure: number;
  humidity: number;
  visibility: number;
  cloud_coverage: number;
  precipitation: number;
  recorded_at: string;
  data_source: string;
}

interface TurbulenceZone {
  lat: number;
  lng: number;
  intensity: number;
  radius: number;
  confidence: number;
}

export class WeatherService {
  private static readonly WEATHER_API_KEY = import.meta.env.VITE_WEATHER_API_KEY;
  private static readonly OPENWEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5';
  private static readonly WEATHER_API_BASE_URL = 'http://api.weatherapi.com/v1';

  /**
   * Fetch current weather data for a location
   */
  static async getCurrentWeather(lat: number, lng: number): Promise<WeatherData | null> {
    try {
      // Try WeatherAPI.com first (more reliable for aviation data)
      const response = await fetch(
        `${this.WEATHER_API_BASE_URL}/current.json?key=${this.WEATHER_API_KEY}&q=${lat},${lng}&aqi=no`
      );

      if (response.ok) {
        const data = await response.json();
        return this.formatWeatherApiData(data, lat, lng);
      }

      // Fallback to OpenWeatherMap
      const owmResponse = await fetch(
        `${this.OPENWEATHER_BASE_URL}/weather?lat=${lat}&lon=${lng}&appid=${this.WEATHER_API_KEY}&units=metric`
      );

      if (owmResponse.ok) {
        const owmData = await owmResponse.json();
        return this.formatOpenWeatherData(owmData, lat, lng);
      }

      console.warn('Failed to fetch weather data from both APIs');
      return this.generateMockWeatherData(lat, lng);
    } catch (error) {
      console.error('Error fetching weather data:', error);
      return this.generateMockWeatherData(lat, lng);
    }
  }

  /**
   * Fetch weather data along a flight route
   */
  static async getRouteWeatherData(
    departureCoords: [number, number],
    arrivalCoords: [number, number],
    waypoints: number = 5
  ): Promise<WeatherData[]> {
    const weatherData: WeatherData[] = [];
    
    // Calculate waypoints along the route
    const routePoints = this.calculateRoutePoints(departureCoords, arrivalCoords, waypoints);
    
    // Fetch weather for each point
    for (const point of routePoints) {
      const weather = await this.getCurrentWeather(point[0], point[1]);
      if (weather) {
        weatherData.push(weather);
      }
      
      // Add slight delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    return weatherData;
  }

  /**
   * Analyze weather data to predict turbulence zones
   */
  static analyzeTurbulenceRisk(weatherData: WeatherData[]): TurbulenceZone[] {
    const turbulenceZones: TurbulenceZone[] = [];

    weatherData.forEach(weather => {
      let intensity = 0;
      let confidence = 0.5;

      // Wind speed analysis
      if (weather.wind_speed > 50) {
        intensity += 2;
        confidence += 0.2;
      } else if (weather.wind_speed > 30) {
        intensity += 1;
        confidence += 0.1;
      }

      // Cloud coverage analysis
      if (weather.cloud_coverage > 80) {
        intensity += 1;
        confidence += 0.1;
      }

      // Precipitation analysis
      if (weather.precipitation > 5) {
        intensity += 2;
        confidence += 0.2;
      } else if (weather.precipitation > 1) {
        intensity += 1;
        confidence += 0.1;
      }

      // Temperature analysis (jet stream areas)
      if (weather.temperature < -40) {
        intensity += 1;
        confidence += 0.1;
      }

      // Only create turbulence zone if there's significant risk
      if (intensity > 0) {
        turbulenceZones.push({
          lat: weather.lat,
          lng: weather.lng,
          intensity: Math.min(intensity, 5),
          radius: intensity * 25000, // radius in meters
          confidence: Math.min(confidence, 1.0)
        });
      }
    });

    return turbulenceZones;
  }

  /**
   * Format WeatherAPI.com data
   */
  private static formatWeatherApiData(data: any, lat: number, lng: number): WeatherData {
    return {
      lat,
      lng,
      altitude: 0,
      wind_speed: Math.round(data.current.wind_kph * 0.539957), // Convert km/h to knots
      wind_direction: data.current.wind_degree || 0,
      temperature: Math.round(data.current.temp_c),
      pressure: Math.round(data.current.pressure_mb),
      humidity: data.current.humidity,
      visibility: data.current.vis_km,
      cloud_coverage: data.current.cloud,
      precipitation: data.current.precip_mm || 0,
      recorded_at: new Date().toISOString(),
      data_source: 'weatherapi'
    };
  }

  /**
   * Format OpenWeatherMap data
   */
  private static formatOpenWeatherData(data: any, lat: number, lng: number): WeatherData {
    return {
      lat,
      lng,
      altitude: 0,
      wind_speed: Math.round(data.wind?.speed * 1.944 || 0), // Convert m/s to knots
      wind_direction: data.wind?.deg || 0,
      temperature: Math.round(data.main.temp),
      pressure: data.main.pressure,
      humidity: data.main.humidity,
      visibility: (data.visibility || 10000) / 1000, // Convert to km
      cloud_coverage: data.clouds.all,
      precipitation: data.rain?.['1h'] || data.snow?.['1h'] || 0,
      recorded_at: new Date().toISOString(),
      data_source: 'openweathermap'
    };
  }

  /**
   * Calculate route points between departure and arrival
   */
  private static calculateRoutePoints(
    departure: [number, number],
    arrival: [number, number],
    numPoints: number
  ): Array<[number, number]> {
    const points: Array<[number, number]> = [];
    
    for (let i = 0; i <= numPoints; i++) {
      const ratio = i / numPoints;
      const lat = departure[0] + (arrival[0] - departure[0]) * ratio;
      const lng = departure[1] + (arrival[1] - departure[1]) * ratio;
      points.push([lat, lng]);
    }
    
    return points;
  }

  /**
   * Generate realistic mock weather data for development/fallback
   */
  private static generateMockWeatherData(lat: number, lng: number): WeatherData {
    const baseTemp = 15 - (Math.abs(lat) * 0.6); // Temperature based on latitude
    const seasonalVariation = Math.sin(Date.now() / (1000 * 60 * 60 * 24 * 365) * 2 * Math.PI) * 10;
    
    return {
      lat,
      lng,
      altitude: 0,
      wind_speed: Math.floor(Math.random() * 40) + 5,
      wind_direction: Math.floor(Math.random() * 360),
      temperature: Math.round(baseTemp + seasonalVariation + (Math.random() - 0.5) * 10),
      pressure: Math.round(1013 + (Math.random() - 0.5) * 50),
      humidity: Math.floor(Math.random() * 60) + 30,
      visibility: Math.round((Math.random() * 20 + 5) * 10) / 10,
      cloud_coverage: Math.floor(Math.random() * 100),
      precipitation: Math.random() > 0.7 ? Math.round(Math.random() * 10 * 10) / 10 : 0,
      recorded_at: new Date().toISOString(),
      data_source: 'mock'
    };
  }

  /**
   * Get high-altitude weather data (simulated for cruising altitudes)
   */
  static async getHighAltitudeWeather(lat: number, lng: number, altitude: number): Promise<WeatherData | null> {
    // For now, modify surface weather for altitude
    const surfaceWeather = await this.getCurrentWeather(lat, lng);
    if (!surfaceWeather) return null;

    // Adjust for altitude (roughly -2°C per 1000ft, stronger winds at altitude)
    const altitudeFeet = altitude;
    const tempAdjustment = -(altitudeFeet / 1000) * 2;
    const windAdjustment = Math.min(altitudeFeet / 1000, 3); // Max 3x wind speed increase

    return {
      ...surfaceWeather,
      altitude: altitudeFeet,
      temperature: surfaceWeather.temperature + tempAdjustment,
      wind_speed: Math.round(surfaceWeather.wind_speed * (1 + windAdjustment)),
      pressure: Math.round(surfaceWeather.pressure * Math.exp(-altitudeFeet / 27000)), // Barometric formula approximation
      data_source: `${surfaceWeather.data_source}_altitude_adjusted`
    };
  }

  /**
   * Convert degrees to radians
   */
  private static toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}