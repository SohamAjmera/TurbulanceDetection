import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, Wind, Cloud, Thermometer, Gauge } from "lucide-react";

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

interface TurbulenceChartProps {
  segmentData: TurbulenceSegment[];
  weatherFactors: WeatherFactor[];
  riskLevel: 'low' | 'moderate' | 'high' | 'severe';
  confidenceScore: number;
}

export const TurbulenceChart = ({ 
  segmentData, 
  weatherFactors, 
  riskLevel, 
  confidenceScore 
}: TurbulenceChartProps) => {
  
  // Prepare data for intensity vs probability chart
  const intensityProbabilityData = segmentData.map(segment => ({
    name: segment.segment,
    intensity: segment.intensity,
    probability: segment.probability * 100,
    riskScore: segment.intensity * segment.probability * 20
  }));

  // Prepare data for weather factors radar chart
  const radarData = weatherFactors.map(factor => ({
    factor: factor.factor,
    impact: factor.impact * 100,
    confidence: factor.confidence * 100
  }));

  // Color schemes
  const riskColors = {
    low: '#22c55e',
    moderate: '#eab308', 
    high: '#f97316',
    severe: '#dc2626'
  };

  const COLORS = ['#3b82f6', '#ef4444', '#f59e0b', '#10b981', '#8b5cf6'];

  // Risk distribution data
  const riskDistribution = segmentData.map(segment => ({
    name: segment.segment,
    value: segment.intensity * segment.probability
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border rounded shadow-lg">
          <p className="font-semibold">{`${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {`${entry.dataKey}: ${entry.value}${entry.dataKey === 'probability' ? '%' : ''}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Risk Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Gauge className="h-5 w-5" />
              Risk Analysis Overview
            </span>
            <Badge 
              style={{ backgroundColor: riskColors[riskLevel] }}
              className="text-white"
            >
              {riskLevel.toUpperCase()} RISK
            </Badge>
          </CardTitle>
          <CardDescription>
            Confidence Score: {Math.round(confidenceScore * 100)}%
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs defaultValue="intensity" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="intensity">Intensity Analysis</TabsTrigger>
          <TabsTrigger value="weather">Weather Factors</TabsTrigger>
          <TabsTrigger value="distribution">Risk Distribution</TabsTrigger>
          <TabsTrigger value="trends">Flight Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="intensity">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Turbulence Intensity vs Probability
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={intensityProbabilityData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis yAxisId="left" label={{ value: 'Intensity (1-5)', angle: -90, position: 'insideLeft' }} />
                  <YAxis yAxisId="right" orientation="right" label={{ value: 'Probability (%)', angle: 90, position: 'insideRight' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Line 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="intensity" 
                    stroke="#ef4444" 
                    strokeWidth={3}
                    name="Intensity"
                  />
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="probability" 
                    stroke="#3b82f6" 
                    strokeWidth={3}
                    name="Probability (%)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="weather">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wind className="h-5 w-5" />
                Weather Factors Impact
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="factor" />
                  <PolarRadiusAxis domain={[0, 100]} />
                  <Radar name="Impact" dataKey="impact" stroke="#ef4444" fill="#ef4444" fillOpacity={0.3} strokeWidth={2} />
                  <Radar name="Confidence" dataKey="confidence" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} strokeWidth={2} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="distribution">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Risk Score by Segment</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={intensityProbabilityData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="riskScore" fill="#f59e0b" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Risk Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={riskDistribution}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${(value * 100).toFixed(1)}%`}
                    >
                      {riskDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Thermometer className="h-5 w-5" />
                Flight Profile Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={segmentData.filter(s => s.altitude && s.windSpeed)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="segment" />
                  <YAxis yAxisId="left" label={{ value: 'Altitude (ft)', angle: -90, position: 'insideLeft' }} />
                  <YAxis yAxisId="right" orientation="right" label={{ value: 'Wind Speed (kt)', angle: 90, position: 'insideRight' }} />
                  <Tooltip />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="altitude" stroke="#8b5cf6" strokeWidth={2} name="Altitude" />
                  <Line yAxisId="right" type="monotone" dataKey="windSpeed" stroke="#10b981" strokeWidth={2} name="Wind Speed" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};