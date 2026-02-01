# Finalytics 🚀

Finalytics is a modern, high-performance financial dashboard designed with a **liquid-glass aesthetic**. It provides real-time tracking for stocks, cryptocurrencies, and market sentiment, enhanced by AI-powered insights.

![Finalytics Preview](https://via.placeholder.com/1200x600/0a0f0d/ffffff?text=Finalytics+Dashboard+Preview)

## ✨ Features

- **📊 Real-time Market Data**: Track global stocks and cryptocurrencies with live price updates.
- **🤖 AI Insights**: Leverages Google Gemini AI to provide context-aware market analysis and sentiment.
- **🧱 Modular Dashboard**: Fully customizable layout using `react-grid-layout`. Drag, drop, and resize widgets to fit your needs.
- **🌓 Dark & Light Mode**: Seamless transition between themes with a focus on premium dark mode aesthetics.
- **🌊 Liquid-Glass Design**: Modern UI with smooth gradients, glassmorphism, and Framer Motion animations.
- **📉 Interactive Charts**: Visualise market trends with beautiful, responsive charts powered by Recharts.

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Charts**: Recharts
- **AI**: Google Generative AI (Gemini)
- **State Management**: React Hooks

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/iamadityakumar/Finalytics.git
   cd Finalytics
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Setup**:
   Create a `.env` file in the root directory and add your API keys:
   ```env
   VITE_FINNHUB_API_KEY=your_finnhub_key
   GEMINI_API_KEY=your_gemini_key
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Build for production**:
   ```bash
   npm run build
   ```

## 📂 Project Structure

- `components/`: Reusable UI components and dashboard widgets.
- `services/`: API integration and data streaming logic.
- `types/`: TypeScript definitions.
- `App.tsx`: Main dashboard orchestration.
- `vite.config.ts`: Proxy configuration for market data APIs.

## 🤝 Contributing

Contributions are welcome! If you'd like to improve Finalytics, please fork the repo and create a pull request.

## 📄 License

This project is licensed under the MIT License.
