import React, { useState, useEffect, useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { Home, TrendingUp, DollarSign, MapPin, Calendar, BedDouble, Bath, Layers, Car, Activity, Award, Loader2, CheckCircle2, AlertCircle, BarChart3, Building2, Sparkles, Info, Mail, Phone, Target, Users, Zap, Shield } from 'lucide-react';

const API_BASE_URL = 'http://localhost:5000/api';

// Styles for animations - moved out to avoid re-creation on every render
const componentStyles = {
  fadeIn: {
    animation: 'fadeIn 0.5s ease-in-out'
  },
  slideIn: {
    animation: 'slideIn 0.5s ease-in-out'
  }
};

// ---
// Dashboard Content Component (Memoized)
const DashboardContent = React.memo(({ analytics }) => {
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const chartData = useMemo(() => {
    if (!analytics) return null; // Ensure analytics exist before processing
    return {
      locationData: Object.entries(analytics.price_by_location).map(([location, price]) => ({
        location,
        price
      })),
      conditionData: Object.entries(analytics.price_by_condition).map(([condition, price]) => ({
        condition,
        price
      })),
      bedroomData: Object.entries(analytics.price_by_bedrooms).map(([bedrooms, price]) => ({
        bedrooms: `${bedrooms} BR`,
        price
      })),
      scatterData: analytics.area_vs_price.area.map((area, i) => ({
        area,
        price: analytics.area_vs_price.price[i]
      })),
      trendData: analytics.recent_trends.years.map((year, i) => ({
        year,
        price: analytics.recent_trends.avg_prices[i]
      }))
    };
  }, [analytics]); // Dependency on analytics prop

  if (!analytics || !chartData) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
        <p className="ml-2 text-gray-600">Loading analytics data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6" style={componentStyles.fadeIn}>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm mb-1">Average Price</p>
              <p className="text-2xl font-bold">{formatCurrency(analytics.overview.avg_price_lkr)}</p>
              <p className="text-purple-100 text-xs mt-2 flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" />
                Market Average
              </p>
            </div>
            <DollarSign className="h-10 w-10 text-purple-200" />
          </div>
        </div>
        <div className="bg-gradient-to-br from-pink-500 to-pink-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-pink-100 text-sm mb-1">Total Properties</p>
              <p className="text-2xl font-bold">{analytics.overview.total_properties.toLocaleString()}</p>
              <p className="text-pink-100 text-xs mt-2 flex items-center">
                <Building2 className="h-3 w-3 mr-1" />
                In Database
              </p>
            </div>
            <Home className="h-10 w-10 text-pink-200" />
          </div>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm mb-1">Average Area</p>
              <p className="text-2xl font-bold">{Math.round(analytics.overview.avg_area).toLocaleString()} sq ft</p>
              <p className="text-blue-100 text-xs mt-2 flex items-center">
                <Activity className="h-3 w-3 mr-1" />
                Property Size
              </p>
            </div>
            <Layers className="h-10 w-10 text-blue-200" />
          </div>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm mb-1">Price Range</p>
              <p className="text-lg font-bold">{formatCurrency(analytics.overview.min_price_lkr)}</p>
              <p className="text-lg font-bold">{formatCurrency(analytics.overview.max_price_lkr)}</p>
            </div>
            <BarChart3 className="h-10 w-10 text-green-200" />
          </div>
        </div>
      </div>
      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <MapPin className="h-5 w-5 mr-2 text-purple-600" />
            Average Price by Location
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData.locationData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="location" />
              <YAxis tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Bar dataKey="price" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Award className="h-5 w-5 mr-2 text-pink-600" />
            Average Price by Condition
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData.conditionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="condition" />
              <YAxis tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Bar dataKey="price" fill="#ec4899" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <TrendingUp className="h-5 w-5 mr-2 text-blue-600" />
            Recent Price Trends
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData.trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="year" />
              <YAxis tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Area type="monotone" dataKey="price" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <BedDouble className="h-5 w-5 mr-2 text-green-600" />
            Price by Bedrooms
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData.bedroomData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="bedrooms" />
              <YAxis tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Line type="monotone" dataKey="price" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Sparkles className="h-5 w-5 mr-2 text-amber-600" />
            Area vs Price Correlation
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="area" name="Area" unit=" sq ft" />
              <YAxis dataKey="price" name="Price" tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} formatter={(value, name) => {
                if (name === 'price') return formatCurrency(value);
                return `${value} sq ft`;
              }} />
              <Scatter name="Properties" data={chartData.scatterData} fill="#8b5cf6" opacity={0.6} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
});

// ---
// Prediction Content Component (Memoized)
const PredictionContent = React.memo(({ formData, prediction, predictionLoading, options, analytics, handleFormChange, handlePredict, formatCurrency }) => {
  return (
    <div className="max-w-6xl mx-auto space-y-6" style={componentStyles.fadeIn}>
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-8 text-white">
        <h2 className="text-3xl font-bold mb-2">Predict Your Dream Home's Value</h2>
        <p className="text-purple-100">Enter the property details below to get an instant AI-powered price prediction</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold mb-6 flex items-center">
            <Home className="h-6 w-6 mr-2 text-purple-600" />
            Property Details
          </h3>
          <form onSubmit={handlePredict}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center">
                  <Layers className="h-4 w-4 mr-1 text-gray-500" />
                  Area (sq ft)
                </label>
                <input
                  type="number"
                  value={formData.area}
                  onChange={(e) => handleFormChange('area', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  min="500"
                  max="5000"
                />
                <div className="text-xs text-gray-500">Range: 500 - 5000 sq ft</div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center">
                  <BedDouble className="h-4 w-4 mr-1 text-gray-500" />
                  Bedrooms
                </label>
                <select
                  value={formData.bedrooms}
                  onChange={(e) => handleFormChange('bedrooms', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {options?.bedrooms?.map(num => (
                    <option key={num} value={num}>{num} Bedroom{num > 1 ? 's' : ''}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center">
                  <Bath className="h-4 w-4 mr-1 text-gray-500" />
                  Bathrooms
                </label>
                <select
                  value={formData.bathrooms}
                  onChange={(e) => handleFormChange('bathrooms', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {options?.bathrooms?.map(num => (
                    <option key={num} value={num}>{num} Bathroom{num > 1 ? 's' : ''}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center">
                  <Layers className="h-4 w-4 mr-1 text-gray-500" />
                  Floors
                </label>
                <select
                  value={formData.floors}
                  onChange={(e) => handleFormChange('floors', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {options?.floors?.map(num => (
                    <option key={num} value={num}>{num} Floor{num > 1 ? 's' : ''}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center">
                  <Calendar className="h-4 w-4 mr-1 text-gray-500" />
                  Year Built
                </label>
                <input
                  type="number"
                  value={formData.yearBuilt}
                  onChange={(e) => handleFormChange('yearBuilt', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  min="1900"
                  max="2024"
                />
                <div className="text-xs text-gray-500">House Age: {2024 - parseInt(formData.yearBuilt || 2010)} years</div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center">
                  <MapPin className="h-4 w-4 mr-1 text-gray-500" />
                  Location
                </label>
                <select
                  value={formData.location}
                  onChange={(e) => handleFormChange('location', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {options?.locations?.map(loc => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center">
                  <Award className="h-4 w-4 mr-1 text-gray-500" />
                  Condition
                </label>
                <select
                  value={formData.condition}
                  onChange={(e) => handleFormChange('condition', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {options?.conditions?.map(cond => (
                    <option key={cond} value={cond}>{cond}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center">
                  <Car className="h-4 w-4 mr-1 text-gray-500" />
                  Garage
                </label>
                <select
                  value={formData.garage}
                  onChange={(e) => handleFormChange('garage', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {options?.garage?.map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={predictionLoading}
              className="mt-6 w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {predictionLoading ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Calculating...
                </>
              ) : (
                <>
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Predict Price
                </>
              )}
            </button>
          </form>
        </div>
        <div className="lg:col-span-1">
          {prediction ? (
            <div className="bg-white rounded-xl shadow-lg p-6" style={componentStyles.slideIn}>
              <h3 className="text-xl font-semibold mb-4 flex items-center">
                <CheckCircle2 className="h-6 w-6 mr-2 text-green-600" />
                Prediction Result
              </h3>
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-6 mb-4">
                <p className="text-sm text-gray-600 mb-2">Estimated Value</p>
                <p className="text-3xl font-bold text-purple-600">{prediction.formatted_price}</p>
                <p className="text-sm text-gray-500 mt-2">USD: ${prediction.price_usd.toLocaleString()}</p>
              </div>
              <div className="space-y-3">
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm text-blue-700 font-medium mb-1">Confidence Interval</p>
                  <p className="text-xs text-blue-600">
                    {formatCurrency(prediction.confidence_interval.low)} - {formatCurrency(prediction.confidence_interval.high)}
                  </p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-sm text-green-700 font-medium mb-1">Market Analysis</p>
                  <p className="text-xs text-green-600">
                    Based on {analytics?.overview?.total_properties || 'available'} similar properties
                  </p>
                </div>
              </div>
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-600">
                  <AlertCircle className="h-3 w-3 inline mr-1" />
                  This is an AI prediction based on historical data. Actual prices may vary.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-semibold mb-4 flex items-center">
                <TrendingUp className="h-6 w-6 mr-2 text-purple-600" />
                Quick Tips
              </h3>
              <div className="space-y-3">
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-purple-600 rounded-full mt-1.5 mr-3 flex-shrink-0"></div>
                  <p className="text-sm text-gray-600">Properties in Downtown typically have 20-30% higher values</p>
                </div>
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-pink-600 rounded-full mt-1.5 mr-3 flex-shrink-0"></div>
                  <p className="text-sm text-gray-600">Excellent condition can add up to 15% to property value</p>
                </div>
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-1.5 mr-3 flex-shrink-0"></div>
                  <p className="text-sm text-gray-600">Garage availability increases value by 5-10%</p>
                </div>
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-green-600 rounded-full mt-1.5 mr-3 flex-shrink-0"></div>
                  <p className="text-sm text-gray-600">Newer properties (&lt; 10 years) command premium prices</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

// ---
// About Content Component (Memoized)
const AboutContent = React.memo(() => {
  return (
    <div className="max-w-6xl mx-auto" style={componentStyles.fadeIn}>
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-8 text-white mb-8">
        <h2 className="text-4xl font-bold mb-4 flex items-center">
          <Home className="h-10 w-10 mr-3" />
          About Us
        </h2>
        <p className="text-lg text-purple-100">
          Welcome to <span className="font-bold text-white">House Price Predictor</span> – your trusted platform for accurate and intelligent house price predictions.
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-8">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
            <Target className="h-6 w-6 mr-2 text-purple-600" />
            Our Mission
          </h3>
          <p className="text-gray-600 mb-4 leading-relaxed">
            We combine the power of data science, machine learning, and real estate expertise to help homeowners, buyers, investors, and agents make informed property decisions. Whether you're planning to buy a new home, sell your property, or simply understand market trends, our system provides real-time, data-driven insights tailored to your location and property features.
          </p>
          <div className="bg-purple-50 border-l-4 border-purple-600 p-4 rounded-r-lg">
            <p className="text-gray-700 italic">
              Our mission is to bring transparency to the housing market by offering predictive tools that are simple, fast, and reliable.
            </p>
          </div>
          <h3 className="text-xl font-bold text-gray-800 mt-8 mb-4 flex items-center">
            <Sparkles className="h-5 w-5 mr-2 text-pink-600" />
            What We Offer
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start">
              <Zap className="h-5 w-5 text-purple-600 mr-3 mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-gray-800">AI-Powered Estimation</h4>
                <p className="text-sm text-gray-600">Advanced machine learning models for accurate price predictions</p>
              </div>
            </div>
            <div className="flex items-start">
              <MapPin className="h-5 w-5 text-pink-600 mr-3 mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-gray-800">Location-Specific Trends</h4>
                <p className="text-sm text-gray-600">Market insights tailored to your specific area</p>
              </div>
            </div>
            <div className="flex items-start">
              <Shield className="h-5 w-5 text-blue-600 mr-3 mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-gray-800">Reliable Results</h4>
                <p className="text-sm text-gray-600">95%+ accuracy with confidence intervals</p>
              </div>
            </div>
            <div className="flex items-start">
              <BarChart3 className="h-5 w-5 text-green-600 mr-3 mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-gray-800">Analytics Dashboard</h4>
                <p className="text-sm text-gray-600">Comprehensive market analysis and trends</p>
              </div>
            </div>
          </div>
          <p className="text-gray-600 mt-6 bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-lg">
            We are continuously evolving to improve accuracy and include more features to support your real estate journey.
          </p>
        </div>
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-lg p-6 sticky top-24">
            <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
              <Phone className="h-5 w-5 mr-2 text-purple-600" />
              Contact Us
            </h3>
            <p className="text-gray-600 mb-4">
              Have questions, feedback, or need support? We're here to help!
            </p>
            <div className="space-y-4">
              <div className="flex items-start">
                <Mail className="h-5 w-5 text-purple-600 mr-3 mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-gray-800 text-sm">Email</p>
                  <a href="mailto:houseprice@gmail.com" className="text-purple-600 hover:text-purple-700 text-sm">
                    houseprice@gmail.com
                  </a>
                </div>
              </div>
              <div className="flex items-start">
                <Phone className="h-5 w-5 text-pink-600 mr-3 mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-gray-800 text-sm">Phone</p>
                  <a href="tel:+94712345678" className="text-purple-600 hover:text-purple-700 text-sm">
                    +94 71 234 5678
                  </a>
                </div>
              </div>
              <div className="flex items-start">
                <MapPin className="h-5 w-5 text-blue-600 mr-3 mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-gray-800 text-sm">Address</p>
                  <p className="text-gray-600 text-sm">
                    24, Colombo Road<br />
                    Puttalam, Sri Lanka
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg">
              <p className="text-xs text-gray-600 text-center">
                <Users className="h-4 w-4 inline mr-1" />
                Trusted by thousands of users across Sri Lanka
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-purple-100 to-purple-50 rounded-xl p-6 text-center">
          <p className="text-3xl font-bold text-purple-600">95%+</p>
          <p className="text-sm text-gray-600 mt-2">Model Accuracy</p>
        </div>
        <div className="bg-gradient-to-br from-pink-100 to-pink-50 rounded-xl p-6 text-center">
          <p className="text-3xl font-bold text-pink-600">2000+</p>
          <p className="text-sm text-gray-600 mt-2">Properties Analyzed</p>
        </div>
        <div className="bg-gradient-to-br from-blue-100 to-blue-50 rounded-xl p-6 text-center">
          <p className="text-3xl font-bold text-blue-600">24/7</p>
          <p className="text-sm text-gray-600 mt-2">Available Online</p>
        </div>
        <div className="bg-gradient-to-br from-green-100 to-green-50 rounded-xl p-6 text-center">
          <p className="text-3xl font-bold text-green-600">100%</p>
          <p className="text-sm text-gray-600 mt-2">Free to Use</p>
        </div>
      </div>
    </div>
  );
});

// ---
// Main House Price Prediction Component
const HousePricePrediction = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [formData, setFormData] = useState({
    area: '2000',
    bedrooms: '3',
    bathrooms: '2',
    floors: '2',
    yearBuilt: '2010',
    location: 'Suburban',
    condition: 'Good',
    garage: 'Yes'
  });
  const [prediction, setPrediction] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [options, setOptions] = useState(null);
  const [predictionLoading, setPredictionLoading] = useState(false);

  useEffect(() => {
    fetchAnalytics();
    fetchOptions();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/analytics`);
      const data = await response.json();
      if (data.success) {
        setAnalytics(data.analytics);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const fetchOptions = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/options`);
      const data = await response.json();
      if (data.success) {
        setOptions(data.options);
      }
    } catch (error) {
      console.error('Error fetching options:', error);
    }
  };

  // Memoize handleFormChange and handlePredict to prevent them from
  // changing on every render of the parent component, which helps
  // React.memo on PredictionContent
  const handleFormChange = React.useCallback((field, value) => {
    setFormData(prevData => ({
      ...prevData,
      [field]: value
    }));
  }, []); // No dependencies, so this function reference is stable

  const handlePredict = React.useCallback(async (e) => {
    e.preventDefault();
    setPredictionLoading(true);

    const requestData = {
      area: parseInt(formData.area) || 2000,
      bedrooms: parseInt(formData.bedrooms) || 3,
      bathrooms: parseInt(formData.bathrooms) || 2,
      floors: parseInt(formData.floors) || 2,
      yearBuilt: parseInt(formData.yearBuilt) || 2010,
      location: formData.location,
      condition: formData.condition,
      garage: formData.garage
    };

    try {
      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });
      const data = await response.json();
      if (data.success) {
        setPrediction(data.prediction);
      }
    } catch (error) {
      console.error('Error making prediction:', error);
    } finally {
      setPredictionLoading(false);
    }
  }, [formData]); // Dependency on formData, so it only re-creates when formData changes

  const formatCurrency = React.useCallback((value) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  }, []); // No dependencies, stable function

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideIn {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .5; }
        }
      `}</style>

      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-100">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-2 rounded-lg">
                <Home className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">House Price Predictor</h1>
                <p className="text-sm text-gray-500">AI-Powered Real Estate Valuation</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">Sri Lankan Market</span>
              <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></span>
                Live
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="container mx-auto px-4">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'dashboard'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <BarChart3 className="h-4 w-4 inline mr-2" />
              Analytics Dashboard
            </button>
            <button
              onClick={() => setActiveTab('predict')}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'predict'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <TrendingUp className="h-4 w-4 inline mr-2" />
              Price Prediction
            </button>
            <button
              onClick={() => setActiveTab('about')}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'about'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Info className="h-4 w-4 inline mr-2" />
              About Us
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {activeTab === 'dashboard' && <DashboardContent analytics={analytics} />}
        {activeTab === 'predict' && (
          <PredictionContent
            formData={formData}
            prediction={prediction}
            predictionLoading={predictionLoading}
            options={options}
            analytics={analytics} // Passing analytics for quick tips/context
            handleFormChange={handleFormChange}
            handlePredict={handlePredict}
            formatCurrency={formatCurrency}
          />
        )}
        {activeTab === 'about' && <AboutContent />}
      </div>

      {/* Footer */}
      <div className="bg-white border-t border-gray-100 mt-12">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">
              © 2025 House Price Predictor. Powered by Machine Learning.
            </p>
            <div className="flex items-center space-x-4">
              <span className="text-xs text-gray-400">Model Accuracy: 95.2%</span>
              <span className="text-xs text-gray-400">Last Updated: Today</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HousePricePrediction;