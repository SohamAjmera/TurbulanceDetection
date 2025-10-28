interface Airport {
  iata: string;
  icao: string;
  name: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  timezone: string;
  elevation?: number;
}

interface AirportSearchResult {
  airports: Airport[];
  total: number;
}

interface FlightRoute {
  departure: Airport;
  arrival: Airport;
  distance: number;
  duration: number;
  airlines: string[];
}

export class FlightApiService {
  private static readonly API_KEY = import.meta.env.VITE_FLIGHT_API_KEY;
  private static readonly BASE_URL = 'https://api.aviationapi.com/v1';
  private static readonly BACKUP_URL = 'https://airlabs.co/api/v9';

  /**
   * Search for airports by name, city, or IATA/ICAO code
   */
  static async searchAirports(query: string): Promise<Airport[]> {
    try {
      // Always use fallback for now since we don't have a working aviation API
      return this.searchAirportsFallback(query);
    } catch (error) {
      console.error('Error searching airports:', error);
      return this.searchAirportsFallback(query);
    }
  }

  /**
   * Get airport details by IATA or ICAO code
   */
  static async getAirportDetails(code: string): Promise<Airport | null> {
    try {
      const response = await fetch(
        `${this.BASE_URL}/airports/${code}?key=${this.API_KEY}`
      );

      if (response.ok) {
        const data = await response.json();
        return this.formatSingleAirport(data);
      }

      return this.getAirportDetailsFallback(code);
    } catch (error) {
      console.error('Error getting airport details:', error);
      return this.getAirportDetailsFallback(code);
    }
  }

  /**
   * Get popular routes between two airports
   */
  static async getRouteInfo(departureCode: string, arrivalCode: string): Promise<FlightRoute | null> {
    try {
      const response = await fetch(
        `${this.BASE_URL}/routes?departure=${departureCode}&arrival=${arrivalCode}&key=${this.API_KEY}`
      );

      if (response.ok) {
        const data = await response.json();
        return this.formatRouteData(data);
      }

      return this.getRouteInfoFallback(departureCode, arrivalCode);
    } catch (error) {
      console.error('Error getting route info:', error);
      return this.getRouteInfoFallback(departureCode, arrivalCode);
    }
  }

  /**
   * Get nearby airports within a radius
   */
  static async getNearbyAirports(lat: number, lng: number, radius: number = 100): Promise<Airport[]> {
    try {
      const response = await fetch(
        `${this.BASE_URL}/airports/nearby?lat=${lat}&lng=${lng}&radius=${radius}&key=${this.API_KEY}`
      );

      if (response.ok) {
        const data = await response.json();
        return this.formatAirportData(data.airports || data);
      }

      return this.getNearbyAirportsFallback(lat, lng, radius);
    } catch (error) {
      console.error('Error getting nearby airports:', error);
      return this.getNearbyAirportsFallback(lat, lng, radius);
    }
  }

  /**
   * Calculate distance and flight time between airports
   */
  static calculateDistance(
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number
  ): { distance: number; duration: number } {
    const R = 3440.065; // Earth's radius in nautical miles
    const dLat = this.toRadians(lat2 - lat1);
    const dLng = this.toRadians(lng2 - lng1);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; // Distance in nautical miles
    
    // Estimate flight duration (assuming average commercial speed of 500 knots)
    const duration = (distance / 500) * 60; // Duration in minutes
    
    return { distance: Math.round(distance), duration: Math.round(duration) };
  }

  /**
   * Fallback airport search using comprehensive mock data
   */
  private static searchAirportsFallback(query: string): Airport[] {
    const allAirports = this.getMockAirports();
    const searchTerm = query.toLowerCase();
    
    return allAirports.filter(airport =>
      airport.iata.toLowerCase().includes(searchTerm) ||
      airport.icao.toLowerCase().includes(searchTerm) ||
      airport.name.toLowerCase().includes(searchTerm) ||
      airport.city.toLowerCase().includes(searchTerm) ||
      airport.country.toLowerCase().includes(searchTerm)
    ).slice(0, 20); // Limit to 20 results
  }

  /**
   * Fallback for airport details
   */
  private static getAirportDetailsFallback(code: string): Airport | null {
    const allAirports = this.getMockAirports();
    return allAirports.find(airport => 
      airport.iata.toLowerCase() === code.toLowerCase() ||
      airport.icao.toLowerCase() === code.toLowerCase()
    ) || null;
  }

  /**
   * Fallback for route information
   */
  private static getRouteInfoFallback(departureCode: string, arrivalCode: string): FlightRoute | null {
    const departure = this.getAirportDetailsFallback(departureCode);
    const arrival = this.getAirportDetailsFallback(arrivalCode);
    
    if (!departure || !arrival) return null;
    
    const { distance, duration } = this.calculateDistance(
      departure.lat, departure.lng, arrival.lat, arrival.lng
    );
    
    return {
      departure,
      arrival,
      distance,
      duration,
      airlines: ['American Airlines', 'Delta Air Lines', 'United Airlines']
    };
  }

  /**
   * Fallback for nearby airports
   */
  private static getNearbyAirportsFallback(lat: number, lng: number, radius: number): Airport[] {
    const allAirports = this.getMockAirports();
    
    return allAirports.filter(airport => {
      const { distance } = this.calculateDistance(lat, lng, airport.lat, airport.lng);
      return distance <= radius;
    }).sort((a, b) => {
      const distA = this.calculateDistance(lat, lng, a.lat, a.lng).distance;
      const distB = this.calculateDistance(lat, lng, b.lat, b.lng).distance;
      return distA - distB;
    }).slice(0, 10);
  }

  /**
   * Format airport data from API response
   */
  private static formatAirportData(data: any[]): Airport[] {
    return data.map(airport => this.formatSingleAirport(airport)).filter(Boolean) as Airport[];
  }

  /**
   * Format single airport from API response
   */
  private static formatSingleAirport(data: any): Airport | null {
    if (!data) return null;
    
    return {
      iata: data.iata || data.iata_code || '',
      icao: data.icao || data.icao_code || '',
      name: data.name || data.airport_name || '',
      city: data.city || data.city_name || '',
      country: data.country || data.country_name || '',
      lat: parseFloat(data.lat || data.latitude || 0),
      lng: parseFloat(data.lng || data.longitude || 0),
      timezone: data.timezone || 'UTC',
      elevation: data.elevation || data.alt || undefined
    };
  }

  /**
   * Format route data from API response
   */
  private static formatRouteData(data: any): FlightRoute | null {
    if (!data || !data.departure || !data.arrival) return null;
    
    return {
      departure: this.formatSingleAirport(data.departure)!,
      arrival: this.formatSingleAirport(data.arrival)!,
      distance: data.distance || 0,
      duration: data.duration || 0,
      airlines: data.airlines || []
    };
  }

  /**
   * Convert degrees to radians
   */
  private static toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Comprehensive mock airport data for fallback
   */
  private static getMockAirports(): Airport[] {
    return [
      // Major US Airports
      { iata: 'JFK', icao: 'KJFK', name: 'John F. Kennedy International Airport', city: 'New York', country: 'United States', lat: 40.6413, lng: -73.7781, timezone: 'America/New_York', elevation: 13 },
      { iata: 'LAX', icao: 'KLAX', name: 'Los Angeles International Airport', city: 'Los Angeles', country: 'United States', lat: 33.9425, lng: -118.4081, timezone: 'America/Los_Angeles', elevation: 125 },
      { iata: 'ORD', icao: 'KORD', name: 'Chicago O\'Hare International Airport', city: 'Chicago', country: 'United States', lat: 41.9786, lng: -87.9048, timezone: 'America/Chicago', elevation: 672 },
      { iata: 'MIA', icao: 'KMIA', name: 'Miami International Airport', city: 'Miami', country: 'United States', lat: 25.7932, lng: -80.2906, timezone: 'America/New_York', elevation: 8 },
      { iata: 'DFW', icao: 'KDFW', name: 'Dallas/Fort Worth International Airport', city: 'Dallas', country: 'United States', lat: 32.8998, lng: -97.0403, timezone: 'America/Chicago', elevation: 607 },
      { iata: 'SFO', icao: 'KSFO', name: 'San Francisco International Airport', city: 'San Francisco', country: 'United States', lat: 37.6213, lng: -122.3790, timezone: 'America/Los_Angeles', elevation: 13 },
      { iata: 'SEA', icao: 'KSEA', name: 'Seattle-Tacoma International Airport', city: 'Seattle', country: 'United States', lat: 47.4502, lng: -122.3088, timezone: 'America/Los_Angeles', elevation: 131 },
      { iata: 'ATL', icao: 'KATL', name: 'Hartsfield-Jackson Atlanta International Airport', city: 'Atlanta', country: 'United States', lat: 33.6407, lng: -84.4277, timezone: 'America/New_York', elevation: 1026 },
      { iata: 'BOS', icao: 'KBOS', name: 'Logan International Airport', city: 'Boston', country: 'United States', lat: 42.3656, lng: -71.0096, timezone: 'America/New_York', elevation: 20 },
      { iata: 'LAS', icao: 'KLAS', name: 'McCarran International Airport', city: 'Las Vegas', country: 'United States', lat: 36.0840, lng: -115.1537, timezone: 'America/Los_Angeles', elevation: 2181 },

      // Major European Airports
      { iata: 'LHR', icao: 'EGLL', name: 'London Heathrow Airport', city: 'London', country: 'United Kingdom', lat: 51.4700, lng: -0.4543, timezone: 'Europe/London', elevation: 25 },
      { iata: 'CDG', icao: 'LFPG', name: 'Charles de Gaulle Airport', city: 'Paris', country: 'France', lat: 49.0097, lng: 2.5479, timezone: 'Europe/Paris', elevation: 119 },
      { iata: 'FRA', icao: 'EDDF', name: 'Frankfurt Airport', city: 'Frankfurt', country: 'Germany', lat: 50.0379, lng: 8.5622, timezone: 'Europe/Berlin', elevation: 364 },
      { iata: 'AMS', icao: 'EHAM', name: 'Amsterdam Airport Schiphol', city: 'Amsterdam', country: 'Netherlands', lat: 52.3105, lng: 4.7683, timezone: 'Europe/Amsterdam', elevation: -11 },
      { iata: 'MAD', icao: 'LEMD', name: 'Madrid-Barajas Airport', city: 'Madrid', country: 'Spain', lat: 40.4839, lng: -3.5680, timezone: 'Europe/Madrid', elevation: 610 },
      { iata: 'FCO', icao: 'LIRF', name: 'Leonardo da Vinci International Airport', city: 'Rome', country: 'Italy', lat: 41.8003, lng: 12.2389, timezone: 'Europe/Rome', elevation: 13 },
      { iata: 'ZUR', icao: 'LSZH', name: 'Zurich Airport', city: 'Zurich', country: 'Switzerland', lat: 48.2467, lng: 8.5492, timezone: 'Europe/Zurich', elevation: 1416 },
      { iata: 'VIE', icao: 'LOWW', name: 'Vienna International Airport', city: 'Vienna', country: 'Austria', lat: 48.1103, lng: 16.5697, timezone: 'Europe/Vienna', elevation: 600 },

      // Major Indian Airports
      { iata: 'DEL', icao: 'VIDP', name: 'Indira Gandhi International Airport', city: 'New Delhi', country: 'India', lat: 28.5562, lng: 77.1000, timezone: 'Asia/Kolkata', elevation: 777 },
      { iata: 'BOM', icao: 'VABB', name: 'Chhatrapati Shivaji Maharaj International Airport', city: 'Mumbai', country: 'India', lat: 19.0896, lng: 72.8656, timezone: 'Asia/Kolkata', elevation: 39 },
      { iata: 'BLR', icao: 'VOBL', name: 'Kempegowda International Airport', city: 'Bangalore', country: 'India', lat: 13.1979, lng: 77.7063, timezone: 'Asia/Kolkata', elevation: 3000 },
      { iata: 'MAA', icao: 'VOMM', name: 'Chennai International Airport', city: 'Chennai', country: 'India', lat: 12.9941, lng: 80.1709, timezone: 'Asia/Kolkata', elevation: 52 },
      { iata: 'HYD', icao: 'VOHS', name: 'Rajiv Gandhi International Airport', city: 'Hyderabad', country: 'India', lat: 17.2313, lng: 78.4298, timezone: 'Asia/Kolkata', elevation: 2020 },
      { iata: 'CCU', icao: 'VECC', name: 'Netaji Subhas Chandra Bose International Airport', city: 'Kolkata', country: 'India', lat: 22.6547, lng: 88.4467, timezone: 'Asia/Kolkata', elevation: 16 },
      { iata: 'AMD', icao: 'VAAH', name: 'Sardar Vallabhbhai Patel International Airport', city: 'Ahmedabad', country: 'India', lat: 23.0772, lng: 72.6347, timezone: 'Asia/Kolkata', elevation: 189 },
      { iata: 'GOI', icao: 'VOGO', name: 'Goa International Airport', city: 'Goa', country: 'India', lat: 15.3808, lng: 73.8314, timezone: 'Asia/Kolkata', elevation: 150 },
      { iata: 'COK', icao: 'VOCI', name: 'Cochin International Airport', city: 'Kochi', country: 'India', lat: 10.1520, lng: 76.4019, timezone: 'Asia/Kolkata', elevation: 106 },
      { iata: 'JAI', icao: 'VIJP', name: 'Jaipur International Airport', city: 'Jaipur', country: 'India', lat: 26.8242, lng: 75.8122, timezone: 'Asia/Kolkata', elevation: 1263 },

      // Major Asian Airports
      { iata: 'NRT', icao: 'RJAA', name: 'Narita International Airport', city: 'Tokyo', country: 'Japan', lat: 35.7720, lng: 140.3929, timezone: 'Asia/Tokyo', elevation: 43 },
      { iata: 'HND', icao: 'RJTT', name: 'Haneda Airport', city: 'Tokyo', country: 'Japan', lat: 35.5494, lng: 139.7798, timezone: 'Asia/Tokyo', elevation: 21 },
      { iata: 'ICN', icao: 'RKSI', name: 'Incheon International Airport', city: 'Seoul', country: 'South Korea', lat: 37.4602, lng: 126.4407, timezone: 'Asia/Seoul', elevation: 7 },
      { iata: 'PEK', icao: 'ZBAA', name: 'Beijing Capital International Airport', city: 'Beijing', country: 'China', lat: 40.0799, lng: 116.6031, timezone: 'Asia/Shanghai', elevation: 116 },
      { iata: 'PVG', icao: 'ZSPD', name: 'Shanghai Pudong International Airport', city: 'Shanghai', country: 'China', lat: 31.1443, lng: 121.8083, timezone: 'Asia/Shanghai', elevation: 13 },
      { iata: 'HKG', icao: 'VHHH', name: 'Hong Kong International Airport', city: 'Hong Kong', country: 'Hong Kong', lat: 22.3080, lng: 113.9185, timezone: 'Asia/Hong_Kong', elevation: 28 },
      { iata: 'SIN', icao: 'WSSS', name: 'Singapore Changi Airport', city: 'Singapore', country: 'Singapore', lat: 1.3644, lng: 103.9915, timezone: 'Asia/Singapore', elevation: 22 },
      { iata: 'BKK', icao: 'VTBS', name: 'Suvarnabhumi Airport', city: 'Bangkok', country: 'Thailand', lat: 13.6900, lng: 100.7501, timezone: 'Asia/Bangkok', elevation: 2 },
      { iata: 'KUL', icao: 'WMKK', name: 'Kuala Lumpur International Airport', city: 'Kuala Lumpur', country: 'Malaysia', lat: 2.7456, lng: 101.7072, timezone: 'Asia/Kuala_Lumpur', elevation: 69 },
      { iata: 'CGK', icao: 'WIII', name: 'Soekarno-Hatta International Airport', city: 'Jakarta', country: 'Indonesia', lat: -6.1256, lng: 106.6559, timezone: 'Asia/Jakarta', elevation: 34 },
      { iata: 'MNL', icao: 'RPLL', name: 'Ninoy Aquino International Airport', city: 'Manila', country: 'Philippines', lat: 14.5086, lng: 121.0194, timezone: 'Asia/Manila', elevation: 75 },

      // Middle East & Africa
      { iata: 'DXB', icao: 'OMDB', name: 'Dubai International Airport', city: 'Dubai', country: 'United Arab Emirates', lat: 25.2532, lng: 55.3657, timezone: 'Asia/Dubai', elevation: 62 },
      { iata: 'DOH', icao: 'OTHH', name: 'Hamad International Airport', city: 'Doha', country: 'Qatar', lat: 25.2731, lng: 51.6080, timezone: 'Asia/Qatar', elevation: 13 },
      { iata: 'CAI', icao: 'HECA', name: 'Cairo International Airport', city: 'Cairo', country: 'Egypt', lat: 30.1219, lng: 31.4056, timezone: 'Africa/Cairo', elevation: 116 },
      { iata: 'JNB', icao: 'FAJS', name: 'O.R. Tambo International Airport', city: 'Johannesburg', country: 'South Africa', lat: -26.1367, lng: 28.2411, timezone: 'Africa/Johannesburg', elevation: 5558 },

      // Oceania
      { iata: 'SYD', icao: 'YSSY', name: 'Sydney Kingsford Smith Airport', city: 'Sydney', country: 'Australia', lat: -33.9399, lng: 151.1753, timezone: 'Australia/Sydney', elevation: 21 },
      { iata: 'MEL', icao: 'YMML', name: 'Melbourne Airport', city: 'Melbourne', country: 'Australia', lat: -37.6690, lng: 144.8410, timezone: 'Australia/Melbourne', elevation: 434 },
      { iata: 'AKL', icao: 'NZAA', name: 'Auckland Airport', city: 'Auckland', country: 'New Zealand', lat: -37.0082, lng: 174.7850, timezone: 'Pacific/Auckland', elevation: 23 },

      // South America
      { iata: 'GRU', icao: 'SBGR', name: 'São Paulo/Guarulhos International Airport', city: 'São Paulo', country: 'Brazil', lat: -23.4356, lng: -46.4731, timezone: 'America/Sao_Paulo', elevation: 2459 },
      { iata: 'GIG', icao: 'SBGL', name: 'Rio de Janeiro/Galeão International Airport', city: 'Rio de Janeiro', country: 'Brazil', lat: -22.8099, lng: -43.2505, timezone: 'America/Sao_Paulo', elevation: 28 },
      { iata: 'EZE', icao: 'SAEZ', name: 'Ezeiza International Airport', city: 'Buenos Aires', country: 'Argentina', lat: -34.8222, lng: -58.5358, timezone: 'America/Argentina/Buenos_Aires', elevation: 67 },
      { iata: 'BOG', icao: 'SKBO', name: 'El Dorado International Airport', city: 'Bogotá', country: 'Colombia', lat: 4.7016, lng: -74.1469, timezone: 'America/Bogota', elevation: 8361 },

      // Canada
      { iata: 'YYZ', icao: 'CYYZ', name: 'Toronto Pearson International Airport', city: 'Toronto', country: 'Canada', lat: 43.6777, lng: -79.6248, timezone: 'America/Toronto', elevation: 569 },
      { iata: 'YVR', icao: 'CYVR', name: 'Vancouver International Airport', city: 'Vancouver', country: 'Canada', lat: 49.1939, lng: -123.1844, timezone: 'America/Vancouver', elevation: 4 },
      { iata: 'YUL', icao: 'CYUL', name: 'Montréal-Pierre Elliott Trudeau International Airport', city: 'Montreal', country: 'Canada', lat: 45.4647, lng: -73.7447, timezone: 'America/Toronto', elevation: 118 },

      // More Asian Cities
      { iata: 'TPE', icao: 'RCTP', name: 'Taiwan Taoyuan International Airport', city: 'Taipei', country: 'Taiwan', lat: 25.0797, lng: 121.2342, timezone: 'Asia/Taipei', elevation: 106 },
      { iata: 'DMK', icao: 'VTBD', name: 'Don Mueang International Airport', city: 'Bangkok', country: 'Thailand', lat: 13.9126, lng: 100.6070, timezone: 'Asia/Bangkok', elevation: 9 },
      { iata: 'CAN', icao: 'ZGGG', name: 'Guangzhou Baiyun International Airport', city: 'Guangzhou', country: 'China', lat: 23.3924, lng: 113.2988, timezone: 'Asia/Shanghai', elevation: 11 }
    ];
  }
}

export type { Airport, AirportSearchResult, FlightRoute };