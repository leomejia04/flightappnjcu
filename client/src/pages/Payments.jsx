import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { apiGet, apiPost } from '../api.js'

export default function Payments() {
	const navigate = useNavigate()
	const location = useLocation()

	const [highlightBookingId, setHighlightBookingId] = useState(location.state?.highlightBookingId ?? null)
	const [bookings, setBookings] = useState([])
	const [amounts, setAmounts] = useState({})
	const [msg, setMsg] = useState(location.state?.message ?? '')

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

	useEffect(() => {
		if (location.state) {
			setHighlightBookingId(location.state.highlightBookingId ?? null)
			navigate(location.pathname, { replace: true })
		}
	}, [location, navigate])

	function totalPaid(booking) {
		return (booking?.payments || []).reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
	}

	function amountDue(booking) {
		const servicePrice = Number(booking.Service?.price || 0)
		const paid = totalPaid(booking)
		return Math.max(servicePrice - paid, 0)
	}

	function onAmountChange(bookingId, value) {
		setAmounts(prev => ({ ...prev, [bookingId]: value }))
	}

	async function pay(booking) {
		setMsg('')
		const due = amountDue(booking)
		const rawInput = Number(amounts[booking.booking_id] ?? due)
		if (!rawInput || rawInput <= 0) {
			setMsg('Enter a positive payment amount.')
			return
		}
		try {
			const { invoice } = await apiPost('/payments', {
				bookingId: booking.booking_id,
				method: 'CARD',
				amount: rawInput,
			})
			setMsg('Payment recorded.')
			await loadBookings()
			navigate('/invoices', {
				state: {
					highlightInvoiceId: invoice?.invoice_id,
					message: 'Payment successful! Your invoice is available.',
				},
			})
		} catch (e) {
			setMsg('Payment failed')
		}
	}

	const payableBookings = bookings.filter(b => !b.cancellation)

	return (
		<div className="max-w-4xl mx-auto px-4 py-6">
			<h3 className="text-xl font-bold text-primary dark:text-blue-400 mb-3">Payments</h3>
			<div className="grid gap-3">
				{payableBookings.map(b => {
					const due = amountDue(b)
					const paid = totalPaid(b)
					return (
						<div
							key={b.booking_id}
							className={`card flex flex-col gap-2 ${highlightBookingId === b.booking_id ? 'ring-2 ring-primary dark:ring-blue-400' : ''}`}
						>
							<div className="flex items-center justify-between">
								<div className="dark:text-slate-100">
									{b.name}
									<div className="text-xs text-slate-500 dark:text-slate-400">Service: {b.Service?.name || 'N/A'}</div>
								</div>
								<div className="text-right">
									<div className="text-xs uppercase text-slate-500 dark:text-slate-400">Paid</div>
									<div className="text-lg font-semibold text-primary dark:text-blue-400">${paid.toFixed(2)}</div>
									<div className="text-xs text-slate-500 dark:text-slate-400">Due: ${due.toFixed(2)}</div>
								</div>
							</div>
							<div className="flex items-center gap-2">
								<input
									className="input"
									type="number"
									min="0"
									step="0.01"
									value={amounts[b.booking_id] ?? (due > 0 ? due.toFixed(2) : '')}
									onChange={e => onAmountChange(b.booking_id, e.target.value)}
									placeholder="Payment amount"
								/>
								<button className="btn btn-primary" onClick={() => pay(b)}>Pay</button>
							</div>
							{b.payments?.length > 0 && (
								<div className="text-xs text-slate-500 dark:text-slate-400">
									History: {b.payments.map(p => `${p.method} $${Number(p.amount).toFixed(2)} on ${p.date}`).join(' • ')}
								</div>
							)}
						</div>
					)
				})}
				{payableBookings.length === 0 && <div className="text-slate-600 dark:text-slate-400">No bookings require payment.</div>}
			</div>
			{msg && <div className="mt-3 text-primary dark:text-blue-400">{msg}</div>}
		</div>
	)
}

