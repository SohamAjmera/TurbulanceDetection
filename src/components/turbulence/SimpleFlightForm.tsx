import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarIcon, Clock, Plane } from "lucide-react";
import { AirportSearchInput } from "./AirportSearchInput";
import { FlightApiService, Airport } from "@/services/flightApiService";
import { useToast } from "@/hooks/use-toast";

interface SimpleFlightData {
  departure_airport: string;
  arrival_airport: string;
  departure_lat: number;
  departure_lng: number;
  arrival_lat: number;
  arrival_lng: number;
  departure_date: string;
  departure_time: string;
  route_distance: number;
}

interface SimpleFlightFormProps {
  onSubmit: (data: SimpleFlightData) => void;
  loading: boolean;
}

export const SimpleFlightForm = ({ onSubmit, loading }: SimpleFlightFormProps) => {
  const [departureAirport, setDepartureAirport] = useState<Airport | null>(null);
  const [arrivalAirport, setArrivalAirport] = useState<Airport | null>(null);
  const [departureDate, setDepartureDate] = useState("");
  const [departureTime, setDepartureTime] = useState("");
  const [routeInfo, setRouteInfo] = useState<{ distance: number; duration: number } | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    setDepartureDate(today);
    
    // Set default time to current time + 2 hours
    const now = new Date();
    now.setHours(now.getHours() + 2);
    const defaultTime = now.toTimeString().split(':').slice(0, 2).join(':');
    setDepartureTime(defaultTime);
  }, []);

  useEffect(() => {
    if (departureAirport && arrivalAirport) {
      const { distance, duration } = FlightApiService.calculateDistance(
        departureAirport.lat,
        departureAirport.lng,
        arrivalAirport.lat,
        arrivalAirport.lng
      );
      setRouteInfo({ distance, duration });
    } else {
      setRouteInfo(null);
    }
  }, [departureAirport, arrivalAirport]);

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

    if (!departureDate || !departureTime) {
      toast({
        title: "Missing Information", 
        description: "Please select departure date and time",
        variant: "destructive",
      });
      return;
    }

    const flightData: SimpleFlightData = {
      departure_airport: departureAirport.iata,
      arrival_airport: arrivalAirport.iata,
      departure_lat: departureAirport.lat,
      departure_lng: departureAirport.lng,
      arrival_lat: arrivalAirport.lat,
      arrival_lng: arrivalAirport.lng,
      departure_date: departureDate,
      departure_time: departureTime,
      route_distance: routeInfo?.distance || 0,
    };

    onSubmit(flightData);
  };

  const formatDuration = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plane className="h-6 w-6 text-blue-600" />
          Flight Turbulence Prediction
        </CardTitle>
        <CardDescription>
          Enter your flight route and departure time to check for turbulence conditions
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Airport Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <AirportSearchInput
                label="Departure Airport"
                placeholder="Search departure airport..."
                value={departureAirport ? `${departureAirport.iata} - ${departureAirport.name}` : ""}
                onAirportSelect={setDepartureAirport}
              />
            </div>
            
            <div className="space-y-4">
              <AirportSearchInput
                label="Arrival Airport"
                placeholder="Search arrival airport..."
                value={arrivalAirport ? `${arrivalAirport.iata} - ${arrivalAirport.name}` : ""}
                onAirportSelect={setArrivalAirport}
              />
            </div>
          </div>

          {/* Date and Time Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="departure_date" className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4" />
                Departure Date
              </Label>
              <Input
                id="departure_date"
                type="date"
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="departure_time" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Departure Time
              </Label>
              <Input
                id="departure_time"
                type="time"
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Route Information */}
          {routeInfo && departureAirport && arrivalAirport && (
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="pt-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Route</p>
                    <p className="font-semibold">{departureAirport.iata} → {arrivalAirport.iata}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Distance</p>
                    <p className="font-semibold">{routeInfo.distance.toLocaleString()} NM</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Est. Duration</p>
                    <p className="font-semibold">{formatDuration(routeInfo.duration)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Flight Date</p>
                    <p className="font-semibold">{new Date(`${departureDate}T${departureTime}`).toLocaleDateString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg"
            disabled={loading}
          >
            {loading ? "Analyzing..." : "Predict Turbulence"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};