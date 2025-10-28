import os
import sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from train_turbulence_model import create_sample_data, train_xgboost_model

def generate_model():
    """Generate and save the XGBoost model"""
    print("Creating sample training data...")
    df = create_sample_data()
    print(f"Created {len(df)} training samples")
    
    print("\nTraining XGBoost model...")
    model, scaler = train_xgboost_model(df)
    
    print("\nModel saved successfully!")
    print("Files created:")
    print("- turbulence_xgboost_model.pkl")
    print("- turbulence_scaler.pkl")

if __name__ == "__main__":
    generate_model()