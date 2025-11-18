import React, { useEffect, useState } from 'react'
import { apiGet, apiPost } from '../api.js'

export default function MyBookings() {
	const [bookings, setBookings] = useState([])
	const [message, setMessage] = useState('')
	const user = JSON.parse(localStorage.getItem('user') || 'null')
	const canCancel = Boolean(user?.isAdmin)

	async function loadBookings() {
		try {
			const data = await apiGet('/bookings/my')
			setBookings(data)
		} catch {
			setBookings([])
		}
	}

	useEffect(() => {
		loadBookings()
	}, [])

	function sumPayments(payments = []) {
		return payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
	}

	async function cancelBooking(bookingId) {
		setMessage('')
		try {
			await apiPost(`/bookings/${bookingId}/cancel`, {})
			setMessage('Booking cancelled and refund initiated.')
			await loadBookings()
		} catch (e) {
			setMessage('Unable to cancel this booking.')
		}
	}

	return (
		<div className="max-w-4xl mx-auto px-4 py-6">
			<h3 className="text-xl font-bold text-primary dark:text-blue-400 mb-3">My Bookings</h3>
			{message && <div className="mb-3 text-primary dark:text-blue-400">{message}</div>}
			<div className="grid gap-3">
				{bookings.map(b => {
					const servicePrice = Number(b.Service?.price || 0)
					const totalPaid = sumPayments(b.payments)
					const status = b.cancellation
						? `Cancelled on ${b.cancellation.date}`
						: totalPaid >= servicePrice && servicePrice > 0
							? 'Paid'
							: totalPaid > 0
								? `Partial (${totalPaid.toFixed(2)} paid)`
								: 'Pending payment'
					return (
						<div key={b.booking_id} className="card">
							<div className="font-semibold dark:text-slate-100">{b.name}</div>
							<div className="text-sm dark:text-slate-400">Service: {b.Service?.name || 'N/A'}</div>
							<div className="text-sm dark:text-slate-400">Location: {b.Location?.name || 'N/A'}</div>
							<div className="text-sm dark:text-slate-400">Status: <span className="font-semibold">{status}</span></div>
							<div className="text-sm dark:text-slate-400">Service Price: ${servicePrice.toFixed(2)}</div>
							<div className="text-sm dark:text-slate-400">Total Paid: ${totalPaid.toFixed(2)}</div>
							{b.cancellation && (
								<div className="text-sm text-slate-500 dark:text-slate-400">
									Refunded Amount: ${Number(b.cancellation.refunded_amount).toFixed(2)}
								</div>
							)}
							{canCancel && !b.cancellation && totalPaid > 0 && (
								<button className="btn btn-outline mt-3" onClick={() => cancelBooking(b.booking_id)}>Cancel &amp; Refund</button>
							)}
						</div>
					)
				})}
				{bookings.length === 0 && <div className="text-slate-600 dark:text-slate-400">No bookings yet. Start by booking a service.</div>}
			</div>
		</div>
	)
}

