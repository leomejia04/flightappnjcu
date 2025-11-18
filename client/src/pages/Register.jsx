import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiPost } from '../api.js'

export default function Register() {
	const navigate = useNavigate()
	const [name, setName] = useState('')
	const [email, setEmail] = useState('')
	const [phone, setPhone] = useState('')
	const [error, setError] = useState('')
	const [success, setSuccess] = useState('')

	async function onSubmit(e) {
		e.preventDefault()
		setError('')
		setSuccess('')
		try {
			await apiPost('/auth/register', { name, email, phone })
			setSuccess('Account created. You can login now.')
			setName('')
			setEmail('')
			setPhone('')
			setTimeout(() => navigate('/login'), 1000)
		} catch (e) {
			setError('Registration failed. Email may already be in use.')
		}
	}

	return (
		<div className="max-w-md mx-auto px-4 py-6">
			<h3 className="text-xl font-bold text-primary dark:text-blue-400 mb-3">Register</h3>
			<form onSubmit={onSubmit} className="grid gap-2 card">
				<input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="Name" />
				<input className="input" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" />
				<input className="input" value={phone} onChange={e => setPhone(e.target.value)} placeholder="Phone" />
				<button className="btn btn-accent" type="submit">Create Account</button>
				{error && <div className="text-red-600 dark:text-red-400 text-sm">{error}</div>}
				{success && <div className="text-green-600 dark:text-green-400 text-sm">{success}</div>}
			</form>
		</div>
	)
}

