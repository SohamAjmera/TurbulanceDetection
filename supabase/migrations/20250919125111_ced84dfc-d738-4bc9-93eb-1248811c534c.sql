-- Create aircraft characteristics table
CREATE TABLE public.aircraft_types (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  model TEXT NOT NULL,
  manufacturer TEXT NOT NULL,
  wingspan DECIMAL(8,2), -- in meters
  length DECIMAL(8,2), -- in meters
  max_altitude INTEGER, -- in feet
  cruise_speed INTEGER, -- in knots
  turbulence_sensitivity DECIMAL(3,2) DEFAULT 1.0, -- scale 0.1-2.0
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create flight routes table
CREATE TABLE public.flight_routes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users,
  flight_number TEXT,
  departure_airport TEXT NOT NULL,
  arrival_airport TEXT NOT NULL,
  departure_lat DECIMAL(10,8) NOT NULL,
  departure_lng DECIMAL(11,8) NOT NULL,
  arrival_lat DECIMAL(10,8) NOT NULL,
  arrival_lng DECIMAL(11,8) NOT NULL,
  aircraft_type_id UUID REFERENCES public.aircraft_types,
  planned_altitude INTEGER, -- in feet
  planned_departure TIMESTAMP WITH TIME ZONE,
  planned_arrival TIMESTAMP WITH TIME ZONE,
  route_distance DECIMAL(10,2), -- in nautical miles
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create weather data table
CREATE TABLE public.weather_data (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lat DECIMAL(10,8) NOT NULL,
  lng DECIMAL(11,8) NOT NULL,
  altitude INTEGER NOT NULL, -- in feet
  wind_speed INTEGER, -- in knots
  wind_direction INTEGER, -- in degrees
  temperature DECIMAL(5,2), -- in celsius
  pressure DECIMAL(7,2), -- in hPa
  humidity INTEGER, -- percentage
  visibility DECIMAL(5,2), -- in km
  cloud_coverage INTEGER, -- percentage
  precipitation DECIMAL(5,2), -- in mm
  recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  data_source TEXT DEFAULT 'manual'
);

-- Create turbulence records table
CREATE TABLE public.turbulence_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  flight_route_id UUID REFERENCES public.flight_routes,
  lat DECIMAL(10,8) NOT NULL,
  lng DECIMAL(11,8) NOT NULL,
  altitude INTEGER NOT NULL, -- in feet
  intensity INTEGER NOT NULL CHECK (intensity BETWEEN 1 AND 5), -- 1=light, 5=extreme
  duration INTEGER, -- in minutes
  aircraft_type_id UUID REFERENCES public.aircraft_types,
  weather_conditions JSONB,
  pilot_report TEXT,
  automated_detection BOOLEAN DEFAULT false,
  recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create turbulence predictions table
CREATE TABLE public.turbulence_predictions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  flight_route_id UUID REFERENCES public.flight_routes,
  user_id UUID REFERENCES auth.users,
  prediction_data JSONB NOT NULL,
  confidence_score DECIMAL(4,3) CHECK (confidence_score BETWEEN 0 AND 1),
  risk_level TEXT CHECK (risk_level IN ('low', 'moderate', 'high', 'severe')),
  recommended_altitude INTEGER,
  recommended_route_adjustments TEXT,
  ai_model_used TEXT DEFAULT 'gpt-5-2025-08-07',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  valid_until TIMESTAMP WITH TIME ZONE
);

-- Enable Row Level Security
ALTER TABLE public.aircraft_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flight_routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weather_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.turbulence_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.turbulence_predictions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for aircraft_types (public read, admin write)
CREATE POLICY "Aircraft types are viewable by everyone" 
ON public.aircraft_types 
FOR SELECT 
USING (true);

-- Create RLS policies for flight_routes
CREATE POLICY "Users can view their own flight routes" 
ON public.flight_routes 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own flight routes" 
ON public.flight_routes 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own flight routes" 
ON public.flight_routes 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own flight routes" 
ON public.flight_routes 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create RLS policies for weather_data (read-only for authenticated users)
CREATE POLICY "Weather data is viewable by authenticated users" 
ON public.weather_data 
FOR SELECT 
USING (auth.role() = 'authenticated');

-- Create RLS policies for turbulence_records (read-only for authenticated users)
CREATE POLICY "Turbulence records are viewable by authenticated users" 
ON public.turbulence_records 
FOR SELECT 
USING (auth.role() = 'authenticated');

-- Create RLS policies for turbulence_predictions
CREATE POLICY "Users can view their own predictions" 
ON public.turbulence_predictions 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own predictions" 
ON public.turbulence_predictions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
NEW.updated_at = now();
RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_aircraft_types_updated_at
BEFORE UPDATE ON public.aircraft_types
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_flight_routes_updated_at
BEFORE UPDATE ON public.flight_routes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample aircraft types
INSERT INTO public.aircraft_types (model, manufacturer, wingspan, length, max_altitude, cruise_speed, turbulence_sensitivity) VALUES
('Boeing 737-800', 'Boeing', 35.8, 39.5, 41000, 453, 1.2),
('Airbus A320', 'Airbus', 35.8, 37.6, 39800, 447, 1.1),
('Boeing 777-300ER', 'Boeing', 64.8, 73.9, 43100, 490, 0.8),
('Airbus A350-900', 'Airbus', 64.8, 66.8, 43000, 488, 0.7),
('Embraer E190', 'Embraer', 28.7, 36.2, 41000, 447, 1.5),
('Cessna Citation CJ4', 'Cessna', 15.6, 16.3, 45000, 389, 1.8);

-- Insert sample weather data
INSERT INTO public.weather_data (lat, lng, altitude, wind_speed, wind_direction, temperature, pressure, humidity, visibility, cloud_coverage, precipitation, data_source) VALUES
(40.7128, -74.0060, 35000, 85, 270, -45, 250, 20, 50, 30, 0, 'automated'),
(34.0522, -118.2437, 37000, 65, 290, -48, 230, 15, 60, 20, 0, 'automated'),
(51.4700, -0.4543, 33000, 95, 250, -40, 280, 25, 45, 50, 0.2, 'automated');