import React, { useEffect, useState } from 'react'
import { apiGet, apiPost } from '../api.js'

export default function Reviews() {
	const [services, setServices] = useState([])
	const [serviceId, setServiceId] = useState('')
	const [rating, setRating] = useState(5)
	const [comment, setComment] = useState('')
	const [list, setList] = useState([])
	const [msg, setMsg] = useState('')

	useEffect(() => {
		apiGet('/services').then(setServices).catch(() => setServices([]))
	}, [])

	useEffect(() => {
		if (!serviceId) return
		apiGet(`/reviews/service/${serviceId}`).then(setList).catch(() => setList([]))
	}, [serviceId])

	async function submitReview(e) {
		e.preventDefault()
		setMsg('')
		try {
			await apiPost('/reviews', { serviceId: Number(serviceId), rating: Number(rating), comment })
			setComment('')
			const fresh = await apiGet(`/reviews/service/${serviceId}`)
			setList(fresh)
			setMsg('Review submitted')
		} catch (e) {
			setMsg('Please login to submit a review')
		}
	}

	return (
		<div className="max-w-4xl mx-auto px-4 py-6">
			<h3 className="text-xl font-bold text-primary dark:text-blue-400 mb-3">Reviews</h3>
			<div className="mb-3">
				<select className="input" value={serviceId} onChange={e => setServiceId(e.target.value)}>
					<option value="">Select a service</option>
					{services.map(s => (
						<option key={s.service_id} value={s.service_id}>{s.name}</option>
					))}
				</select>
			</div>
			{serviceId && (
				<form onSubmit={submitReview} className="grid gap-2 max-w-md card">
					<label className="text-sm font-medium dark:text-slate-300">Rating (1-5)</label>
					<input className="input" type="number" min="1" max="5" value={rating} onChange={e => setRating(e.target.value)} />
					<label className="text-sm font-medium dark:text-slate-300">Comment</label>
					<textarea className="input" value={comment} onChange={e => setComment(e.target.value)} />
					<button className="btn btn-primary" type="submit">Submit</button>
				</form>
			)}
			{msg && <div className="mt-2 text-primary dark:text-blue-400">{msg}</div>}
			<div className="mt-4 grid gap-2">
				{list.map(r => (
					<div key={r.review_id} className="card">
						<div className="dark:text-slate-100">Rating: <span className="font-semibold">{r.rating}</span> / 5</div>
						<div className="text-sm text-slate-600 dark:text-slate-400">By: {r.User?.name || 'Anonymous'}</div>
						<div className="mt-1 dark:text-slate-200">{r.comment}</div>
					</div>
				))}
				{serviceId && list.length === 0 && <div className="text-slate-600 dark:text-slate-400">No reviews yet for this service.</div>}
			</div>
		</div>
	)
}

