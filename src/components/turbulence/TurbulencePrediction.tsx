import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, CheckCircle, Gauge, Navigation, Clock, Plane, Map, BarChart3, TrendingUp, History } from "lucide-react";
import { FlightMap } from "./FlightMap";
import { TurbulenceChart } from "./TurbulenceChart";
import { HistoricalAnalysis } from "./HistoricalAnalysis";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface TurbulenceSegment {
  segment: string;
  intensity: number;
  probability: number;
  altitude?: number;
  windSpeed?: number;
  temperature?: number;
}

interface WeatherFactor {
  factor: string;
  impact: number;
  confidence: number;
}

interface TurbulenceZone {
  lat: number;
  lng: number;
  intensity: number;
  radius: number;
}

interface PredictionData {
  overall_risk_level: 'low' | 'moderate' | 'high' | 'severe';
  confidence_score: number;
  turbulence_intensity_forecast: TurbulenceSegment[];
  recommended_altitude: number;
  altitude_alternatives: number[];
  recommended_route_adjustments: string;
  key_risk_factors: string[];
  timing_recommendations: string;
  passenger_comfort_rating: string;
  detailed_analysis: string;
  weather_factors?: WeatherFactor[];
  turbulence_zones?: TurbulenceZone[];
  flight_route?: {
    departureCoords: [number, number];
    arrivalCoords: [number, number];
    departureAirport: string;
    arrivalAirport: string;
  };
}

interface TurbulencePredictionProps {
  prediction: PredictionData;
  loading?: boolean;
  flightData?: {
    departureCoords: [number, number];
    arrivalCoords: [number, number];
    departureAirport: string;
    arrivalAirport: string;
  };
}

export const TurbulencePrediction = ({ prediction, loading = false, flightData }: TurbulencePredictionProps) => {
  // Generate mock turbulence zones based on prediction data
  const turbulenceZones = prediction.turbulence_zones || prediction.turbulence_intensity_forecast
    .filter(segment => segment.intensity > 2)
    .map((segment, index) => ({
      lat: flightData ? flightData.departureCoords[0] + (flightData.arrivalCoords[0] - flightData.departureCoords[0]) * (index + 1) / prediction.turbulence_intensity_forecast.length : 0,
      lng: flightData ? flightData.departureCoords[1] + (flightData.arrivalCoords[1] - flightData.departureCoords[1]) * (index + 1) / prediction.turbulence_intensity_forecast.length : 0,
      intensity: segment.intensity,
      radius: segment.intensity * 25000
    }));

  // Generate weather factors for analysis
  const weatherFactors = prediction.weather_factors || [
    { factor: 'Wind Speed', impact: 0.8, confidence: 0.9 },
    { factor: 'Pressure Systems', impact: 0.6, confidence: 0.7 },
    { factor: 'Temperature Gradients', impact: 0.7, confidence: 0.8 },
    { factor: 'Cloud Coverage', impact: 0.5, confidence: 0.6 },
    { factor: 'Seasonal Patterns', impact: 0.4, confidence: 0.8 },
  ];

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return 'bg-aviation-safe text-white';
      case 'moderate': return 'bg-accent text-accent-foreground';
      case 'high': return 'bg-aviation-warning text-white';
      case 'severe': return 'bg-aviation-turbulence text-white';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getIntensityIcon = (intensity: number) => {
    if (intensity <= 1) return <CheckCircle className="h-4 w-4 text-aviation-safe" />;
    if (intensity <= 2) return <Gauge className="h-4 w-4 text-aviation-warning" />;
    return <AlertTriangle className="h-4 w-4 text-aviation-turbulence" />;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="animate-spin">
                <Plane className="h-5 w-5 text-aviation-blue" />
              </div>
              <CardTitle>Analyzing Flight Conditions...</CardTitle>
            </div>
            <CardDescription>AI is processing weather data, aircraft characteristics, and historical patterns</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="h-4 bg-muted rounded animate-pulse" />
              <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
              <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overall Risk Assessment */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Gauge className="h-5 w-5" />
              Risk Assessment
            </span>
            <Badge className={getRiskColor(prediction.overall_risk_level)}>
              {prediction.overall_risk_level.toUpperCase()}
            </Badge>
          </CardTitle>
          <CardDescription>
            AI Confidence: {Math.round(prediction.confidence_score * 100)}%
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={prediction.confidence_score * 100} className="mb-4" />
          <p className="text-sm text-muted-foreground">{prediction.passenger_comfort_rating}</p>
        </CardContent>
      </Card>

      {/* Interactive Tabs */}
      <Tabs defaultValue="analysis" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="analysis" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Analysis
          </TabsTrigger>
          <TabsTrigger value="map" className="flex items-center gap-2">
            <Map className="h-4 w-4" />
            Flight Map
          </TabsTrigger>
          <TabsTrigger value="charts" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Charts
          </TabsTrigger>
          <TabsTrigger value="historical" className="flex items-center gap-2">
            <History className="h-4 w-4" />
            Historical
          </TabsTrigger>
          <TabsTrigger value="recommendations" className="flex items-center gap-2">
            <Navigation className="h-4 w-4" />
            Recommendations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="analysis">
          {/* Flight Segments Analysis */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Navigation className="h-5 w-5" />
                Flight Segments Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {prediction.turbulence_intensity_forecast.map((segment, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getIntensityIcon(segment.intensity)}
                      <div>
                        <p className="font-medium capitalize">{segment.segment}</p>
                        <p className="text-sm text-muted-foreground">
                          Intensity: {segment.intensity}/5
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{Math.round(segment.probability * 100)}%</p>
                      <p className="text-sm text-muted-foreground">Probability</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="map">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Map className="h-5 w-5" />
                Interactive Flight Route Map
              </CardTitle>
              <CardDescription>
                Visualizing turbulence zones and flight path
              </CardDescription>
            </CardHeader>
            <CardContent>
              {flightData ? (
                <FlightMap
                  departureCoords={flightData.departureCoords}
                  arrivalCoords={flightData.arrivalCoords}
                  departureAirport={flightData.departureAirport}
                  arrivalAirport={flightData.arrivalAirport}
                  turbulenceZones={turbulenceZones}
                />
              ) : (
                <div className="h-96 flex items-center justify-center border rounded-lg bg-muted">
                  <p className="text-muted-foreground">Flight route data not available for map visualization</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="charts">
          <TurbulenceChart
            segmentData={prediction.turbulence_intensity_forecast}
            weatherFactors={weatherFactors}
            riskLevel={prediction.overall_risk_level}
            confidenceScore={prediction.confidence_score}
          />
        </TabsContent>

        <TabsContent value="historical">
          <HistoricalAnalysis
            routeData={flightData ? {
              departureCoords: flightData.departureCoords,
              arrivalCoords: flightData.arrivalCoords,
              departureAirport: flightData.departureAirport,
              arrivalAirport: flightData.arrivalAirport
            } : undefined}
          />
        </TabsContent>

        <TabsContent value="recommendations">
          {/* Recommendations */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Navigation className="h-5 w-5" />
                  Altitude Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 bg-aviation-blue/10 rounded-lg">
                    <p className="font-medium text-aviation-blue">Recommended Altitude</p>
                    <p className="text-2xl font-bold">{prediction.recommended_altitude.toLocaleString()} ft</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-2">Alternative Altitudes:</p>
                    <div className="flex gap-2">
                      {prediction.altitude_alternatives.map((alt, index) => (
                        <Badge key={index} variant="outline">
                          {alt.toLocaleString()} ft
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Timing & Route
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium mb-1">Timing Recommendation:</p>
                    <p className="text-sm">{prediction.timing_recommendations}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-1">Route Adjustments:</p>
                    <p className="text-sm">{prediction.recommended_route_adjustments}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Risk Factors & Analysis */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Risk Factors & Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Key Risk Factors:</h4>
                  <ul className="space-y-1">
                    {prediction.key_risk_factors.map((factor, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm">
                        <div className="h-1.5 w-1.5 bg-aviation-warning rounded-full" />
                        {factor}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Detailed Analysis:</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {prediction.detailed_analysis}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};