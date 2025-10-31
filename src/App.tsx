import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Wallets from "./pages/user/Wallets";
import P2P from "./pages/user/P2P";
import Investments from "./pages/user/Investments";
import GiftCards from "./pages/user/GiftCards";
import Profile from "./pages/user/Profile";
import Settings from "./pages/user/Settings";
import KYCSubmission from "./pages/user/KYCSubmission";
import Withdraw from "./pages/user/Withdraw";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminWallets from "./pages/admin/AdminWallets";
import AdminP2P from "./pages/admin/AdminP2P";
import AdminInvestments from "./pages/admin/AdminInvestments";
import AdminGiftCards from "./pages/admin/AdminGiftCards";
import AdminKYC from "./pages/admin/AdminKYC";
import AdminBonuses from "./pages/admin/AdminBonuses";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminCoins from "./pages/admin/AdminCoins";
import AdminWithdrawals from "./pages/admin/AdminWithdrawals";
import AdminVerifications from "./pages/admin/AdminVerifications";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            
            {/* Protected User Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/wallets" element={<ProtectedRoute><Wallets /></ProtectedRoute>} />
            <Route path="/p2p" element={<ProtectedRoute><P2P /></ProtectedRoute>} />
            <Route path="/investments" element={<ProtectedRoute><Investments /></ProtectedRoute>} />
            <Route path="/gift-cards" element={<ProtectedRoute><GiftCards /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="/kyc" element={<ProtectedRoute><KYCSubmission /></ProtectedRoute>} />
            <Route path="/withdraw" element={<ProtectedRoute><Withdraw /></ProtectedRoute>} />
            
            {/* Protected Admin Routes */}
            <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute adminOnly><AdminUsers /></ProtectedRoute>} />
            <Route path="/admin/wallets" element={<ProtectedRoute adminOnly><AdminWallets /></ProtectedRoute>} />
            <Route path="/admin/p2p" element={<ProtectedRoute adminOnly><AdminP2P /></ProtectedRoute>} />
            <Route path="/admin/investments" element={<ProtectedRoute adminOnly><AdminInvestments /></ProtectedRoute>} />
            <Route path="/admin/gift-cards" element={<ProtectedRoute adminOnly><AdminGiftCards /></ProtectedRoute>} />
            <Route path="/admin/kyc" element={<ProtectedRoute adminOnly><AdminKYC /></ProtectedRoute>} />
            <Route path="/admin/bonuses" element={<ProtectedRoute adminOnly><AdminBonuses /></ProtectedRoute>} />
            <Route path="/admin/settings" element={<ProtectedRoute adminOnly><AdminSettings /></ProtectedRoute>} />
            <Route path="/admin/coins" element={<ProtectedRoute adminOnly><AdminCoins /></ProtectedRoute>} />
            <Route path="/admin/withdrawals" element={<ProtectedRoute adminOnly><AdminWithdrawals /></ProtectedRoute>} />
            <Route path="/admin/verifications" element={<ProtectedRoute adminOnly><AdminVerifications /></ProtectedRoute>} />
            
            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
