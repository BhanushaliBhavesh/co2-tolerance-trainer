// src/App.jsx
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LoginPage from "./src/pages/LoginPage";
import RegisterPage from "./src/pages/RegisterPage";
// Import your Dashboard or Home component here
// import Dashboard from './pages/Dashboard';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Default Route - You can protect this later */}
        <Route
          path="/"
          element={
            <div className="p-10 text-center">
              <h1 className="text-2xl font-bold">
                Welcome to CO2 Tolerance Trainer
              </h1>
              <p className="mt-4">
                <a href="/login" className="text-blue-500 underline">
                  Login
                </a>{" "}
                to start training.
              </p>
            </div>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
