import React from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import NavBar from './components/NavBar.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import BookFlight from './pages/BookFlight.jsx'
import MyBookings from './pages/MyBookings.jsx'
import Payments from './pages/Payments.jsx'
import Invoices from './pages/Invoices.jsx'
import Reviews from './pages/Reviews.jsx'
import Admin from './pages/Admin.jsx'
import { useDarkMode } from './contexts/DarkModeContext.jsx'

function RequireAuth({ children }) {
	const isLoggedIn = Boolean(localStorage.getItem('token'))
	const navigate = useNavigate()
	if (!isLoggedIn) return <Navigate to="/login" replace />
	return children
}

export default function App() {
	const { isDark } = useDarkMode()
	return (
		<div className={isDark ? 'dark min-h-screen' : 'min-h-screen'}>
			<NavBar />
			<div className="max-w-5xl mx-auto px-4 py-4">
				<Routes>
					<Route path="/" element={<Home />} />
					<Route path="/login" element={<Login />} />
					<Route path="/register" element={<Register />} />
					<Route path="/book" element={<BookFlight />} />
					<Route path="/bookings" element={<RequireAuth><MyBookings /></RequireAuth>} />
					<Route path="/payments" element={<RequireAuth><Payments /></RequireAuth>} />
					<Route path="/invoices" element={<RequireAuth><Invoices /></RequireAuth>} />
					<Route path="/reviews" element={<Reviews />} />
					<Route path="/admin" element={<RequireAuth><Admin /></RequireAuth>} />
				</Routes>
			</div>
		</div>
	)
}


