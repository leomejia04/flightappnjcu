import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { apiGet } from '../api.js'

export default function Invoices() {
	const navigate = useNavigate()
	const location = useLocation()

	const [highlightInvoiceId, setHighlightInvoiceId] = useState(location.state?.highlightInvoiceId ?? null)
	const [invoices, setInvoices] = useState([])
	const [msg, setMsg] = useState(location.state?.message ?? '')

	useEffect(() => {
		apiGet('/invoices/my').then(setInvoices).catch(() => setInvoices([]))
	}, [])

	useEffect(() => {
		if (location.state) {
			setHighlightInvoiceId(location.state.highlightInvoiceId ?? null)
			if (typeof location.state.message === 'string') {
				setMsg(location.state.message)
			}
			navigate(location.pathname, { replace: true })
		}
	}, [location, navigate])

	return (
		<div className="max-w-4xl mx-auto px-4 py-6">
			<h3 className="text-xl font-bold text-primary dark:text-blue-400 mb-3">Invoices</h3>
			{msg && <div className="mb-4 p-3 rounded-md bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">{msg}</div>}
			<div className="grid gap-4">
				{invoices.map(inv => (
					<div
						key={inv.invoice_id}
						className={`card ${highlightInvoiceId === inv.invoice_id ? 'ring-2 ring-primary dark:ring-blue-400' : ''}`}
					>
						<div className="flex justify-between items-start">
							<div>
								<div className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Invoice ID</div>
								<div className="text-lg font-semibold dark:text-slate-100">#{inv.invoice_id}</div>
								<div className="text-xs text-slate-500 dark:text-slate-400">Date: {inv.date || '—'}</div>
							</div>
							<div className="text-right">
								<div className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Amount</div>
								<div className="text-2xl font-bold text-primary dark:text-blue-400">${Number(inv.amount || 0).toFixed(2)}</div>
							</div>
						</div>
						{inv.birthday_id && (
							<div className="mt-2 text-sm text-slate-600 dark:text-slate-400">
								Birthday ID: {inv.birthday_id}
							</div>
						)}
					</div>
				))}
				{invoices.length === 0 && <div className="text-slate-600 dark:text-slate-400">No invoices yet.</div>}
			</div>
		</div>
	)
}

