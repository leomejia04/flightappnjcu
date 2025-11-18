import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiPost } from '../api.js'

export default function Login() {
	const navigate = useNavigate()
	const [email, setEmail] = useState('')
	const [phone, setPhone] = useState('')
	const [error, setError] = useState('')

	async function onSubmit(e) {
		e.preventDefault()
		setError('')
		try {
			const data = await apiPost('/auth/login', { email, phone })
			localStorage.setItem('token', data.token)
			localStorage.setItem('user', JSON.stringify(data.user))
			navigate('/')
		} catch (e) {
			setError('Login failed. Please check your email and phone number.')
		}
	}

	return (
		<div className="max-w-md mx-auto px-4 py-6">
			<h3 className="text-xl font-bold text-primary dark:text-blue-400 mb-3">Login</h3>
			<form onSubmit={onSubmit} className="grid gap-2 card">
				<input className="input" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" />
				<input className="input" value={phone} onChange={e => setPhone(e.target.value)} placeholder="Phone" />
				<button className="btn btn-primary" type="submit">Login</button>
				{error && <div className="text-red-600 dark:text-red-400 text-sm">{error}</div>}
			</form>
		</div>
	)
}

