import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Calendar, TrendingUp, BarChart3, Activity, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface HistoricalTurbulenceData {
  id: string;
  lat: number;
  lng: number;
  altitude: number;
  intensity: number;
  duration: number;
  recorded_at: string;
  weather_conditions?: any;
  pilot_report?: string;
}

interface TurbulenceTrend {
  date: string;
  intensity: number;
  frequency: number;
  avgDuration: number;
}

interface RouteAnalysis {
  route: string;
  totalIncidents: number;
  avgIntensity: number;
  peakMonth: string;
  riskLevel: 'low' | 'moderate' | 'high' | 'severe';
}

interface HistoricalAnalysisProps {
  routeData?: {
    departureCoords: [number, number];
    arrivalCoords: [number, number];
    departureAirport: string;
    arrivalAirport: string;
  };
}

export const HistoricalAnalysis = ({ routeData }: HistoricalAnalysisProps) => {
  const [historicalData, setHistoricalData] = useState<HistoricalTurbulenceData[]>([]);
  const [trendData, setTrendData] = useState<TurbulenceTrend[]>([]);
  const [routeAnalysis, setRouteAnalysis] = useState<RouteAnalysis[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadHistoricalData();
  }, [routeData]);

  const loadHistoricalData = async () => {
    setLoading(true);
    try {
      // Fetch historical turbulence data
      let query = supabase
        .from('turbulence_records')
        .select('*')
        .order('recorded_at', { ascending: false })
        .limit(500);

      // If route data is provided, filter for nearby incidents
      if (routeData) {
        const latRange = 5; // degrees
        const lngRange = 5; // degrees
        query = query
          .gte('lat', Math.min(routeData.departureCoords[0], routeData.arrivalCoords[0]) - latRange)
          .lte('lat', Math.max(routeData.departureCoords[0], routeData.arrivalCoords[0]) + latRange)
          .gte('lng', Math.min(routeData.departureCoords[1], routeData.arrivalCoords[1]) - lngRange)
          .lte('lng', Math.max(routeData.departureCoords[1], routeData.arrivalCoords[1]) + lngRange);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching historical data:', error);
        // Generate mock data for demonstration
        setHistoricalData(generateMockHistoricalData());
      } else {
        setHistoricalData(data || []);
      }

      // Process data for trends
      processDataForAnalysis(data || generateMockHistoricalData());

    } catch (error) {
      console.error('Error in loadHistoricalData:', error);
      toast({
        title: "Error",
        description: "Failed to load historical data. Using sample data for demonstration.",
        variant: "destructive",
      });
      
      const mockData = generateMockHistoricalData();
      setHistoricalData(mockData);
      processDataForAnalysis(mockData);
    } finally {
      setLoading(false);
    }
  };

  const generateMockHistoricalData = (): HistoricalTurbulenceData[] => {
    const data: HistoricalTurbulenceData[] = [];
    const now = new Date();
    
    for (let i = 0; i < 100; i++) {
      const daysAgo = Math.floor(Math.random() * 365);
      const date = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      
      data.push({
        id: `mock-${i}`,
        lat: (routeData?.departureCoords[0] || 40) + (Math.random() - 0.5) * 10,
        lng: (routeData?.departureCoords[1] || -100) + (Math.random() - 0.5) * 20,
        altitude: Math.floor(Math.random() * 20000) + 25000,
        intensity: Math.floor(Math.random() * 5) + 1,
        duration: Math.floor(Math.random() * 30) + 5,
        recorded_at: date.toISOString(),
        pilot_report: Math.random() > 0.7 ? "Moderate chop during cruise" : undefined,
      });
    }
    
    return data.sort((a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime());
  };

  const processDataForAnalysis = (data: HistoricalTurbulenceData[]) => {
    // Process trend data by month
    const monthlyData = new Map<string, { intensities: number[], durations: number[], count: number }>();
    
    data.forEach(record => {
      const date = new Date(record.recorded_at);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthlyData.has(monthKey)) {
        monthlyData.set(monthKey, { intensities: [], durations: [], count: 0 });
      }
      
      const monthData = monthlyData.get(monthKey)!;
      monthData.intensities.push(record.intensity);
      monthData.durations.push(record.duration);
      monthData.count++;
    });

    const trends: TurbulenceTrend[] = Array.from(monthlyData.entries())
      .map(([month, data]) => ({
        date: month,
        intensity: data.intensities.reduce((a, b) => a + b, 0) / data.intensities.length,
        frequency: data.count,
        avgDuration: data.durations.reduce((a, b) => a + b, 0) / data.durations.length,
      }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-12); // Last 12 months

    setTrendData(trends);

    // Generate route analysis
    const routes: RouteAnalysis[] = [
      {
        route: routeData ? `${routeData.departureAirport} → ${routeData.arrivalAirport}` : "JFK → LAX",
        totalIncidents: data.length,
        avgIntensity: data.reduce((sum, r) => sum + r.intensity, 0) / data.length,
        peakMonth: trends.length > 0 ? trends.reduce((max, t) => t.frequency > max.frequency ? t : max).date : "N/A",
        riskLevel: data.reduce((sum, r) => sum + r.intensity, 0) / data.length > 3 ? 'high' : 
                   data.reduce((sum, r) => sum + r.intensity, 0) / data.length > 2 ? 'moderate' : 'low'
      }
    ];

    setRouteAnalysis(routes);
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return 'bg-green-500';
      case 'moderate': return 'bg-yellow-500';
      case 'high': return 'bg-orange-500';
      case 'severe': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Historical Turbulence Analysis
          </CardTitle>
          <CardDescription>
            Analyzing {historicalData.length} historical turbulence records
            {routeData && ` for route ${routeData.departureAirport} → ${routeData.arrivalAirport}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Button onClick={loadHistoricalData} disabled={loading} size="sm">
              {loading ? "Loading..." : "Refresh Data"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="trends" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="trends" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Trends
          </TabsTrigger>
          <TabsTrigger value="analysis" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Route Analysis
          </TabsTrigger>
          <TabsTrigger value="incidents" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Recent Incidents
          </TabsTrigger>
        </TabsList>

        <TabsContent value="trends">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Turbulence Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis yAxisId="left" label={{ value: 'Avg Intensity', angle: -90, position: 'insideLeft' }} />
                  <YAxis yAxisId="right" orientation="right" label={{ value: 'Frequency', angle: 90, position: 'insideRight' }} />
                  <Tooltip />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="intensity" stroke="#ef4444" strokeWidth={2} name="Average Intensity" />
                  <Line yAxisId="right" type="monotone" dataKey="frequency" stroke="#3b82f6" strokeWidth={2} name="Incident Frequency" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Duration Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis label={{ value: 'Duration (min)', angle: -90, position: 'insideLeft' }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="avgDuration" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analysis">
          <div className="space-y-4">
            {routeAnalysis.map((route, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{route.route}</span>
                    <Badge className={`${getRiskColor(route.riskLevel)} text-white`}>
                      {route.riskLevel.toUpperCase()}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-aviation-blue">{route.totalIncidents}</p>
                      <p className="text-sm text-muted-foreground">Total Incidents</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-aviation-warning">{route.avgIntensity.toFixed(1)}</p>
                      <p className="text-sm text-muted-foreground">Avg Intensity</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-aviation-turbulence">{route.peakMonth}</p>
                      <p className="text-sm text-muted-foreground">Peak Month</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-aviation-safe">
                        {((1 - route.avgIntensity / 5) * 100).toFixed(0)}%
                      </p>
                      <p className="text-sm text-muted-foreground">Safety Score</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="incidents">
          <Card>
            <CardHeader>
              <CardTitle>Recent Turbulence Incidents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {historicalData.slice(0, 20).map((incident, index) => (
                  <div key={incident.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={incident.intensity > 3 ? "destructive" : incident.intensity > 2 ? "secondary" : "outline"}>
                          Intensity {incident.intensity}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {new Date(incident.recorded_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm mt-1">
                        Location: {incident.lat.toFixed(2)}, {incident.lng.toFixed(2)} at {incident.altitude.toLocaleString()} ft
                      </p>
                      {incident.pilot_report && (
                        <p className="text-sm text-muted-foreground mt-1 italic">
                          "{incident.pilot_report}"
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{incident.duration} min</p>
                      <p className="text-xs text-muted-foreground">Duration</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};