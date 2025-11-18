import React, { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { apiGet, apiPost } from '../api.js'

function useQuery() {
	const { search } = useLocation()
	return useMemo(() => new URLSearchParams(search), [search])
}

export default function BookFlight() {
	const navigate = useNavigate()
	const qs = useQuery()
	const [services, setServices] = useState([])
	const [locations, setLocations] = useState([])
	const [selection, setSelection] = useState({})
	const [names, setNames] = useState({})
	const [msg, setMsg] = useState('')

	useEffect(() => {
		const search = qs.get('search') || ''
		const param = search ? `?search=${encodeURIComponent(search)}` : ''
		apiGet(`/services${param}`).then(setServices).catch(() => setServices([]))
	}, [qs])

	useEffect(() => {
		apiGet('/locations').then(setLocations).catch(() => setLocations([]))
	}, [])

	function onSelectLocation(serviceId, value) {
		setSelection(prev => ({ ...prev, [serviceId]: value }))
	}

	function onChangeName(serviceId, value) {
		setNames(prev => ({ ...prev, [serviceId]: value }))
	}

	async function book(service) {
		setMsg('')
		const locationId = selection[service.service_id]
		if (!locationId) {
			setMsg('Pick a location before booking.')
			return
		}
		try {
			const payload = {
				serviceId: service.service_id,
				locationId: Number(locationId),
				name: names[service.service_id]?.trim() || `${service.name} booking`,
			}
			const booking = await apiPost('/bookings', payload)
			navigate('/payments', { state: { highlightBookingId: booking.booking_id, message: 'Booking created! Capture payment to finalize.' } })
		} catch (e) {
			setMsg('Booking failed. Please login and try again.')
		}
	}

	return (
		<div className="max-w-5xl mx-auto px-4 py-6">
			<h3 className="text-xl font-bold text-primary dark:text-blue-400 mb-3">Book Flight</h3>
			<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
				{services.map(service => (
					<div key={service.service_id} className="card flex flex-col gap-3">
						<div>
							<div className="font-semibold text-slate-900 dark:text-slate-100">{service.name}</div>
							<div className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3">{service.description || 'No description yet.'}</div>
							<div className="mt-2 font-bold text-primary dark:text-blue-400">${Number(service.price).toFixed(2)}</div>
						</div>
						<div>
							<label className="text-xs uppercase text-slate-500 dark:text-slate-400 block mb-1">Location</label>
							<select
								className="input w-full"
								value={selection[service.service_id] || ''}
								onChange={e => onSelectLocation(service.service_id, e.target.value)}
							>
								<option value="">Select location...</option>
								{locations.map(loc => (
									<option key={loc.location_id} value={loc.location_id}>
										{loc.name} — ${Number(loc.price).toFixed(2)}
									</option>
								))}
							</select>
						</div>
						<div>
							<label className="text-xs uppercase text-slate-500 dark:text-slate-400 block mb-1">Booking Name</label>
							<input
								className="input w-full"
								value={names[service.service_id] || ''}
								onChange={e => onChangeName(service.service_id, e.target.value)}
								placeholder="e.g., Summer Vacation"
							/>
						</div>
						<button className="btn btn-primary mt-auto" onClick={() => book(service)}>Create Booking</button>
					</div>
				))}
			</div>
			{services.length === 0 && <div className="text-slate-600 dark:text-slate-400 mt-4">No services match your search.</div>}
			{msg && <div className="mt-3 text-primary dark:text-blue-400">{msg}</div>}
		</div>
	)
}

