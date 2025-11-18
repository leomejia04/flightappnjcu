import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDarkMode } from '../contexts/DarkModeContext.jsx'
import { apiGet } from '../api.js'
import logo from '../assets/mergedimage.png'

export default function NavBar() {
	const navigate = useNavigate()
	const { isDark, toggleDarkMode } = useDarkMode()
	const user = JSON.parse(localStorage.getItem('user') || 'null')
	const isLoggedIn = Boolean(localStorage.getItem('token'))
	const [notifications, setNotifications] = useState([])
	const [showNotifications, setShowNotifications] = useState(false)
	const [loadingNotifications, setLoadingNotifications] = useState(false)

	useEffect(() => {
		let ignore = false
		async function loadNotifications() {
			if (!isLoggedIn) {
				setNotifications([])
				return
			}
			setLoadingNotifications(true)
			try {
				const data = await apiGet('/notifications/my')
				if (!ignore) setNotifications(data)
			} catch {
				if (!ignore) setNotifications([])
			} finally {
				if (!ignore) setLoadingNotifications(false)
			}
		}
		loadNotifications()
		return () => { ignore = true }
	}, [isLoggedIn])

	function logout() {
		localStorage.removeItem('token')
		localStorage.removeItem('user')
		setShowNotifications(false)
		navigate('/login')
	}

	async function refreshNotifications(e) {
		e?.stopPropagation()
		if (!isLoggedIn) return
		setLoadingNotifications(true)
		try {
			const data = await apiGet('/notifications/my')
			setNotifications(data)
		} catch {
			setNotifications([])
		} finally {
			setLoadingNotifications(false)
		}
	}

	return (
		<nav className="w-full bg-gradient-to-r from-primary to-sky text-white border-b border-white/10 dark:from-gray-800 dark:to-gray-900">
			<div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-4">
				<Link to="/" className="flex items-center">
					<img src={logo} alt="FlightHub logo" className="max-h-12 w-auto object-contain drop-shadow" />
				</Link>
				<Link to="/book" className="hover:underline">Book Flight</Link>
				<Link to="/bookings" className="hover:underline">My Bookings</Link>
				<Link to="/payments" className="hover:underline">Payments</Link>
				<Link to="/invoices" className="hover:underline">Invoices</Link>
				<Link to="/reviews" className="hover:underline">Reviews</Link>
				{user?.isAdmin && <Link to="/admin" className="hover:underline">Admin</Link>}
				<div className="ml-auto flex items-center gap-3">
					{isLoggedIn && (
						<div className="relative">
							<button
								onClick={() => setShowNotifications(prev => {
									const next = !prev
									if (!prev) {
										refreshNotifications()
									}
									return next
								})}
								className="p-2 rounded-md hover:bg-white/10 transition-colors relative"
								aria-label="View notifications"
							>
								<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V4a2 2 0 10-4 0v1.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
								</svg>
								{notifications.length > 0 && (
									<span className="absolute -top-1 -right-1 bg-red-500 text-xs font-semibold rounded-full px-1">
										{notifications.length}
									</span>
								)}
							</button>
							{showNotifications && (
								<div className="absolute right-0 mt-2 w-72 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-20">
									<div className="flex items-center justify-between px-3 py-2 border-b border-gray-200 dark:border-gray-700">
										<div className="font-semibold text-sm">Notifications</div>
										<button className="text-xs text-primary dark:text-blue-400 hover:underline" onClick={refreshNotifications}>
											{loadingNotifications ? 'Loading...' : 'Refresh'}
										</button>
									</div>
									<div className="max-h-64 overflow-y-auto">
										{notifications.length === 0 ? (
											<div className="px-3 py-4 text-sm text-gray-500 dark:text-gray-400">No notifications yet.</div>
										) : (
											notifications.map(n => (
												<div key={n.notification_id} className="px-3 py-2 border-b border-gray-100 dark:border-gray-700 last:border-none text-sm leading-snug">
													{n.message}
												</div>
											))
										)}
									</div>
								</div>
							)}
						</div>
					)}
					<button
						onClick={toggleDarkMode}
						className="p-2 rounded-md hover:bg-white/10 transition-colors"
						aria-label="Toggle dark mode"
					>
						{isDark ? (
							<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
							</svg>
						) : (
							<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
							</svg>
						)}
					</button>
					{isLoggedIn ? (
						<>
							<span>Hi, {user?.name}</span>
							<button className="btn btn-accent dark:bg-yellow-600 dark:text-white" onClick={logout}>Logout</button>
						</>
					) : (
						<>
							<Link to="/login" className="btn btn-outline dark:border-white dark:text-white dark:hover:bg-white dark:hover:text-gray-900">Login</Link>
							<Link to="/register" className="btn btn-accent dark:bg-yellow-600 dark:text-white">Register</Link>
						</>
					)}
				</div>
			</div>
		</nav>
	)
}


