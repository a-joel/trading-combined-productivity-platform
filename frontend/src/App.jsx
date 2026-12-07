import { Routes, Route, Navigate } from "react-router-dom";
import { Outlet } from "react-router-dom";

// Layouts
import Navbar from "./components/Navbar/Navbar";
import ProductivityNavbar from "./components/productivity/Navbar/ProductivityNavbar";

// Auth Pages
import SignIn from "./components/SignIn/SignIn";
import Register from "./components/Register/Register";

// Main Pages
import EURUSDChart from "./components/EURUSDChart";
import LiveChart from "./components/Live/LiveChart";
import Practise from "./components/Practise/Practise";
import Strategy from "./components/Strategy/Strategy";
import Profile from "./components/Profile/Profile";
import Tools from "./components/Tools/Tools";
import Calendar from "./components/Calender/Calender";

// Productivity Pages
import WorkHour from "./components/productivity/WokingHour/WorkHour";
import TodoList from "./components/productivity/TodoList/TodoList";

// Other
import ChartWithTrendLines from "./test/ChartWithTrendLines";
import NotFound from "./components/NotFound/NotFound";
import ProtectedRoutes from "./components/ProtectedRoute";

//Welcome Page
import WelcomePage from "./components/WelcomePage/WelcomePage";
import WelcomeFooter from "./components/WelcomeFooter/WelcomeFooter";
import ProductivityHub from "./components/productivity/ProductivityHub/ProductivityHub";
import NotificationBell from "./components/Notification/NotificationBell";
import Home from "./components/Home/Home";

//Theme
import ThemeToggle from "./theme/ThemeToggle";
import './theme/theme.css'
import { ThemeProvider } from "./theme/ThemeContext";
import Analytics from "./Analytics/Analytics";

// Layout wrapper components
const MainLayout = () => (
  <>
    <Navbar />
    <Outlet />
    <WelcomeFooter />
  </>
);

const ProductivityLayout = () => (
  <>
    <ProductivityNavbar />
    <Outlet />
  </>
);

function App() {
  return (
    <ThemeProvider>
      <Routes>
      {/* Public Welcome Page */}
      <Route path="/" element={<><WelcomePage /><WelcomeFooter /></>} />
       <Route path="/productivity" element={<><ProductivityLayout /> <ProductivityHub /></>} />

      {/* Public Auth Routes */}
      <Route path="/auth/signin" element={<SignIn />} />
      <Route path="/auth/register" element={<Register />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoutes />}>
        
        {/* ==========================================
            1. MAIN LAYOUT (Navbar + Footer)
            ========================================== */}
        <Route element={<MainLayout />}>
          <Route path="/home" element={<><Home /></>} />
          <Route path="/live" element={<LiveChart />} />
          <Route path="/practise" element={<Practise />} />
          <Route path="/strategy" element={<Strategy />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/tools" element={<Tools />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/analytics" element={<Analytics />} />
        </Route> {/* 👈 CLOSE MainLayout HERE! */}


        {/* ==========================================
            2. PRODUCTIVITY LAYOUT (ONLY ProductivityNavbar)
            ========================================== */}
        <Route element={<ProductivityLayout />}>
         
          <Route path="/productivity/time-tracking" element={<WorkHour />} />
          <Route path="/productivity/todo-list" element={<TodoList />} />
        </Route>

      </Route>

      {/* Test Route (no auth required) */}
      <Route path="/test" element={<ChartWithTrendLines />} />

      {/* 404 */}
      <Route path="*" element={<><Navbar /> <NotFound /></>} />
    </Routes>
    </ThemeProvider>
  );
}

export default App;