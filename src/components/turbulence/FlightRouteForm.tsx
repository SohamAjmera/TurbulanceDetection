import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Plane, MapPin, Route, Clock } from "lucide-react";
import { AirportSearchInput } from "./AirportSearchInput";
import { FlightApiService, Airport } from "@/services/flightApiService";
import { FlightNumberService } from "@/services/flightNumberService";

interface AircraftType {
  id: string;
  model: string;
  manufacturer: string;
  turbulence_sensitivity: number;
}

interface FlightRouteData {
  flight_number: string;
  departure_airport: string;
  arrival_airport: string;
  departure_lat: number;
  departure_lng: number;
  arrival_lat: number;
  arrival_lng: number;
  aircraft_type_id: string;
  planned_altitude: number;
  planned_departure: string;
  route_distance: number;
}

interface FlightRouteFormProps {
  onSubmit: (data: FlightRouteData & { aircraft: AircraftType }) => void;
  loading: boolean;
  selectedRoute?: { departure: Airport; arrival: Airport } | null;
}

export const FlightRouteForm = ({ onSubmit, loading, selectedRoute }: FlightRouteFormProps) => {
  const [aircraftTypes, setAircraftTypes] = useState<AircraftType[]>([]);
  const [departureAirport, setDepartureAirport] = useState<Airport | null>(null);
  const [arrivalAirport, setArrivalAirport] = useState<Airport | null>(null);
  const [routeInfo, setRouteInfo] = useState<{ distance: number; duration: number } | null>(null);
  const [flightInfo, setFlightInfo] = useState<any>(null);
  const [formData, setFormData] = useState<FlightRouteData>({
    flight_number: "",
    departure_airport: "",
    arrival_airport: "",
    departure_lat: 0,
    departure_lng: 0,
    arrival_lat: 0,
    arrival_lng: 0,
    aircraft_type_id: "",
    planned_altitude: 35000,
    planned_departure: "",
    route_distance: 0,
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchAircraftTypes();
  }, []);

  useEffect(() => {
    // Auto-populate from selected route
    if (selectedRoute) {
      setDepartureAirport(selectedRoute.departure);
      setArrivalAirport(selectedRoute.arrival);
      updateFormData("departure_airport", selectedRoute.departure.iata);
      updateFormData("departure_lat", selectedRoute.departure.lat);
      updateFormData("departure_lng", selectedRoute.departure.lng);
      updateFormData("arrival_airport", selectedRoute.arrival.iata);
      updateFormData("arrival_lat", selectedRoute.arrival.lat);
      updateFormData("arrival_lng", selectedRoute.arrival.lng);
    }
  }, [selectedRoute]);

  useEffect(() => {
    // Calculate route info when both airports are selected
    if (departureAirport && arrivalAirport) {
      const { distance, duration } = FlightApiService.calculateDistance(
        departureAirport.lat,
        departureAirport.lng,
        arrivalAirport.lat,
        arrivalAirport.lng
      );
      
      setRouteInfo({ distance, duration });
      updateFormData("route_distance", distance);
    } else {
      setRouteInfo(null);
    }
  }, [departureAirport, arrivalAirport]);

  const fetchAircraftTypes = async () => {
    const { data, error } = await supabase
      .from("aircraft_types")
      .select("*")
      .order("manufacturer, model");

    if (error) {
      toast({
        title: "Error",
        description: "Failed to fetch aircraft types",
        variant: "destructive",
      });
      return;
    }

    setAircraftTypes(data);
  };

  // Handle flight number change and auto-populate aircraft type
  const handleFlightNumberChange = async (flightNumber: string) => {
    updateFormData("flight_number", flightNumber);
    
    if (flightNumber.length >= 4) {
      try {
        const info = await FlightNumberService.getFlightInfo(flightNumber);
        if (info) {
          setFlightInfo(info);
          // Find matching aircraft type in database
          const matchingAircraft = aircraftTypes.find(aircraft => 
            aircraft.model === info.aircraftType || 
            aircraft.manufacturer === info.manufacturer
          );
          if (matchingAircraft) {
            updateFormData("aircraft_type_id", matchingAircraft.id);
            toast({
              title: "Aircraft Auto-Selected",
              description: `${info.airline} flight detected. Aircraft: ${info.aircraftType}`,
            });
          }
        }
      } catch (error) {
        console.error('Error getting flight info:', error);
      }
    }
  };

  const handleDepartureSelect = (airport: Airport) => {
    setDepartureAirport(airport);
    updateFormData("departure_airport", airport.iata);
    updateFormData("departure_lat", airport.lat);
    updateFormData("departure_lng", airport.lng);
  };

  const handleArrivalSelect = (airport: Airport) => {
    setArrivalAirport(airport);
    updateFormData("arrival_airport", airport.iata);
    updateFormData("arrival_lat", airport.lat);
    updateFormData("arrival_lng", airport.lng);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!departureAirport || !arrivalAirport) {
      toast({
        title: "Missing Information",
        description: "Please select both departure and arrival airports",
        variant: "destructive",
      });
      return;
    }

    if (!formData.aircraft_type_id) {
      toast({
        title: "Missing Information",
        description: "Please select an aircraft type",
        variant: "destructive",
      });
      return;
    }

    const selectedAircraft = aircraftTypes.find(a => a.id === formData.aircraft_type_id);
    if (!selectedAircraft) return;

    onSubmit({ ...formData, aircraft: selectedAircraft });
  };

  const updateFormData = (field: keyof FlightRouteData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Popular airports with coordinates for quick selection
  const popularAirports = [
    { code: "JFK", name: "John F. Kennedy International", lat: 40.6413, lng: -73.7781 },
    { code: "LAX", name: "Los Angeles International", lat: 33.9425, lng: -118.4081 },
    { code: "LHR", name: "London Heathrow", lat: 51.4700, lng: -0.4543 },
    { code: "DXB", name: "Dubai International", lat: 25.2532, lng: 55.3657 },
    { code: "NRT", name: "Tokyo Narita", lat: 35.7720, lng: 140.3929 },
    { code: "CDG", name: "Charles de Gaulle", lat: 49.0097, lng: 2.5479 },
  ];

  const selectPopularAirport = async (airport: typeof popularAirports[0], isDeparture: boolean) => {
    try {
      const airportDetails = await FlightApiService.getAirportDetails(airport.code);
      if (airportDetails) {
        if (isDeparture) {
          handleDepartureSelect(airportDetails);
        } else {
          handleArrivalSelect(airportDetails);
        }
      }
    } catch (error) {
      console.error('Error selecting popular airport:', error);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plane className="h-5 w-5 text-aviation-blue" />
          Flight Route Configuration
        </CardTitle>
        <CardDescription>
          Enter your flight details for AI-powered turbulence prediction
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="flight_number">Flight Number</Label>
              <Input
                id="flight_number"
                placeholder="AA123, DL456, UA789..."
                value={formData.flight_number}
                onChange={(e) => handleFlightNumberChange(e.target.value)}
              />
              {flightInfo && (
                <div className="text-sm text-aviation-blue">
                  ✈️ {flightInfo.airline} - {flightInfo.aircraftType}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="aircraft_type">Aircraft Type {flightInfo && '(Auto-selected)'}</Label>
              <Select 
                value={formData.aircraft_type_id}
                onValueChange={(value) => updateFormData("aircraft_type_id", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select aircraft" />
                </SelectTrigger>
                <SelectContent>
                  {aircraftTypes.map((aircraft) => (
                    <SelectItem key={aircraft.id} value={aircraft.id}>
                      {aircraft.manufacturer} {aircraft.model}
                      {flightInfo && aircraft.model === flightInfo.aircraftType && ' ✓'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-4">
            <AirportSearchInput
              label="Departure Airport"
              placeholder="Search for departure airport..."
              value={departureAirport ? `${departureAirport.iata} - ${departureAirport.name}` : ""}
              onAirportSelect={handleDepartureSelect}
            />
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {popularAirports.map((airport) => (
                <Button
                  key={airport.code}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => selectPopularAirport(airport, true)}
                  className="text-xs"
                >
                  {airport.code}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <AirportSearchInput
              label="Arrival Airport"
              placeholder="Search for arrival airport..."
              value={arrivalAirport ? `${arrivalAirport.iata} - ${arrivalAirport.name}` : ""}
              onAirportSelect={handleArrivalSelect}
            />
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {popularAirports.map((airport) => (
                <Button
                  key={airport.code}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => selectPopularAirport(airport, false)}
                  className="text-xs"
                >
                  {airport.code}
                </Button>
              ))}
            </div>
          </div>

          {/* Route Information Display */}
          {routeInfo && departureAirport && arrivalAirport && (
            <Card className="bg-aviation-blue/5 border-aviation-blue/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 mb-3">
                  <Route className="h-4 w-4 text-aviation-blue" />
                  <Label className="text-sm font-semibold">Route Information</Label>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Distance</p>
                    <p className="font-semibold">{routeInfo.distance.toLocaleString()} NM</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Est. Duration</p>
                    <p className="font-semibold">{Math.floor(routeInfo.duration / 60)}h {routeInfo.duration % 60}m</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Departure</p>
                    <p className="font-semibold">{departureAirport.city}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Arrival</p>
                    <p className="font-semibold">{arrivalAirport.city}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="planned_altitude">Planned Altitude (ft)</Label>
              <Input
                id="planned_altitude"
                type="number"
                placeholder="35000"
                value={formData.planned_altitude}
                onChange={(e) => updateFormData("planned_altitude", parseInt(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="planned_departure">Departure Time</Label>
              <Input
                id="planned_departure"
                type="datetime-local"
                value={formData.planned_departure}
                onChange={(e) => updateFormData("planned_departure", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="route_distance">Distance (NM)</Label>
              <Input
                id="route_distance"
                type="number"
                placeholder="Auto-calculated"
                value={formData.route_distance || ""}
                onChange={(e) => updateFormData("route_distance", parseFloat(e.target.value) || 0)}
                disabled={!!routeInfo}
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full bg-aviation-blue hover:bg-aviation-blue/90"
            disabled={loading}
          >
            {loading ? "Analyzing..." : "Predict Turbulence"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};