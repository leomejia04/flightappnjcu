import React, { useEffect, useState } from 'react'
import { apiDelete, apiGet, apiPost } from '../api.js'

export default function Admin() {
	const [overview, setOverview] = useState(null)

	// Location form state
	const [locationName, setLocationName] = useState('')
	const [locationPrice, setLocationPrice] = useState('')
	const [locationDescription, setLocationDescription] = useState('')
	const [locationAddress, setLocationAddress] = useState('')

	// Service form state
	const [serviceName, setServiceName] = useState('')
	const [servicePrice, setServicePrice] = useState('')
	const [serviceDescription, setServiceDescription] = useState('')
	
	const [locations, setLocations] = useState([])
	const [services, setServices] = useState([])
	const [users, setUsers] = useState([])
	const [reviews, setReviews] = useState([])
	const [bookings, setBookings] = useState([])
	const [msg, setMsg] = useState('')
	const [msgType, setMsgType] = useState('success')

	useEffect(() => {
		(async () => {
			try {
				const [overviewData, locationsData, servicesData, usersData, reviewsData, bookingsData] = await Promise.all([
					apiGet('/admin/overview').catch(() => null),
					apiGet('/locations').catch(() => []),
					apiGet('/services').catch(() => []),
					apiGet('/admin/users').catch(() => []),
					apiGet('/admin/reviews').catch(() => []),
					apiGet('/admin/bookings').catch(() => []),
				])
				setOverview(overviewData)
				setLocations(locationsData)
				setServices(servicesData)
				setUsers(usersData)
				setReviews(reviewsData)
				setBookings(bookingsData)
			} catch (error) {
				showMessage('Failed to load admin data.', 'error')
			}
		})()
	}, [])

	function showMessage(message, type = 'success') {
		setMsg(message)
		setMsgType(type)
		setTimeout(() => setMsg(''), 3000)
	}

	async function createLocation(e) {
		e.preventDefault()
		setMsg('')
		if (!locationName || !locationPrice) {
			showMessage('Please provide name and price.', 'error')
			return
		}
		try {
			await apiPost('/locations', {
				name: locationName,
				price: Number(locationPrice),
				description: locationDescription || null,
				address: locationAddress || null,
			})
			showMessage('Location created successfully!')
			setLocationName('')
			setLocationPrice('')
			setLocationDescription('')
			setLocationAddress('')
			const fresh = await apiGet('/locations')
			setLocations(fresh)
		} catch (e) {
			showMessage('Failed to create location.', 'error')
		}
	}

	async function createService(e) {
		e.preventDefault()
		setMsg('')
		if (!serviceName || !servicePrice) {
			showMessage('Please fill in required fields (Name, Price)', 'error')
			return
		}
		try {
			await apiPost('/services', {
				name: serviceName,
				price: Number(servicePrice),
				description: serviceDescription || null,
			})
			showMessage('Service created successfully!')
			setServiceName('')
			setServicePrice('')
			setServiceDescription('')
			const fresh = await apiGet('/services')
			setServices(fresh)
		} catch (e) {
			showMessage('Failed to create service. Please check all fields.', 'error')
		}
	}

	async function removeReview(reviewId) {
		if (!window.confirm('Remove this review?')) return
		try {
			await apiDelete(`/admin/reviews/${reviewId}`)
			setReviews(prev => prev.filter(r => r.review_id !== reviewId))
			setOverview(prev => prev ? { ...prev, reviews: Math.max(0, prev.reviews - 1) } : prev)
			showMessage('Review removed successfully.')
		} catch (e) {
			showMessage('Failed to remove review.', 'error')
		}
	}

	function totalPaidFor(booking) {
		return (booking.payments || []).reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
	}

	async function cancelBooking(bookingId) {
		if (!window.confirm('Cancel this booking and issue a refund?')) return
		try {
			await apiPost(`/bookings/${bookingId}/cancel`, {})
			const freshBookings = await apiGet('/admin/bookings')
			setBookings(freshBookings)
			showMessage('Booking cancelled and refund processed.')
		} catch (e) {
			showMessage('Failed to cancel booking.', 'error')
		}
	}

	return (
		<div className="max-w-6xl mx-auto px-4 py-6">
			<h3 className="text-2xl font-bold text-primary dark:text-blue-400 mb-6">Admin Dashboard</h3>
			
			{/* Overview Stats */}
			{overview ? (
				<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
					<div className="card dark:text-slate-100 text-center">
						<div className="text-sm text-slate-600 dark:text-slate-400">Users</div>
						<div className="text-2xl font-bold text-primary dark:text-blue-400">{overview.users}</div>
					</div>
					<div className="card dark:text-slate-100 text-center">
						<div className="text-sm text-slate-600 dark:text-slate-400">Flights</div>
						<div className="text-2xl font-bold text-primary dark:text-blue-400">{overview.services}</div>
					</div>
					<div className="card dark:text-slate-100 text-center">
						<div className="text-sm text-slate-600 dark:text-slate-400">Bookings</div>
						<div className="text-2xl font-bold text-primary dark:text-blue-400">{overview.bookings}</div>
					</div>
					<div className="card dark:text-slate-100 text-center">
						<div className="text-sm text-slate-600 dark:text-slate-400">Payments</div>
						<div className="text-2xl font-bold text-primary dark:text-blue-400">{overview.payments}</div>
					</div>
					<div className="card dark:text-slate-100 text-center">
						<div className="text-sm text-slate-600 dark:text-slate-400">Invoices</div>
						<div className="text-2xl font-bold text-primary dark:text-blue-400">{overview.invoices}</div>
					</div>
					<div className="card dark:text-slate-100 text-center">
						<div className="text-sm text-slate-600 dark:text-slate-400">Reviews</div>
						<div className="text-2xl font-bold text-primary dark:text-blue-400">{overview.reviews}</div>
					</div>
				</div>
			) : (
				<div className="text-slate-600 dark:text-slate-400 mb-6">Admin stats unavailable.</div>
			)}

			{/* Message Display */}
			{msg && (
				<div className={`mb-4 p-3 rounded-md ${msgType === 'error' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'}`}>
					{msg}
				</div>
			)}

			{/* Admin Forms */}
			<div className="grid md:grid-cols-2 gap-6">
				{/* Create Location Form */}
				<div className="card">
					<h4 className="font-semibold text-lg mb-4 dark:text-slate-100">Create New Location</h4>
					<form onSubmit={createLocation} className="grid gap-3">
						<div>
							<label className="block text-sm font-medium mb-1 dark:text-slate-300">Location Name *</label>
							<input
								className="input w-full"
								placeholder="e.g., New York JFK"
								value={locationName}
								onChange={e => setLocationName(e.target.value)}
								required
							/>
						</div>
						<div>
							<label className="block text-sm font-medium mb-1 dark:text-slate-300">Price ($) *</label>
							<input
								className="input w-full"
								type="number"
								step="0.01"
								placeholder="350.00"
								value={locationPrice}
								onChange={e => setLocationPrice(e.target.value)}
								required
							/>
						</div>
						<div>
							<label className="block text-sm font-medium mb-1 dark:text-slate-300">Description</label>
							<textarea
								className="input w-full"
								rows="2"
								placeholder="Location notes..."
								value={locationDescription}
								onChange={e => setLocationDescription(e.target.value)}
							/>
						</div>
						<div>
							<label className="block text-sm font-medium mb-1 dark:text-slate-300">Address</label>
							<input
								className="input w-full"
								placeholder="Address"
								value={locationAddress}
								onChange={e => setLocationAddress(e.target.value)}
							/>
						</div>
						<button className="btn btn-accent" type="submit">Create Location</button>
					</form>
				</div>

				{/* Create Service Form */}
				<div className="card">
					<h4 className="font-semibold text-lg mb-4 dark:text-slate-100">Add New Service</h4>
					<form onSubmit={createService} className="grid gap-3">
						<div>
							<label className="block text-sm font-medium mb-1 dark:text-slate-300">Service Name *</label>
							<input
								className="input w-full"
								placeholder="e.g., Transatlantic Economy"
								value={serviceName}
								onChange={e => setServiceName(e.target.value)}
								required
							/>
						</div>
						<div>
							<label className="block text-sm font-medium mb-1 dark:text-slate-300">Description</label>
							<textarea
								className="input w-full"
								rows="2"
								placeholder="Highlights, class, notes..."
								value={serviceDescription}
								onChange={e => setServiceDescription(e.target.value)}
							/>
						</div>
						<div>
							<label className="block text-sm font-medium mb-1 dark:text-slate-300">Price ($) *</label>
							<input
								className="input w-full"
								type="number"
								step="0.01"
								placeholder="450.00"
								value={servicePrice}
								onChange={e => setServicePrice(e.target.value)}
								required
							/>
						</div>
						<button className="btn btn-primary" type="submit">Add Service</button>
					</form>
				</div>
			</div>

			{/* Recent Flights List */}
			<div className="mt-6">
				<h4 className="font-semibold text-lg mb-3 dark:text-slate-100">Services ({services.length})</h4>
				<div className="grid gap-2 max-h-64 overflow-y-auto">
					{services.slice(0, 10).map(s => (
						<div key={s.service_id} className="card p-3 dark:text-slate-100">
							<div className="flex justify-between items-start">
								<div>
									<div className="font-semibold">{s.name}</div>
									<div className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
										{s.description || 'No description provided.'}
									</div>
								</div>
								<div className="text-primary dark:text-blue-400 font-semibold">${Number(s.price).toFixed(2)}</div>
							</div>
						</div>
					))}
					{services.length === 0 && (
						<div className="text-slate-600 dark:text-slate-400 text-center py-4">No services yet. Create one above!</div>
					)}
				</div>
			</div>

			<div className="mt-6">
				<h4 className="font-semibold text-lg mb-3 dark:text-slate-100">Locations ({locations.length})</h4>
				<div className="grid gap-2 max-h-64 overflow-y-auto">
					{locations.slice(0, 10).map(loc => (
						<div key={loc.location_id} className="card p-3 dark:text-slate-100 flex justify-between">
							<div>
								<div className="font-semibold">{loc.name}</div>
								<div className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">{loc.description || 'No description'}</div>
								{loc.address && <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{loc.address}</div>}
							</div>
							<div className="text-primary dark:text-blue-400 font-semibold">${Number(loc.price).toFixed(2)}</div>
						</div>
					))}
					{locations.length === 0 && (
						<div className="text-slate-600 dark:text-slate-400 text-center py-4">No locations yet.</div>
					)}
				</div>
			</div>

			{/* Bookings */}
			<div className="mt-6">
				<h4 className="font-semibold text-lg mb-3 dark:text-slate-100">All Bookings ({bookings.length})</h4>
				<div className="grid gap-3 max-h-80 overflow-y-auto">
					{bookings.map(booking => {
						const totalPaid = totalPaidFor(booking)
						const isCancelled = Boolean(booking.cancellation)
						return (
							<div key={booking.booking_id} className="card p-3 space-y-2">
								<div className="flex justify-between items-start">
									<div>
										<div className="font-semibold dark:text-slate-100">{booking.name}</div>
										<div className="text-sm text-slate-600 dark:text-slate-400">
											User: {booking.User?.name || 'Unknown'} ({booking.User?.email})
										</div>
										<div className="text-sm text-slate-600 dark:text-slate-400">
											Service: {booking.Service?.name || 'Unknown'} • Location: {booking.Location?.name || 'Unknown'}
										</div>
										<div className="text-sm text-slate-600 dark:text-slate-400">
											Paid: ${totalPaid.toFixed(2)}
										</div>
										{isCancelled ? (
											<div className="text-sm text-slate-500 dark:text-slate-400">
												Cancelled on {booking.cancellation?.date} • Refund: ${Number(booking.cancellation?.refunded_amount || 0).toFixed(2)}
											</div>
										) : null}
									</div>
									{!isCancelled && totalPaid > 0 && (
										<button className="btn btn-outline text-red-600 border-red-600 hover:bg-red-600 hover:text-white" onClick={() => cancelBooking(booking.booking_id)}>
											Cancel &amp; Refund
										</button>
									)}
								</div>
							</div>
						)
					})}
					{bookings.length === 0 && (
						<div className="text-slate-600 dark:text-slate-400 text-center py-4">No bookings recorded yet.</div>
					)}
				</div>
			</div>

			{/* Users & Reviews */}
			<div className="mt-6 grid md:grid-cols-2 gap-6">
				<div className="card max-h-80 overflow-y-auto">
					<h4 className="font-semibold text-lg mb-3 dark:text-slate-100">Registered Users ({users.length})</h4>
					{users.length === 0 ? (
						<div className="text-slate-600 dark:text-slate-400">No users found.</div>
					) : (
						<div className="space-y-3">
							{users.map(u => (
								<div key={u.user_id} className="border border-slate-200 dark:border-gray-700 rounded-lg p-3">
									<div className="flex items-center justify-between">
										<div>
											<div className="font-semibold dark:text-slate-100">{u.name}</div>
											<div className="text-sm text-slate-600 dark:text-slate-400">{u.email}</div>
											{u.phone && <div className="text-xs text-slate-500 dark:text-slate-400">{u.phone}</div>}
										</div>
										{u.isAdmin && <span className="text-xs font-semibold text-primary dark:text-blue-300">Admin</span>}
									</div>
								</div>
							))}
						</div>
					)}
				</div>

				<div className="card max-h-80 overflow-y-auto">
					<h4 className="font-semibold text-lg mb-3 dark:text-slate-100">Recent Reviews ({reviews.length})</h4>
					{reviews.length === 0 ? (
						<div className="text-slate-600 dark:text-slate-400">No reviews yet.</div>
					) : (
						<div className="space-y-3">
							{reviews.map(r => (
								<div key={r.review_id} className="border border-slate-200 dark:border-gray-700 rounded-lg p-3">
									<div className="flex justify-between items-start">
										<div>
											<div className="font-semibold dark:text-slate-100">{r.User?.name || 'Unknown User'}</div>
											<div className="text-sm text-slate-600 dark:text-slate-400">Service: {r.Service?.name || 'Unknown Service'}</div>
											<div className="text-sm text-slate-600 dark:text-slate-400">Rating: {r.rating} / 5</div>
										</div>
										<button className="btn btn-outline text-red-600 border-red-600 hover:bg-red-600 hover:text-white" onClick={() => removeReview(r.review_id)}>Remove</button>
									</div>
									{r.comment && <div className="mt-2 text-sm dark:text-slate-200">{r.comment}</div>}
								</div>
							))}
						</div>
					)}
				</div>
			</div>
		</div>
	)
}


