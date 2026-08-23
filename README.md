# Farm Operations Management & Analytics Tool - Frontend

A modern, responsive web application for agricultural management. Built with React and Vite, providing comprehensive farm operations tracking, analytics, and optimization tools.

## 📋 Table of Contents
- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [Deployment](#deployment)
- [License](#license)

## 🎯 Overview

Farm Operations Management & Analytics Tool Frontend is a user-friendly React application for comprehensive farm management. Features real-time operation tracking, advanced analytics, crop management, and yield optimization.

**Live Demo**: [Coming Soon]
**Backend API**: https://github.com/PrinceMUGABE/Farm-Operations-Management-and-Analytics-Tool-Backend

## ✨ Features

### Farm Dashboard
- **Overview Metrics**: Total farm area, production stats
- **Current Operations**: Active farm tasks
- **Weather Information**: Real-time weather data
- **Upcoming Events**: Scheduled operations
- **Quick Actions**: Fast access to common tasks

### Farm Management
- **Farm Profiles**: Complete farm information
- **Land Management**: Track plots and land usage
- **Plot Details**: Soil composition, drainage, fertility
- **Map Integration**: Visual farm layout
- **Farm Settings**: Configure farm parameters

### Crop Management
- **Crop Tracking**: Monitor crops throughout lifecycle
- **Planting Schedule**: Plan and track plantings
- **Growth Stages**: Track crop development
- **Harvest Planning**: Schedule and manage harvests
- **Crop History**: Historical crop data
- **Yield Data**: Track yields by crop

### Operations Management
- **Task Scheduling**: Plan farm operations
- **Operation Log**: Record all activities
- **Equipment Management**: Track machinery
- **Worker Assignment**: Manage worker tasks
- **Cost Tracking**: Monitor operation costs
- **Completion Status**: Track task progress

### Resource Management
- **Inventory Tracking**: Seeds, fertilizers, pesticides
- **Supply Orders**: Manage supply chain
- **Usage Monitoring**: Track resource consumption
- **Stock Levels**: Monitor inventory levels
- **Cost Analysis**: Resource cost tracking
- **Waste Management**: Track waste and by-products

### Analytics & Insights
- **Yield Analytics**: Crop yield trends
- **Cost Analysis**: Financial performance
- **Performance Metrics**: KPIs and benchmarks
- **Trend Analysis**: Historical trends
- **Comparative Analysis**: Compare performance
- **Forecasting**: Predict future yields

### Weather Integration
- **Current Weather**: Real-time weather data
- **Weather Forecast**: 7-day weather forecast
- **Historical Data**: Past weather patterns
- **Alerts**: Weather warnings and alerts
- **Climate Data**: Long-term climate trends

### Financial Management
- **Cost Tracking**: Monitor expenses
- **Revenue Tracking**: Track crop sales
- **Profitability**: Analyze farm profitability
- **Budget Planning**: Create budgets
- **Financial Reports**: Generate statements
- **ROI Calculation**: Calculate return on investment

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | React 19.0+ |
| **Build Tool** | Vite 5.0+ |
| **Styling** | Tailwind CSS 3.3+ |
| **State Management** | React Context + Hooks |
| **HTTP Client** | Axios |
| **Charts** | Chart.js, Recharts |
| **Maps** | Leaflet, React-Leaflet |
| **Routing** | React Router v6 |
| **Date/Time** | date-fns |
| **Data Tables** | React Table |

## 📋 Prerequisites

- **Node.js 16.0+**
- **npm 8.0+**
- **Git**
- **Backend API running**

## 🚀 Installation

### 1. Clone Repository
```bash
git clone https://github.com/PrinceMUGABE/Farm-Operations-Management-and-Analytics-Tool-Frontend.git
cd Farm-Operations-Management-and-Analytics-Tool-Frontend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
Create `.env.local`:
```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_APP_NAME=Farm Operations
VITE_ENVIRONMENT=development
VITE_WEATHER_API_KEY=your_weather_api_key
VITE_MAP_CENTER_LAT=-1.9536
VITE_MAP_CENTER_LNG=29.8739
```

## 🏃 Running the Application

### Development Mode
```bash
npm run dev
```

Access at: `http://localhost:5173`

### Production Build
```bash
npm run build
npm run preview
```

## 📁 Project Structure

```
Farm-Operations-Management-and-Analytics-Tool-Frontend/
├── src/
│   ├── components/
│   │   ├── Dashboard/
│   │   │   ├── FarmDashboard.jsx
│   │   │   ├── MetricsCards.jsx
│   │   │   ├── WeatherWidget.jsx
│   │   │   └── QuickStats.jsx
│   │   ├── Farm/
│   │   │   ├── FarmList.jsx
│   │   │   ├── FarmForm.jsx
│   │   │   ├── PlotManagement.jsx
│   │   │   └── FarmMap.jsx
│   │   ├── Crops/
│   │   │   ├── CropList.jsx
│   │   │   ├── CropForm.jsx
│   │   │   ├── CropDetail.jsx
│   │   │   └── YieldTracking.jsx
│   │   ├── Operations/
│   │   │   ├── OperationList.jsx
│   │   │   ├── OperationForm.jsx
│   │   │   ├── TaskScheduler.jsx
│   │   │   └── OperationLog.jsx
│   │   ├── Resources/
│   │   │   ├── InventoryList.jsx
│   │   │   ├── UsageTracking.jsx
│   │   │   └── SupplyOrders.jsx
│   │   ├── Analytics/
│   │   │   ├── YieldAnalytics.jsx
│   │   │   ├── CostAnalysis.jsx
│   │   │   ├── Charts.jsx
│   │   │   └── Reports.jsx
│   │   ├── Weather/
│   │   │   ├── WeatherWidget.jsx
│   │   │   ├── Forecast.jsx
│   │   │   └── HistoricalData.jsx
│   │   └── Layout/
│   │       ├── Header.jsx
│   │       ├── Sidebar.jsx
│   │       └── Footer.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Farms.jsx
│   │   ├── FarmDetail.jsx
│   │   ├── Crops.jsx
│   │   ├── CropDetail.jsx
│   │   ├── Operations.jsx
│   │   ├── Resources.jsx
│   │   ├── Analytics.jsx
│   │   ├── Weather.jsx
│   │   ├── Reports.jsx
│   │   ├── Profile.jsx
│   │   ├── Settings.jsx
│   │   ├── Login.jsx
│   │   └── NotFound.jsx
│   ├── services/
│   │   ├── api.js
│   │   ├── farmService.js
│   │   ├── cropService.js
│   │   ├── operationService.js
│   │   ├── resourceService.js
│   │   ├── weatherService.js
│   │   ├── analyticsService.js
│   │   └── authService.js
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useFetch.js
│   │   ├── useWeather.js
│   │   └── useNotification.js
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   ├── FarmContext.jsx
│   │   └── AppContext.jsx
│   ├── utils/
│   │   ├── constants.js
│   │   ├── formatters.js
│   │   ├── calculations.js
│   │   └── helpers.js
│   ├── styles/
│   │   ├── index.css
│   │   ├── dashboard.css
│   │   └── maps.css
│   ├── App.jsx
│   └── main.jsx
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## 📊 Key Features Deep Dive

### Analytics Dashboard
- Crop yield trending
- Financial performance
- Resource utilization
- Operational efficiency
- Weather impact analysis

### Farm Operations
- Planting schedules
- Harvesting plans
- Equipment maintenance
- Worker assignments
- Cost optimization

### Weather Integration
- Real-time weather data
- Forecast alerts
- Historical patterns
- Climate analysis
- Seasonal planning

### Financial Tracking
- Expense monitoring
- Revenue tracking
- Profit calculation
- Budget management
- ROI analysis

## 📈 Reports Available

- Crop yield reports
- Financial statements
- Resource usage reports
- Environmental impact reports
- Operational efficiency reports
- Forecasting reports

## 🗺️ Map Features

- Farm visualization
- Plot mapping
- Weather data overlay
- Resource location tracking
- Operation activity mapping

## 🚀 Deployment

### Vercel
```bash
vercel
```

### Netlify
```bash
npm run build
netlify deploy --prod --dir=dist
```

## 📧 Contact

- **Email**: princemugabe567@gmail.com
- **GitHub**: https://github.com/PrinceMUGABE

## 📄 License

MIT License

---

**Version**: 1.0.0
**Last Updated**: January 2025
**Status**: ✅ Production Ready