import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from predict_turbulence import predict_turbulence_level, get_turbulence_description

def test_xgboost_model():
    """Test the XGBoost model with various inputs"""
    print("Testing XGBoost Turbulence Prediction Model")
    print("=" * 50)
    
    # Test case 1: Low turbulence conditions
    print("Test Case 1: Low turbulence conditions")
    result1 = predict_turbulence_level(
        wind_speed=15.0,        # Low wind
        wind_direction=180.0,
        temperature=15.0,       # Mild temperature
        pressure=1013.0,        # Standard pressure
        humidity=40.0,          # Moderate humidity
        visibility=80.0,        # Good visibility
        cloud_coverage=20.0,    # Light clouds
        precipitation=0.0,      # No precipitation
        altitude=35000.0,       # Standard cruising altitude
        aircraft_weight=0.7,    # Normal aircraft weight
        aircraft_speed=450.0    # Normal cruise speed
    )
    
    print(f"Predicted Level: {result1['predicted_level']}")
    print(f"Confidence: {result1['confidence']:.3f}")
    print(f"Description: {get_turbulence_description(result1['predicted_level'])}")
    print()
    
    # Test case 2: Moderate turbulence conditions
    print("Test Case 2: Moderate turbulence conditions")
    result2 = predict_turbulence_level(
        wind_speed=45.0,        # Moderate wind
        wind_direction=270.0,
        temperature=-10.0,      # Cold temperature
        pressure=980.0,         # Low pressure
        humidity=65.0,          # High humidity
        visibility=40.0,        # Moderate visibility
        cloud_coverage=60.0,    # Moderate cloud coverage
        precipitation=2.0,      # Light precipitation
        altitude=37000.0,       # Higher altitude
        aircraft_weight=0.8,    # Heavier aircraft
        aircraft_speed=480.0    # Faster speed
    )
    
    print(f"Predicted Level: {result2['predicted_level']}")
    print(f"Confidence: {result2['confidence']:.3f}")
    print(f"Description: {get_turbulence_description(result2['predicted_level'])}")
    print()
    
    # Test case 3: High turbulence conditions
    print("Test Case 3: High turbulence conditions")
    result3 = predict_turbulence_level(
        wind_speed=85.0,        # High wind
        wind_direction=90.0,
        temperature=-40.0,      # Very cold
        pressure=920.0,         # Very low pressure
        humidity=85.0,          # Very high humidity
        visibility=20.0,        # Poor visibility
        cloud_coverage=90.0,    # Heavy cloud coverage
        precipitation=15.0,     # Heavy precipitation
        altitude=40000.0,       # Very high altitude
        aircraft_weight=0.9,    # Heavy aircraft
        aircraft_speed=520.0    # High speed
    )
    
    print(f"Predicted Level: {result3['predicted_level']}")
    print(f"Confidence: {result3['confidence']:.3f}")
    print(f"Description: {get_turbulence_description(result3['predicted_level'])}")
    print()
    
    print("XGBoost model testing completed successfully!")

if __name__ == "__main__":
    test_xgboost_model()