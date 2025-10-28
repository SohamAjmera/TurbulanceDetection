import pandas as pd
import numpy as np
import xgboost as xgb
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, accuracy_score
from sklearn.preprocessing import StandardScaler
import joblib
import json
import os

# Create sample training data
def create_sample_data():
    """Create sample training data for turbulence prediction"""
    np.random.seed(42)
    n_samples = 10000
    
    # Generate synthetic weather and flight data
    data = {
        'wind_speed': np.random.uniform(5, 150, n_samples),  # knots
        'wind_direction': np.random.uniform(0, 360, n_samples),  # degrees
        'temperature': np.random.uniform(-60, 40, n_samples),  # celsius
        'pressure': np.random.uniform(150, 1050, n_samples),  # hPa
        'humidity': np.random.uniform(0, 100, n_samples),  # percentage
        'visibility': np.random.uniform(0, 100, n_samples),  # km
        'cloud_coverage': np.random.uniform(0, 100, n_samples),  # percentage
        'precipitation': np.random.uniform(0, 50, n_samples),  # mm
        'altitude': np.random.uniform(0, 45000, n_samples),  # feet
        'aircraft_weight': np.random.uniform(0.6, 1.0, n_samples),  # normalized to max weight
        'aircraft_speed': np.random.uniform(200, 600, n_samples),  # knots
    }
    
    df = pd.DataFrame(data)
    
    # Create turbulence intensity based on realistic relationships
    # Higher wind speeds, pressure changes, and precipitation increase turbulence
    turbulence = (
        (df['wind_speed'] / 150) * 0.3 +
        (abs(df['pressure'] - 1013) / 100) * 0.2 +
        (df['precipitation'] / 50) * 0.2 +
        (df['cloud_coverage'] / 100) * 0.15 +
        (abs(df['altitude'] - 35000) / 45000) * 0.1 +
        np.random.normal(0, 0.05, n_samples)  # Add some noise
    )
    
    # Ensure turbulence is between 0 and 1
    turbulence = np.clip(turbulence, 0, 1)
    
    # Convert to categorical levels (0-4) for XGBoost
    df['turbulence_level'] = pd.cut(turbulence, bins=[0, 0.2, 0.4, 0.6, 0.8, 1.0], labels=[0, 1, 2, 3, 4], include_lowest=True)
    df['turbulence_level'] = df['turbulence_level'].astype(int)
    
    return df

def train_xgboost_model(df):
    """Train XGBoost model for turbulence prediction"""
    # Features and target
    feature_columns = [
        'wind_speed', 'wind_direction', 'temperature', 'pressure', 
        'humidity', 'visibility', 'cloud_coverage', 'precipitation', 
        'altitude', 'aircraft_weight', 'aircraft_speed'
    ]
    
    X = df[feature_columns]
    y = df['turbulence_level']
    
    # Split the data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Scale features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Train XGBoost classifier
    model = xgb.XGBClassifier(
        objective='multi:softprob',
        num_class=5,
        n_estimators=100,
        max_depth=6,
        learning_rate=0.1,
        random_state=42
    )
    
    model.fit(X_train_scaled, y_train)
    
    # Evaluate the model
    y_pred = model.predict(X_test_scaled)
    accuracy = accuracy_score(y_test, y_pred)
    
    print(f"Model Accuracy: {accuracy:.4f}")
    
    # Save the model and scaler
    joblib.dump(model, 'turbulence_xgboost_model.pkl')
    joblib.dump(scaler, 'turbulence_scaler.pkl')
    
    # Feature importance
    feature_importance = pd.DataFrame({
        'feature': feature_columns,
        'importance': model.feature_importances_
    }).sort_values('importance', ascending=False)
    
    print("\nFeature Importance:")
    print(feature_importance)
    
    return model, scaler

def predict_turbulence(model, scaler, input_data):
    """Predict turbulence level for given input data"""
    # Scale the input data
    input_scaled = scaler.transform([input_data])
    
    # Predict
    prediction = model.predict(input_scaled)[0]
    probabilities = model.predict_proba(input_scaled)[0]
    
    return {
        'predicted_level': int(prediction),
        'confidence': float(max(probabilities)),
        'probabilities': {
            'level_1': float(probabilities[0]),
            'level_2': float(probabilities[1]),
            'level_3': float(probabilities[2]),
            'level_4': float(probabilities[3]),
            'level_5': float(probabilities[4])
        }
    }

def main():
    """Main function to create data, train model, and test prediction"""
    print("Creating sample training data...")
    df = create_sample_data()
    print(f"Created {len(df)} training samples")
    
    print("\nTraining XGBoost model...")
    model, scaler = train_xgboost_model(df)
    
    print("\nTesting prediction with sample data...")
    # Sample input data for testing
    sample_input = [
        45.0,   # wind_speed
        180.0,  # wind_direction
        -20.0,  # temperature
        300.0,  # pressure
        30.0,   # humidity
        50.0,   # visibility
        60.0,   # cloud_coverage
        2.0,    # precipitation
        35000.0, # altitude
        0.8,    # aircraft_weight
        450.0   # aircraft_speed
    ]
    
    result = predict_turbulence(model, scaler, sample_input)
    print(f"Prediction result: {result}")
    
    print("\nModel training completed successfully!")

if __name__ == "__main__":
    main()