import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Cloud, Wind, Plane, ArrowLeft } from 'lucide-react';

interface SimpleTurbulenceResultProps {
  result: {
    turbulenceLevel: 'low' | 'moderate' | 'severe';
    probability: number;
    factors: string[];
    recommendation: string;
    route: {
      from: string;
      to: string;
      distance: number;
      duration: number;
    };
    weather: {
      conditions: string;
      windSpeed: number;
      visibility: string;
    };
  };
  onBack?: () => void;
}

const SimpleTurbulenceResult: React.FC<SimpleTurbulenceResultProps> = ({ result, onBack }) => {
  const getTurbulenceColor = (level: string) => {
    switch (level) {
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      case 'moderate': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'severe': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTurbulenceIcon = (level: string) => {
    switch (level) {
      case 'low': return <Cloud className="h-5 w-5" />;
      case 'moderate': return <Wind className="h-5 w-5" />;
      case 'severe': return <AlertTriangle className="h-5 w-5" />;
      default: return <Plane className="h-5 w-5" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Back Button */}
      {onBack && (
        <Button 
          onClick={onBack} 
          variant="outline" 
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          New Prediction
        </Button>
      )}
      {/* Main Turbulence Prediction */}
      <Card className="border-2">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-3 text-2xl">
            {getTurbulenceIcon(result.turbulenceLevel)}
            Turbulence Prediction
          </CardTitle>
          <CardDescription className="text-lg">
            {result.route.from} → {result.route.to}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center">
            <Badge 
              className={`text-lg px-6 py-3 ${getTurbulenceColor(result.turbulenceLevel)}`}
              variant="outline"
            >
              {result.turbulenceLevel.toUpperCase()} TURBULENCE
            </Badge>
            <p className="text-2xl font-bold mt-2">{result.probability}% Probability</p>
          </div>
          
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-800 mb-2">Recommendation:</h4>
            <p className="text-blue-700">{result.recommendation}</p>
          </div>
        </CardContent>
      </Card>

      {/* Flight Details */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plane className="h-5 w-5" />
              Flight Route
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Distance:</span>
              <span className="font-semibold">{result.route.distance.toLocaleString()} km</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Duration:</span>
              <span className="font-semibold">{Math.floor(result.route.duration / 60)}h {result.route.duration % 60}m</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cloud className="h-5 w-5" />
              Weather Conditions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Conditions:</span>
              <span className="font-semibold">{result.weather.conditions}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Wind Speed:</span>
              <span className="font-semibold">{result.weather.windSpeed} km/h</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Visibility:</span>
              <span className="font-semibold">{result.weather.visibility}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Contributing Factors */}
      <Card>
        <CardHeader>
          <CardTitle>Contributing Factors</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {result.factors.map((factor, index) => (
              <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-sm">{factor}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SimpleTurbulenceResult;