interface FlightInfo {
  flightNumber: string;
  airline: string;
  aircraftType: string;
  manufacturer: string;
  aircraftTypeId?: string;
}

export class FlightNumberService {
  
  /**
   * Extract airline code from flight number
   */
  static getAirlineFromFlightNumber(flightNumber: string): string {
    const match = flightNumber.match(/^([A-Z]{2,3})/);
    return match ? match[1] : '';
  }

  /**
   * Get flight information from flight number
   */
  static async getFlightInfo(flightNumber: string): Promise<FlightInfo | null> {
    try {
      const airlineCode = this.getAirlineFromFlightNumber(flightNumber.toUpperCase());
      const flightData = this.getFlightData(airlineCode, flightNumber);
      
      return flightData;
    } catch (error) {
      console.error('Error getting flight info:', error);
      return null;
    }
  }

  /**
   * Get flight data based on airline and flight number patterns
   */
  private static getFlightData(airlineCode: string, flightNumber: string): FlightInfo {
    const airlines = this.getAirlineData();
    const airline = airlines[airlineCode] || { name: 'Unknown Airline', commonAircraft: 'Boeing 737-800' };
    
    // Determine aircraft type based on flight number patterns
    let aircraftType = this.determineAircraftType(airlineCode, flightNumber);
    
    return {
      flightNumber: flightNumber.toUpperCase(),
      airline: airline.name,
      aircraftType: aircraftType.model,
      manufacturer: aircraftType.manufacturer,
      aircraftTypeId: aircraftType.id
    };
  }

  /**
   * Determine aircraft type based on airline and flight number
   */
  private static determineAircraftType(airlineCode: string, flightNumber: string) {
    const aircraftTypes = this.getAircraftTypes();
    const flightNum = parseInt(flightNumber.replace(/[A-Z]/g, ''));
    
    // Flight number patterns for different aircraft types
    switch (airlineCode) {
      case 'AA': // American Airlines
        if (flightNum >= 1 && flightNum <= 99) return aircraftTypes.boeing777;
        if (flightNum >= 100 && flightNum <= 299) return aircraftTypes.boeing737;
        if (flightNum >= 300 && flightNum <= 399) return aircraftTypes.airbusA321;
        return aircraftTypes.boeing737;
        
      case 'DL': // Delta
        if (flightNum >= 1 && flightNum <= 199) return aircraftTypes.airbusA320;
        if (flightNum >= 200 && flightNum <= 299) return aircraftTypes.boeing737;
        if (flightNum >= 400 && flightNum <= 499) return aircraftTypes.boeing777;
        return aircraftTypes.boeing737;
        
      case 'UA': // United
        if (flightNum >= 1 && flightNum <= 99) return aircraftTypes.boeing777;
        if (flightNum >= 100 && flightNum <= 299) return aircraftTypes.boeing737;
        if (flightNum >= 800 && flightNum <= 899) return aircraftTypes.boeing787;
        return aircraftTypes.boeing737;
        
      case 'BA': // British Airways
        if (flightNum >= 1 && flightNum <= 99) return aircraftTypes.airbusA350;
        if (flightNum >= 100 && flightNum <= 299) return aircraftTypes.boeing777;
        return aircraftTypes.airbusA320;
        
      case 'LH': // Lufthansa
        if (flightNum >= 400 && flightNum <= 499) return aircraftTypes.airbusA350;
        if (flightNum >= 500 && flightNum <= 599) return aircraftTypes.boeing747;
        return aircraftTypes.airbusA320;
        
      case 'EK': // Emirates
        if (flightNum >= 1 && flightNum <= 199) return aircraftTypes.airbusA380;
        if (flightNum >= 200 && flightNum <= 399) return aircraftTypes.boeing777;
        return aircraftTypes.boeing777;
        
      case 'QR': // Qatar Airways
        if (flightNum >= 1 && flightNum <= 99) return aircraftTypes.airbusA350;
        if (flightNum >= 100 && flightNum <= 199) return aircraftTypes.boeing777;
        return aircraftTypes.boeing787;
        
      default:
        // For unknown airlines, use common aircraft based on flight number
        if (flightNum >= 1 && flightNum <= 99) return aircraftTypes.boeing777;
        if (flightNum >= 100 && flightNum <= 599) return aircraftTypes.boeing737;
        if (flightNum >= 600 && flightNum <= 999) return aircraftTypes.airbusA320;
        return aircraftTypes.boeing737;
    }
  }

  /**
   * Get airline data mapping
   */
  private static getAirlineData() {
    return {
      'AA': { name: 'American Airlines', commonAircraft: 'Boeing 737-800' },
      'DL': { name: 'Delta Air Lines', commonAircraft: 'Boeing 737-800' },
      'UA': { name: 'United Airlines', commonAircraft: 'Boeing 737-800' },
      'WN': { name: 'Southwest Airlines', commonAircraft: 'Boeing 737-800' },
      'AS': { name: 'Alaska Airlines', commonAircraft: 'Boeing 737-800' },
      'B6': { name: 'JetBlue Airways', commonAircraft: 'Airbus A320' },
      'NK': { name: 'Spirit Airlines', commonAircraft: 'Airbus A320' },
      'F9': { name: 'Frontier Airlines', commonAircraft: 'Airbus A320' },
      'BA': { name: 'British Airways', commonAircraft: 'Boeing 777-300ER' },
      'LH': { name: 'Lufthansa', commonAircraft: 'Airbus A320' },
      'AF': { name: 'Air France', commonAircraft: 'Airbus A320' },
      'KL': { name: 'KLM', commonAircraft: 'Boeing 737-800' },
      'EK': { name: 'Emirates', commonAircraft: 'Boeing 777-300ER' },
      'QR': { name: 'Qatar Airways', commonAircraft: 'Boeing 787-8' },
      'TK': { name: 'Turkish Airlines', commonAircraft: 'Boeing 737-800' },
      'SQ': { name: 'Singapore Airlines', commonAircraft: 'Airbus A350-900' },
      'CX': { name: 'Cathay Pacific', commonAircraft: 'Airbus A350-900' },
      'NH': { name: 'ANA', commonAircraft: 'Boeing 787-8' },
      'JL': { name: 'JAL', commonAircraft: 'Boeing 787-8' },
      'CA': { name: 'Air China', commonAircraft: 'Boeing 737-800' },
      'MU': { name: 'China Eastern', commonAircraft: 'Airbus A320' },
      'CZ': { name: 'China Southern', commonAircraft: 'Boeing 737-800' }
    };
  }

  /**
   * Get aircraft types with IDs matching database
   */
  private static getAircraftTypes() {
    return {
      boeing737: {
        id: 'boeing-737-800',
        model: 'Boeing 737-800',
        manufacturer: 'Boeing'
      },
      boeing777: {
        id: 'boeing-777-300er',
        model: 'Boeing 777-300ER',
        manufacturer: 'Boeing'
      },
      boeing787: {
        id: 'boeing-787-8',
        model: 'Boeing 787-8',
        manufacturer: 'Boeing'
      },
      boeing747: {
        id: 'boeing-747-8',
        model: 'Boeing 747-8',
        manufacturer: 'Boeing'
      },
      airbusA320: {
        id: 'airbus-a320',
        model: 'Airbus A320',
        manufacturer: 'Airbus'
      },
      airbusA321: {
        id: 'airbus-a321',
        model: 'Airbus A321',
        manufacturer: 'Airbus'
      },
      airbusA350: {
        id: 'airbus-a350-900',
        model: 'Airbus A350-900',
        manufacturer: 'Airbus'
      },
      airbusA380: {
        id: 'airbus-a380',
        model: 'Airbus A380',
        manufacturer: 'Airbus'
      }
    };
  }

  /**
   * Validate flight number format
   */
  static isValidFlightNumber(flightNumber: string): boolean {
    // Flight number should be 2-3 letters followed by numbers
    const regex = /^[A-Z]{2,3}\d{1,4}$/i;
    return regex.test(flightNumber);
  }

  /**
   * Format flight number to standard format
   */
  static formatFlightNumber(flightNumber: string): string {
    return flightNumber.toUpperCase().replace(/\s+/g, '');
  }
}