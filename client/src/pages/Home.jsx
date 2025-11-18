import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiGet } from '../api.js'

export default function Home() {
	const navigate = useNavigate()
	const [q, setQ] = useState('')
	const [services, setServices] = useState([])

	useEffect(() => {
		apiGet('/services').then(setServices).catch(() => {})
	}, [])

	function search(e) {
		e.preventDefault()
		if (q.trim()) {
			navigate(`/book?search=${encodeURIComponent(q.trim())}`)
		} else {
			navigate('/book')
		}
	}

	return (
		<div className="max-w-5xl mx-auto px-4 py-6">
			<div className="hero card">
				<h2 className="text-2xl font-bold text-primary dark:text-blue-400 mb-2">Flight Booking Management</h2>
				<p className="mb-3 dark:text-slate-300">Explore curated flight services and book with confidence.</p>
				<form onSubmit={search} className="flex gap-2">
					<input className="input flex-1" value={q} onChange={e => setQ(e.target.value)} placeholder="Search services" />
					<button type="submit" className="btn btn-primary">Search</button>
				</form>
			</div>
			<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
				{services.slice(0, 6).map(s => (
					<div key={s.service_id} className="card">
						<div className="font-semibold text-slate-900 dark:text-slate-100">{s.name}</div>
						<div className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3">{s.description || 'No description yet.'}</div>
						<div className="mt-2 font-bold text-primary dark:text-blue-400">${Number(s.price).toFixed(2)}</div>
						<Link to={`/book?serviceId=${s.service_id}`} className="btn btn-accent mt-3 inline-block">Book</Link>
					</div>
				))}
				{services.length === 0 && (
					<div className="text-slate-600 dark:text-slate-400">No services available yet. Check back soon.</div>
				)}
			</div>
		</div>
	)
}

