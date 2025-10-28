import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FlightApiService, Airport } from "@/services/flightApiService";
import { MapPin, Plane, Search, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface AirportSearchInputProps {
  label: string;
  placeholder: string;
  value: string;
  onAirportSelect: (airport: Airport) => void;
  className?: string;
}

export const AirportSearchInput = ({
  label,
  placeholder,
  value,
  onAirportSelect,
  className
}: AirportSearchInputProps) => {
  const [query, setQuery] = useState(value);
  const [results, setResults] = useState<Airport[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [recentSearches, setRecentSearches] = useState<Airport[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load recent searches from localStorage
    const saved = localStorage.getItem('recentAirportSearches');
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {
        console.error('Error loading recent searches:', e);
      }
    }
  }, []);

  useEffect(() => {
    const searchAirports = async () => {
      if (query.length < 2) {
        setResults([]);
        setShowResults(false);
        return;
      }

      setIsLoading(true);
      try {
        const airports = await FlightApiService.searchAirports(query);
        setResults(airports);
        setShowResults(true);
        setSelectedIndex(-1);
      } catch (error) {
        console.error('Search error:', error);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    };

    const timeoutId = setTimeout(searchAirports, 300);
    return () => clearTimeout(timeoutId);
  }, [query]);

  const handleAirportSelect = (airport: Airport) => {
    setQuery(`${airport.iata} - ${airport.name}`);
    setShowResults(false);
    onAirportSelect(airport);
    
    // Save to recent searches
    const updated = [
      airport,
      ...recentSearches.filter(a => a.iata !== airport.iata)
    ].slice(0, 5);
    
    setRecentSearches(updated);
    localStorage.setItem('recentAirportSearches', JSON.stringify(updated));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showResults || results.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < results.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : results.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && results[selectedIndex]) {
          handleAirportSelect(results[selectedIndex]);
        }
        break;
      case 'Escape':
        setShowResults(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const handleInputFocus = () => {
    if (query.length >= 2) {
      setShowResults(true);
    } else if (recentSearches.length > 0) {
      setShowResults(true);
    }
  };

  const handleInputBlur = () => {
    // Delay hiding results to allow for clicking
    setTimeout(() => setShowResults(false), 200);
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by this browser.');
      return;
    }

    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const nearbyAirports = await FlightApiService.getNearbyAirports(
            latitude, 
            longitude, 
            50
          );
          
          if (nearbyAirports.length > 0) {
            setResults(nearbyAirports);
            setShowResults(true);
            setQuery('Near you');
          }
        } catch (error) {
          console.error('Error finding nearby airports:', error);
        } finally {
          setIsLoading(false);
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        setIsLoading(false);
        alert('Unable to get your location. Please search manually.');
      }
    );
  };

  const AirportResultItem = ({ airport, index }: { airport: Airport; index: number }) => (
    <div
      className={cn(
        "flex items-center justify-between p-3 cursor-pointer transition-colors border-b last:border-b-0",
        index === selectedIndex ? "bg-aviation-blue/10" : "hover:bg-muted"
      )}
      onClick={() => handleAirportSelect(airport)}
    >
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 bg-aviation-blue/10 rounded-full">
          <Plane className="h-5 w-5 text-aviation-blue" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="font-mono text-xs">
              {airport.iata}
            </Badge>
            {airport.icao && (
              <Badge variant="secondary" className="font-mono text-xs">
                {airport.icao}
              </Badge>
            )}
          </div>
          <p className="font-medium text-sm">{airport.name}</p>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {airport.city}, {airport.country}
          </p>
        </div>
      </div>
      <div className="text-right text-xs text-muted-foreground">
        <p>{airport.lat.toFixed(2)}, {airport.lng.toFixed(2)}</p>
        {airport.elevation && <p>{airport.elevation}ft</p>}
      </div>
    </div>
  );

  return (
    <div className={cn("relative", className)}>
      <Label htmlFor={`airport-search-${label}`} className="mb-2 block">
        {label}
      </Label>
      
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            ref={inputRef}
            id={`airport-search-${label}`}
            type="text"
            placeholder={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={handleInputFocus}
            onBlur={handleInputBlur}
            onKeyDown={handleKeyDown}
            className="pl-10"
            autoComplete="off"
          />
          {isLoading && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <div className="animate-spin h-4 w-4 border-2 border-aviation-blue border-t-transparent rounded-full" />
            </div>
          )}
        </div>
        
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={getCurrentLocation}
          disabled={isLoading}
          title="Find nearby airports"
        >
          <MapPin className="h-4 w-4" />
        </Button>
      </div>

      {showResults && (
        <Card className="absolute top-full left-0 right-0 mt-1 z-50 max-h-80 overflow-hidden shadow-lg">
          <CardContent className="p-0">
            <div className="max-h-80 overflow-y-auto" ref={resultsRef}>
              {query.length < 2 && recentSearches.length > 0 && (
                <>
                  <div className="p-3 bg-muted/50 border-b">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      Recent Searches
                    </div>
                  </div>
                  {recentSearches.map((airport, index) => (
                    <AirportResultItem
                      key={`recent-${airport.iata}`}
                      airport={airport}
                      index={index}
                    />
                  ))}
                </>
              )}
              
              {query.length >= 2 && (
                <>
                  {results.length === 0 && !isLoading && (
                    <div className="p-4 text-center text-muted-foreground">
                      <Plane className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No airports found for "{query}"</p>
                      <p className="text-xs">Try searching by airport code, city, or airport name</p>
                    </div>
                  )}
                  
                  {results.map((airport, index) => (
                    <AirportResultItem
                      key={airport.iata}
                      airport={airport}
                      index={index}
                    />
                  ))}
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};