# Flask Backend - app.py (FIXED VERSION)
from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import joblib
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Load the model and preprocessors
try:
    model = joblib.load('house_price_model.pkl')
    scaler = joblib.load('scaler.pkl')
    label_encoders = joblib.load('label_encoders.pkl')
    feature_columns = joblib.load('feature_columns.pkl')
    print(" Model and preprocessors loaded successfully!")
except Exception as e:
    print(f" Error loading model: {e}")
    print("Please ensure you've run the Jupyter notebook first to generate the model files.")
    model = None
    scaler = None
    label_encoders = None
    feature_columns = None

# Load dataset for analytics
try:
    df = pd.read_csv('C:/Users/user/Desktop/Sazrin/HousePrice/Dataset/House_Price_Prediction_Dataset.csv')
    # Add house age feature
    df['HouseAge'] = 2024 - df['YearBuilt']
    print(" Dataset loaded for analytics!")
except Exception as e:
    print(f" Error loading dataset: {e}")
    df = None

# Helper function to convert numpy types to Python types
def convert_to_serializable(obj):
    """Convert numpy types to Python native types for JSON serialization"""
    if isinstance(obj, np.integer):
        return int(obj)
    elif isinstance(obj, np.floating):
        return float(obj)
    elif isinstance(obj, np.ndarray):
        return obj.tolist()
    elif isinstance(obj, pd.Series):
        return obj.tolist()
    elif isinstance(obj, dict):
        return {key: convert_to_serializable(value) for key, value in obj.items()}
    elif isinstance(obj, list):
        return [convert_to_serializable(item) for item in obj]
    else:
        return obj

@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        if model is None:
            return jsonify({
                'success': False,
                'error': 'Model not loaded. Please ensure model files are present.'
            }), 500
            
        # Get data from request
        data = request.json
        
        # Create input dataframe
        input_data = pd.DataFrame({
            'Area': [int(data['area'])],
            'Bedrooms': [int(data['bedrooms'])],
            'Bathrooms': [int(data['bathrooms'])],
            'Floors': [int(data['floors'])],
            'YearBuilt': [int(data['yearBuilt'])],
            'Location': [data['location']],
            'Condition': [data['condition']],
            'Garage': [data['garage']],
            'HouseAge': [2024 - int(data['yearBuilt'])]
        })
        
        # Encode categorical variables
        categorical_cols = ['Location', 'Condition', 'Garage']
        for col in categorical_cols:
            if col in input_data.columns:
                input_data[col] = label_encoders[col].transform(input_data[col])
        
        # Scale features
        input_scaled = scaler.transform(input_data)
        
        # Make prediction
        prediction = model.predict(input_scaled)[0]
        
        
        price_lkr = prediction * 20
        
        # Calculate confidence interval (using random forest's prediction std if available)
        if hasattr(model, 'estimators_'):
            predictions = np.array([tree.predict(input_scaled)[0] for tree in model.estimators_])
            std = np.std(predictions)
            confidence_low = (prediction - 1.96 * std) * 100
            confidence_high = (prediction + 1.96 * std) * 100
        else:
            confidence_low = price_lkr * 0.9
            confidence_high = price_lkr * 1.1
        
        return jsonify({
            'success': True,
            'prediction': {
                'price_lkr': round(float(price_lkr), 2),
                'price_usd': round(float(prediction), 2),
                'confidence_interval': {
                    'low': round(max(0, float(confidence_low)), 2),
                    'high': round(float(confidence_high), 2)
                },
                'formatted_price': f"Rs. {price_lkr:,.2f}"
            }
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 400

@app.route('/api/analytics', methods=['GET'])
def get_analytics():
    try:
        if df is None:
            return jsonify({'success': False, 'error': 'Dataset not loaded'}), 500
        
        # Calculate analytics with proper type conversion
        analytics = {
            'overview': {
                'total_properties': int(len(df)),
                'avg_price_lkr': float(df['Price'].mean() * 100),
                'min_price_lkr': float(df['Price'].min() * 100),
                'max_price_lkr': float(df['Price'].max() * 100),
                'avg_area': float(df['Area'].mean()),
                'avg_bedrooms': float(df['Bedrooms'].mean()),
                'avg_bathrooms': float(df['Bathrooms'].mean())
            },
            'price_by_location': {},
            'price_by_condition': {},
            'price_by_bedrooms': {},
            'price_distribution': {},
            'area_vs_price': {},
            'year_built_distribution': {},
            'garage_distribution': {},
            'recent_trends': {}
        }
        
        # Price by location
        price_by_location = df.groupby('Location')['Price'].mean() * 100
        analytics['price_by_location'] = {str(k): float(v) for k, v in price_by_location.items()}
        
        # Price by condition
        price_by_condition = df.groupby('Condition')['Price'].mean() * 100
        analytics['price_by_condition'] = {str(k): float(v) for k, v in price_by_condition.items()}
        
        # Price by bedrooms
        price_by_bedrooms = df.groupby('Bedrooms')['Price'].mean() * 100
        analytics['price_by_bedrooms'] = {str(k): float(v) for k, v in price_by_bedrooms.items()}
        
        # Price distribution
        hist, bins = np.histogram(df['Price'] * 100, bins=10)
        analytics['price_distribution'] = {
            'bins': [float(b) for b in bins],
            'counts': [int(h) for h in hist]
        }
        
        # Area vs Price (sample every 20th point for performance)
        sample_indices = list(range(0, len(df), 20))
        analytics['area_vs_price'] = {
            'area': [float(x) for x in df['Area'].iloc[sample_indices].values],
            'price': [float(x * 100) for x in df['Price'].iloc[sample_indices].values]
        }
        
        # Year built distribution
        year_counts = df['YearBuilt'].value_counts().sort_index()
        analytics['year_built_distribution'] = {str(k): int(v) for k, v in year_counts.items()}
        
        # Garage distribution
        garage_counts = df['Garage'].value_counts()
        analytics['garage_distribution'] = {str(k): int(v) for k, v in garage_counts.items()}
        
        # Recent trends (last 10 years)
        recent_years = sorted(df['YearBuilt'].unique())[-10:]
        avg_prices = []
        for year in recent_years:
            avg_price = df[df['YearBuilt'] == year]['Price'].mean() * 100
            avg_prices.append(float(avg_price))
        
        analytics['recent_trends'] = {
            'years': [int(y) for y in recent_years],
            'avg_prices': avg_prices
        }
        
        return jsonify({
            'success': True,
            'analytics': analytics
        })
        
    except Exception as e:
        import traceback
        print(f"Error in analytics: {e}")
        print(traceback.format_exc())
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/options', methods=['GET'])
def get_options():
    """Get available options for dropdowns"""
    try:
        options = {
            'locations': ['Downtown', 'Suburban', 'Urban', 'Rural'],
            'conditions': ['Excellent', 'Good', 'Fair', 'Poor'],
            'garage': ['Yes', 'No'],
            'bedrooms': list(range(1, 6)),
            'bathrooms': list(range(1, 5)),
            'floors': list(range(1, 4))
        }
        
        return jsonify({
            'success': True,
            'options': options
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None,
        'dataset_loaded': df is not None
    })

@app.route('/')
def home():
    return jsonify({
        'message': 'House Price Prediction API',
        'endpoints': {
            'POST /api/predict': 'Make price prediction',
            'GET /api/analytics': 'Get analytics data',
            'GET /api/options': 'Get dropdown options',
            'GET /api/health': 'Health check'
        }
    })

if __name__ == '__main__':
    print("\n" + "="*60)
    print(" House Price Prediction API")
    print("="*60)
    print("Server running on http://localhost:5000")
    print("Available endpoints:")
    print("  - POST /api/predict - Make price prediction")
    print("  - GET  /api/analytics - Get analytics data")
    print("  - GET  /api/options - Get dropdown options")
    print("  - GET  /api/health - Health check")
    print("="*60 + "\n")
    
    app.run(debug=True, port=5000, host='0.0.0.0')