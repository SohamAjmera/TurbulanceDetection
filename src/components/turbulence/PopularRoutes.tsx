import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FlightApiService, Airport } from "@/services/flightApiService";
import { Plane, MapPin, Clock, Route, TrendingUp } from "lucide-react";

interface PopularRoute {
  id: string;
  departure: Airport;
  arrival: Airport;
  distance: number;
  duration: number;
  frequency: string;
  popularity: number;
  airlines: string[];
}

interface PopularRoutesProps {
  onRouteSelect?: (departure: Airport, arrival: Airport) => void;
}

export const PopularRoutes = ({ onRouteSelect }: PopularRoutesProps) => {
  const [routes, setRoutes] = useState<PopularRoute[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPopularRoutes();
  }, []);

  const loadPopularRoutes = async () => {
    try {
      // Define popular international routes
      const popularRouteCodes = [
        { dep: 'JFK', arr: 'LAX' },
        { dep: 'LHR', arr: 'JFK' },
        { dep: 'DXB', arr: 'LHR' },
        { dep: 'NRT', arr: 'LAX' },
        { dep: 'CDG', arr: 'JFK' },
        { dep: 'SIN', arr: 'LHR' },
        { dep: 'HKG', arr: 'JFK' },
        { dep: 'FRA', arr: 'ORD' },
        { dep: 'ICN', arr: 'LAX' },
        { dep: 'SYD', arr: 'LAX' }
      ];

      const routePromises = popularRouteCodes.map(async (route, index) => {
        try {
          const departure = await FlightApiService.getAirportDetails(route.dep);
          const arrival = await FlightApiService.getAirportDetails(route.arr);
          
          if (departure && arrival) {
            const { distance, duration } = FlightApiService.calculateDistance(
              departure.lat, departure.lng, arrival.lat, arrival.lng
            );

            return {
              id: `${route.dep}-${route.arr}`,
              departure,
              arrival,
              distance,
              duration,
              frequency: ['Daily', 'Multiple daily', '3x daily', '2x daily'][Math.floor(Math.random() * 4)],
              popularity: 100 - index * 5,
              airlines: ['American Airlines', 'Delta Air Lines', 'United Airlines', 'British Airways', 'Emirates', 'Lufthansa'].slice(0, Math.floor(Math.random() * 3) + 1)
            };
          }
          return null;
        } catch (error) {
          console.error(`Error loading route ${route.dep}-${route.arr}:`, error);
          return null;
        }
      });

      const resolvedRoutes = await Promise.all(routePromises);
      setRoutes(resolvedRoutes.filter(Boolean) as PopularRoute[]);
    } catch (error) {
      console.error('Error loading popular routes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRouteSelect = (route: PopularRoute) => {
    if (onRouteSelect) {
      onRouteSelect(route.departure, route.arrival);
    }
  };

  const formatDuration = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const getRiskLevel = (distance: number): 'low' | 'moderate' | 'high' => {
    if (distance > 8000) return 'high';
    if (distance > 4000) return 'moderate';
    return 'low';
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return 'bg-green-500';
      case 'moderate': return 'bg-yellow-500';
      case 'high': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Route className="h-5 w-5" />
            Popular Routes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-20 bg-muted rounded animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Route className="h-5 w-5" />
          Popular Flight Routes
        </CardTitle>
        <CardDescription>
          Click any route to analyze turbulence predictions
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {routes.map((route) => {
            const riskLevel = getRiskLevel(route.distance);
            
            return (
              <div
                key={route.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                onClick={() => handleRouteSelect(route)}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <Plane className="h-4 w-4 text-aviation-blue" />
                      <span className="font-semibold">
                        {route.departure.iata} → {route.arrival.iata}
                      </span>
                    </div>
                    <Badge 
                      className={`${getRiskColor(riskLevel)} text-white text-xs`}
                    >
                      {riskLevel.toUpperCase()}
                    </Badge>
                  </div>
                  
                  <div className="text-sm text-muted-foreground mb-1">
                    {route.departure.city} → {route.arrival.city}
                  </div>
                  
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {route.distance.toLocaleString()} NM
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDuration(route.duration)}
                    </span>
                    <span className="flex items-center gap-1">
                      <TrendingUp className="h-3 w-3" />
                      {route.frequency}
                    </span>
                  </div>
                  
                  <div className="flex gap-1 mt-2">
                    {route.airlines.slice(0, 2).map((airline, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {airline.split(' ')[0]}
                      </Badge>
                    ))}
                    {route.airlines.length > 2 && (
                      <Badge variant="outline" className="text-xs">
                        +{route.airlines.length - 2}
                      </Badge>
                    )}
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-lg font-bold text-aviation-blue">
                    {route.popularity}%
                  </div>
                  <div className="text-xs text-muted-foreground">Popularity</div>
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="mt-4 pt-4 border-t">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={loadPopularRoutes}
            className="w-full"
          >
            Refresh Routes
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};