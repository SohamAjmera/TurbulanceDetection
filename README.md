# Smart Skies - Advanced Turbulence Prediction System

![Smart Skies](https://img.shields.io/badge/TurboPredict-AI-blue)
![React](https://img.shields.io/badge/React-18.3-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)
![Supabase](https://img.shields.io/badge/Supabase-Backend-green)
![XGBoost](https://img.shields.io/badge/XGBoost-Machine--Learning-orange)

## Overview

Smart Skies is a cutting-edge turbulence prediction system that leverages artificial intelligence, real-time weather data, and historical flight patterns to provide accurate turbulence forecasts for aviation safety and passenger comfort.

## 🚀 Features

### 🎯 Core Functionality
- **AI-Powered Predictions**: Advanced machine learning models using XGBoost for intelligent turbulence analysis
- **Real-Time Weather Integration**: Live weather data integration with multiple data sources
- **Simple Flight Form**: Easy-to-use interface requiring only departure airport, arrival airport, date and time
- **Interactive Results**: Clean, visual presentation of turbulence predictions
- **Global Airport Support**: Comprehensive database including Indian and Asian airports

### 📊 Advanced Analytics
- **Risk Assessment**: Color-coded risk levels with confidence scores
- **Weather Factor Analysis**: Detailed breakdown of contributing weather factors
- **Route Information**: Distance calculations and flight duration estimates
- **AI Recommendations**: Intelligent suggestions for safer flying conditions

## 🛠️ Technology Stack

### Frontend
- **React 18.3** - Modern React with hooks and context
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Radix UI** - Accessible component primitives
- **Vite** - Fast build tool and development server

### Backend
- **Supabase** - Backend-as-a-Service with PostgreSQL
- **Supabase Edge Functions** - Serverless functions for AI processing
- **PostgreSQL** - Robust database with real-time subscriptions

### AI & Data
- **XGBoost** - Advanced gradient boosting machine learning model for prediction analysis
- **Weather APIs** - Multiple weather data sources
- **Flight APIs** - Real-time flight and airport data

## 🚦 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account
- Weather API key
- Flight API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd clear-sky-pilot-main
   ```

2. **Install dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Environment Setup**
   Create `.env.local` file:
   ```env
   VITE_WEATHER_API_KEY=your_weather_api_key
   VITE_FLIGHT_API_KEY=your_flight_api_key
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

## 📈 Usage

### Simple Flight Prediction

1. **Enter Basic Flight Details**
   - Select departure airport
   - Select arrival airport
   - Choose departure date
   - Set departure time

2. **AI Analysis**
   - Real-time weather data fetching
   - Historical pattern analysis
   - XGBoost-powered risk assessment

3. **Results Dashboard**
   - Overall turbulence level (Low/Moderate/Severe)
   - Probability percentage
   - Contributing factors
   - Weather conditions
   - Route information
   - Recommendations

### XGBoost Machine Learning Model

The turbulence prediction system uses an XGBoost gradient boosting model trained on synthetic weather and flight data. The model considers factors such as:

- Wind speed and direction
- Atmospheric pressure
- Temperature
- Humidity
- Cloud coverage
- Precipitation
- Flight altitude
- Aircraft characteristics

The model outputs a turbulence level from 1-5 with associated confidence scores.

## 🔧 Configuration

### Environment Variables

```env
# Weather API
VITE_WEATHER_API_KEY=your_key

# Flight API
VITE_FLIGHT_API_KEY=your_key

# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

## 📱 Mobile Support

- Responsive design for mobile devices
- Touch-optimized interface
- Mobile-friendly form inputs
- Optimized result display

## 🚀 Deployment

### Frontend (Vercel/Netlify)
```bash
npm run build
# Deploy build folder
```

### Backend (Supabase)
```bash
supabase functions deploy
supabase db push
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- OpenAI for GPT-4o-mini API
- Supabase for backend infrastructure
- React team for the amazing framework
- Aviation meteorology community for data insights
- Open source contributors

---

**Built with ❤️ for aviation safety and innovation**