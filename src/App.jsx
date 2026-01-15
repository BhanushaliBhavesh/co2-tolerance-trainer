import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useSelector } from "react-redux";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import Home from "./pages/Home";
import PhoneFrame from "./components/PhoneFrame"; // <--- Import this

function App() {
  const { userInfo } = useSelector((state) => state.auth);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/"
          element={
            userInfo ? (
              <Home />
            ) : (
              // WRAP THE WELCOME SCREEN IN PHONE FRAME
              <PhoneFrame>
                <div className="h-full flex flex-col items-center justify-center p-10 text-center bg-white">
                  <div className="w-20 h-20 bg-indigo-100 rounded-3xl flex items-center justify-center mb-6 text-4xl shadow-sm">
                    🫁
                  </div>
                  <h1 className="text-3xl font-bold text-slate-800 mb-3">
                    CO2 Tolerance
                  </h1>
                  <p className="text-slate-500 mb-10 leading-relaxed">
                    Train your lungs, calm your mind, and improve your blood
                    chemistry.
                  </p>
                  <a
                    href="/login"
                    className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-200 active:scale-95 transition-transform"
                  >
                    Get Started
                  </a>
                </div>
              </PhoneFrame>
            )
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
