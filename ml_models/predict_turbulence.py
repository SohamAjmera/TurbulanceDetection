import joblib
import numpy as np
import os

# Get the directory of this script
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))

def load_model():
    """Load the trained XGBoost model and scaler"""
    model_path = os.path.join(SCRIPT_DIR, 'turbulence_xgboost_model.pkl')
    scaler_path = os.path.join(SCRIPT_DIR, 'turbulence_scaler.pkl')
    
    if not os.path.exists(model_path) or not os.path.exists(scaler_path):
        raise FileNotFoundError("Model files not found. Please train the model first.")
    
    model = joblib.load(model_path)
    scaler = joblib.load(scaler_path)
    
    return model, scaler

def predict_turbulence_level(
    wind_speed, wind_direction, temperature, pressure,
    humidity, visibility, cloud_coverage, precipitation,
    altitude, aircraft_weight, aircraft_speed
):
    """
    Predict turbulence level using the trained XGBoost model
    
    Args:
        wind_speed: Wind speed in knots
        wind_direction: Wind direction in degrees
        temperature: Temperature in celsius
        pressure: Atmospheric pressure in hPa
        humidity: Humidity percentage
        visibility: Visibility in km
        cloud_coverage: Cloud coverage percentage
        precipitation: Precipitation in mm
        altitude: Flight altitude in feet
        aircraft_weight: Aircraft weight as fraction of max weight (0.0-1.0)
        aircraft_speed: Aircraft speed in knots
    
    Returns:
        dict: Prediction results including level, confidence, and probabilities
    """
    try:
        # Load model and scaler
        model, scaler = load_model()
        
        # Prepare input data
        input_data = np.array([
            wind_speed, wind_direction, temperature, pressure,
            humidity, visibility, cloud_coverage, precipitation,
            altitude, aircraft_weight, aircraft_speed
        ]).reshape(1, -1)
        
        # Scale the input data
        input_scaled = scaler.transform(input_data)
        
        # Predict
        prediction = model.predict(input_scaled)[0]
        probabilities = model.predict_proba(input_scaled)[0]
        
        # Convert back to 1-5 scale (model uses 0-4)
        predicted_level = int(prediction) + 1
        
        # Create result dictionary
        result = {
            'predicted_level': predicted_level,
            'confidence': float(max(probabilities)),
            'probabilities': {
                'level_1': float(probabilities[0]),
                'level_2': float(probabilities[1]),
                'level_3': float(probabilities[2]),
                'level_4': float(probabilities[3]),
                'level_5': float(probabilities[4])
            }
        }
        
        return result
        
    except Exception as e:
        raise Exception(f"Error in turbulence prediction: {str(e)}")

def get_turbulence_description(level):
    """Get a textual description of the turbulence level"""
    descriptions = {
        1: "Light - Occasional slight chopiness",
        2: "Moderate - Intermittent turbulence with slight altitude variations",
        3: "Strong - Frequent turbulence with noticeable altitude variations",
        4: "Severe - Continuous turbulence with large altitude variations",
        5: "Extreme - Violent turbulence that may require immediate altitude change"
    }
    return descriptions.get(level, "Unknown turbulence level")

# Example usage
if __name__ == "__main__":
    # Sample input data
    result = predict_turbulence_level(
        wind_speed=45.0,
        wind_direction=180.0,
        temperature=-20.0,
        pressure=300.0,
        humidity=30.0,
        visibility=50.0,
        cloud_coverage=60.0,
        precipitation=2.0,
        altitude=35000.0,
        aircraft_weight=0.8,
        aircraft_speed=450.0
    )
    
    print("Turbulence Prediction Result:")
    print(f"Predicted Level: {result['predicted_level']}")
    print(f"Confidence: {result['confidence']:.2f}")
    print(f"Description: {get_turbulence_description(result['predicted_level'])}")
    print("Probabilities:")
    for level, prob in result['probabilities'].items():
        print(f"  {level}: {prob:.3f}")