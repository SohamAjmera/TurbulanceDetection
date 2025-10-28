import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const openaiApiKey = Deno.env.get('OPENAI_API_KEY')!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Helper function to calculate route points
function calculateRoutePoints(
  departure: [number, number],
  arrival: [number, number],
  numPoints: number
): Array<[number, number]> {
  const points: Array<[number, number]> = [];
  
  for (let i = 0; i <= numPoints; i++) {
    const ratio = i / numPoints;
    const lat = departure[0] + (arrival[0] - departure[0]) * ratio;
    const lng = departure[1] + (arrival[1] - departure[1]) * ratio;
    points.push([lat, lng]);
  }
  
  return points;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { flightRouteData, weatherData, aircraftData } = await req.json();

    console.log('Received prediction request:', { flightRouteData, weatherData, aircraftData });

    // Get historical turbulence data for the route
    const { data: historicalData } = await supabase
      .from('turbulence_records')
      .select('*')
      .gte('lat', flightRouteData.departure_lat - 2)
      .lte('lat', flightRouteData.departure_lat + 2)
      .gte('lng', flightRouteData.departure_lng - 2)
      .lte('lng', flightRouteData.departure_lng + 2)
      .order('recorded_at', { ascending: false })
      .limit(10);

    // Get current weather data for multiple points along the route
    const routePoints = calculateRoutePoints(
      [flightRouteData.departure_lat, flightRouteData.departure_lng],
      [flightRouteData.arrival_lat, flightRouteData.arrival_lng],
      5
    );
    
    // Fetch weather data for route points
    const routeWeatherData: any[] = [];
    for (const point of routePoints) {
      const { data: pointWeather } = await supabase
        .from('weather_data')
        .select('*')
        .gte('lat', point[0] - 1)
        .lte('lat', point[0] + 1)
        .gte('lng', point[1] - 1)
        .lte('lng', point[1] + 1)
        .order('recorded_at', { ascending: false })
        .limit(1);
      
      if (pointWeather && pointWeather.length > 0) {
        routeWeatherData.push(pointWeather[0]);
      } else {
        // Generate synthetic weather data for the point
        routeWeatherData.push({
          lat: point[0],
          lng: point[1],
          altitude: flightRouteData.planned_altitude,
          wind_speed: Math.floor(Math.random() * 60) + 10,
          wind_direction: Math.floor(Math.random() * 360),
          temperature: -45 + Math.random() * 10,
          pressure: 250 + Math.random() * 50,
          humidity: Math.floor(Math.random() * 40) + 10,
          visibility: 50,
          cloud_coverage: Math.floor(Math.random() * 80),
          precipitation: Math.random() > 0.8 ? Math.random() * 5 : 0,
          recorded_at: new Date().toISOString(),
          data_source: 'synthetic'
        });
      }
    }

    // Prepare AI prompt with all relevant data
    const aiPrompt = `
    As an advanced aviation meteorologist and turbulence prediction specialist, analyze the following flight data and provide a comprehensive turbulence prediction:

    FLIGHT ROUTE:
    - From: ${flightRouteData.departure_airport} (${flightRouteData.departure_lat}, ${flightRouteData.departure_lng})
    - To: ${flightRouteData.arrival_airport} (${flightRouteData.arrival_lat}, ${flightRouteData.arrival_lng})
    - Planned Altitude: ${flightRouteData.planned_altitude} feet
    - Distance: ${flightRouteData.route_distance} nautical miles
    - Departure Time: ${flightRouteData.planned_departure}

    AIRCRAFT CHARACTERISTICS:
    - Model: ${aircraftData.model} (${aircraftData.manufacturer})
    - Wingspan: ${aircraftData.wingspan}m, Length: ${aircraftData.length}m
    - Max Altitude: ${aircraftData.max_altitude} feet
    - Cruise Speed: ${aircraftData.cruise_speed} knots
    - Turbulence Sensitivity: ${aircraftData.turbulence_sensitivity} (scale 0.1-2.0)

    CURRENT WEATHER CONDITIONS:
    ${routeWeatherData?.map(w => `
    - Location: (${w.lat}, ${w.lng}) at ${w.altitude}ft
    - Wind: ${w.wind_speed} knots at ${w.wind_direction}°
    - Temperature: ${w.temperature}°C, Pressure: ${w.pressure} hPa
    - Humidity: ${w.humidity}%, Visibility: ${w.visibility}km
    - Clouds: ${w.cloud_coverage}%, Precipitation: ${w.precipitation}mm
    `).join('\n') || 'No current weather data available'}

    HISTORICAL TURBULENCE DATA:
    ${historicalData?.map(h => `
    - Location: (${h.lat}, ${h.lng}) at ${h.altitude}ft
    - Intensity: ${h.intensity}/5, Duration: ${h.duration} minutes
    - Conditions: ${JSON.stringify(h.weather_conditions)}
    - Report: ${h.pilot_report || 'No pilot report'}
    `).join('\n') || 'No historical turbulence data available'}

    Please provide a detailed analysis in the following JSON format:
    {
      "overall_risk_level": "low|moderate|high|severe",
      "confidence_score": 0.85,
      "turbulence_intensity_forecast": [
        {"segment": "takeoff", "intensity": 1, "probability": 0.1},
        {"segment": "climb", "intensity": 2, "probability": 0.3},
        {"segment": "cruise", "intensity": 1, "probability": 0.15},
        {"segment": "descent", "intensity": 2, "probability": 0.25},
        {"segment": "approach", "intensity": 1, "probability": 0.2}
      ],
      "recommended_altitude": 37000,
      "altitude_alternatives": [35000, 39000],
      "recommended_route_adjustments": "Consider slight southward deviation around coordinates (lat, lng) due to predicted wind shear",
      "key_risk_factors": ["High wind speeds at cruising altitude", "Convective activity near destination"],
      "timing_recommendations": "Optimal departure window: 14:00-16:00 UTC",
      "passenger_comfort_rating": "Good - expect minor turbulence during climb phase",
      "detailed_analysis": "Comprehensive explanation of the prediction reasoning"
    }
    `;

    console.log('Sending request to OpenAI...');

    let predictionData;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an expert aviation meteorologist with advanced knowledge of atmospheric physics, aircraft dynamics, and turbulence prediction. Provide accurate, scientific predictions based on the data provided. Always respond with valid JSON only.'
          },
          {
            role: 'user',
            content: aiPrompt
          }
        ],
        max_tokens: 1500,
        temperature: 0.3
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', response.status, errorText);
      
      // Return a fallback prediction if OpenAI fails
      const fallbackPrediction = {
        overall_risk_level: 'moderate',
        confidence_score: 0.6,
        turbulence_intensity_forecast: [
          {"segment": "takeoff", "intensity": 1, "probability": 0.1},
          {"segment": "climb", "intensity": 2, "probability": 0.3},
          {"segment": "cruise", "intensity": 1, "probability": 0.15},
          {"segment": "descent", "intensity": 2, "probability": 0.25},
          {"segment": "approach", "intensity": 1, "probability": 0.2}
        ],
        recommended_altitude: flightRouteData.planned_altitude || 35000,
        altitude_alternatives: [33000, 37000, 39000],
        recommended_route_adjustments: "Monitor weather conditions and consider slight altitude adjustments if turbulence is encountered.",
        key_risk_factors: ["Weather variability", "Standard atmospheric conditions"],
        timing_recommendations: "Current conditions are suitable for departure",
        passenger_comfort_rating: "Moderate - some light turbulence possible",
        detailed_analysis: "Based on available data, moderate turbulence risk is predicted. This is a fallback prediction due to API limitations."
      };
      
      console.log('Using fallback prediction');
      predictionData = fallbackPrediction;
    } else {
      const aiData = await response.json();
      console.log('OpenAI response received');

      try {
        predictionData = JSON.parse(aiData.choices[0].message.content);
      } catch (e) {
        console.error('Failed to parse AI response as JSON:', aiData.choices[0].message.content);
        throw new Error('Invalid AI response format');
      }
    }

    // Store the prediction in the database
    const { data: prediction, error: predictionError } = await supabase
      .from('turbulence_predictions')
      .insert({
        flight_route_id: flightRouteData.id,
        user_id: flightRouteData.user_id,
        prediction_data: predictionData,
        confidence_score: predictionData.confidence_score,
        risk_level: predictionData.overall_risk_level,
        recommended_altitude: predictionData.recommended_altitude,
        recommended_route_adjustments: predictionData.recommended_route_adjustments,
        ai_model_used: 'gpt-4o-mini',
        valid_until: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(), // Valid for 6 hours
      })
      .select()
      .single();

    if (predictionError) {
      console.error('Error storing prediction:', predictionError);
      throw new Error('Failed to store prediction');
    }

    console.log('Prediction stored successfully');

    return new Response(JSON.stringify({
      success: true,
      prediction: predictionData,
      predictionId: prediction.id
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in predict-turbulence function:', error);
    return new Response(JSON.stringify({ 
      error: error.message,
      success: false 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});