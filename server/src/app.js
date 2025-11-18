import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import { Sequelize, DataTypes } from 'sequelize';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Database setup (PostgreSQL via Sequelize)
const shouldLog = process.env.NODE_ENV === 'development' ? console.log : false;
const defineConfig = { freezeTableName: true, timestamps: false };
let sequelize;
if (process.env.DATABASE_URL) {
	// Use connection string if provided (common for production)
	sequelize = new Sequelize(process.env.DATABASE_URL, {
		dialect: 'postgres',
		logging: shouldLog,
		define: defineConfig,
		dialectOptions: (process.env.DB_SSL === 'true' || process.env.DATABASE_SSL === 'true') ? {
			ssl: {
				require: true,
				rejectUnauthorized: false
			}
		} : {}
	});
} else {
	// Use individual connection parameters (accept both DB_* and DATABASE_* names)
	const dbName = process.env.DB_NAME || process.env.DATABASE_NAME || 'flightapp';
	const dbUser = process.env.DB_USER || process.env.DATABASE_USERNAME || 'postgres';
	const dbPassword = process.env.DB_PASSWORD || process.env.DATABASE_PASSWORD || '';
	const dbHost = process.env.DB_HOST || process.env.DATABASE_HOST || 'localhost';
	const dbPort = Number(process.env.DB_PORT || process.env.DATABASE_PORT || 5432);

	sequelize = new Sequelize(dbName, dbUser, dbPassword, {
		host: dbHost,
		port: dbPort,
		dialect: 'postgres',
		logging: shouldLog,
		define: defineConfig,
	});
}

// Models
const User = sequelize.define('User', {
	user_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
	name: { type: DataTypes.STRING, allowNull: false },
	phone: { type: DataTypes.STRING, allowNull: true },
	email: { type: DataTypes.STRING, allowNull: false, unique: true },
}, { tableName: 'User' });

const Notification = sequelize.define('Notification', {
	notification_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
	user_id: { type: DataTypes.INTEGER, allowNull: false },
	message: { type: DataTypes.TEXT, allowNull: false },
}, { tableName: 'Notification' });

const Service = sequelize.define('Service', {
	service_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
	name: { type: DataTypes.STRING, allowNull: false },
	price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
	description: { type: DataTypes.TEXT, allowNull: true },
}, { tableName: 'Service' });

const Location = sequelize.define('Location', {
	location_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
	name: { type: DataTypes.STRING, allowNull: false },
	price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
	description: { type: DataTypes.TEXT, allowNull: true },
	address: { type: DataTypes.STRING, allowNull: true },
}, { tableName: 'Location' });

const Booking = sequelize.define('Booking', {
	booking_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
	name: { type: DataTypes.STRING, allowNull: false },
	user_id: { type: DataTypes.INTEGER, allowNull: false },
	service_id: { type: DataTypes.INTEGER, allowNull: false },
	location_id: { type: DataTypes.INTEGER, allowNull: false },
}, { tableName: 'Booking' });

const Payment = sequelize.define('Payment', {
	payment_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
	method: { type: DataTypes.STRING, allowNull: false },
	date: { type: DataTypes.DATEONLY, allowNull: false },
	amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
	booking_id: { type: DataTypes.INTEGER, allowNull: false },
}, { tableName: 'Payment' });

const Invoice = sequelize.define('Invoice', {
	invoice_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
	user_id: { type: DataTypes.INTEGER, allowNull: false },
	amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
	birthday_id: { type: DataTypes.STRING, allowNull: true },
	date: { type: DataTypes.DATEONLY, allowNull: false },
}, { tableName: 'Invoices' });

const Cancellation = sequelize.define('Cancellation', {
	cancellation_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
	booking_id: { type: DataTypes.INTEGER, allowNull: false, unique: true },
	date: { type: DataTypes.DATEONLY, allowNull: false },
	refunded_amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
}, { tableName: 'Cancellation' });

const Review = sequelize.define('Review', {
	review_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
	user_id: { type: DataTypes.INTEGER, allowNull: false },
	service_id: { type: DataTypes.INTEGER, allowNull: false },
	rating: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 5 } },
	comment: { type: DataTypes.TEXT, allowNull: true },
}, { tableName: 'Reviews' });

// Relations
User.hasMany(Booking, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Booking.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Notification, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'user_id' });

Service.hasMany(Booking, { foreignKey: 'service_id', onDelete: 'CASCADE' });
Booking.belongsTo(Service, { foreignKey: 'service_id' });

Location.hasMany(Booking, { foreignKey: 'location_id', onDelete: 'CASCADE' });
Booking.belongsTo(Location, { foreignKey: 'location_id' });

Booking.hasMany(Payment, { foreignKey: 'booking_id', as: 'payments', onDelete: 'CASCADE' });
Payment.belongsTo(Booking, { foreignKey: 'booking_id', as: 'booking' });

Booking.hasOne(Cancellation, { foreignKey: 'booking_id', as: 'cancellation', onDelete: 'CASCADE' });
Cancellation.belongsTo(Booking, { foreignKey: 'booking_id', as: 'booking' });

User.hasMany(Invoice, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Invoice.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Review, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Review.belongsTo(User, { foreignKey: 'user_id' });
Service.hasMany(Review, { foreignKey: 'service_id', onDelete: 'CASCADE' });
Review.belongsTo(Service, { foreignKey: 'service_id' });

const adminEmails = (process.env.ADMIN_EMAILS || process.env.ADMIN_EMAIL || 'admin@flightapp.local')
	.split(',')
	.map(email => email.trim().toLowerCase())
	.filter(Boolean);

const isAdminEmail = (email = '') => adminEmails.includes(email.toLowerCase());

const serializeUser = (userInstance) => {
	const user = userInstance.get ? userInstance.get({ plain: true }) : userInstance;
	return {
		user_id: user.user_id,
		name: user.name,
		email: user.email,
		phone: user.phone,
		isAdmin: isAdminEmail(user.email),
	};
};

// Auth middleware
const auth = async (req, res, next) => {
	const authHeader = req.headers.authorization || '';
	const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
	if (!token) return res.status(401).json({ message: 'Missing token' });
	try {
		const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
		const user = await User.findByPk(decoded.userId);
		if (!user) return res.status(401).json({ message: 'Invalid token' });
		req.user = user;
		req.user.isAdmin = isAdminEmail(user.email);
		next();
	} catch (err) {
		return res.status(401).json({ message: 'Invalid token' });
	}
};

const adminOnly = (req, res, next) => {
	if (!req.user?.isAdmin) return res.status(403).json({ message: 'Admin only' });
	next();
};

// Routes
app.get('/api/health', (_req, res) => {
	res.json({ ok: true });
});

// Auth
app.post('/api/auth/register', async (req, res) => {
	try {
		const { name, email, phone } = req.body;
		if (!name || !email) return res.status(400).json({ message: 'Missing fields' });
		const existing = await User.findOne({ where: { email } });
		if (existing) return res.status(409).json({ message: 'Email already registered' });
		const user = await User.create({ name, email, phone });
		await Notification.create({ user_id: user.user_id, message: `Welcome aboard, ${user.name}!` });
		res.status(201).json({ user: serializeUser(user) });
	} catch (e) {
		res.status(500).json({ message: 'Registration failed' });
	}
});

app.post('/api/auth/login', async (req, res) => {
	try {
		const { email, phone } = req.body;
		if (!email || !phone) return res.status(400).json({ message: 'Missing fields' });
		const user = await User.findOne({ where: { email } });
		if (!user) return res.status(401).json({ message: 'Invalid credentials' });
		if ((user.phone || '') !== phone) return res.status(401).json({ message: 'Invalid credentials' });
		const token = jwt.sign({ userId: user.user_id }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });
		res.json({ token, user: serializeUser(user) });
	} catch (e) {
		res.status(500).json({ message: 'Login failed' });
	}
});

// Locations
app.get('/api/locations', async (_req, res) => {
	const locations = await Location.findAll({ order: [['name', 'ASC']] });
	res.json(locations);
});

app.post('/api/locations', auth, adminOnly, async (req, res) => {
	const { name, price, description, address } = req.body;
	if (!name || price == null) return res.status(400).json({ message: 'Missing fields' });
	const loc = await Location.create({ name, price, description, address });
	res.status(201).json(loc);
});

// Services
app.get('/api/services', async (req, res) => {
	const { search } = req.query;
	let services = await Service.findAll({ order: [['name', 'ASC']] });
	if (search) {
		const q = String(search).toLowerCase();
		services = services.filter(s =>
			s.name.toLowerCase().includes(q) ||
			(s.description || '').toLowerCase().includes(q)
		);
	}
	res.json(services);
});

app.post('/api/services', auth, adminOnly, async (req, res) => {
	const { name, price, description } = req.body;
	if (!name || price == null) return res.status(400).json({ message: 'Missing fields' });
	const svc = await Service.create({ name, price, description });
	res.status(201).json(svc);
});

// Bookings
app.post('/api/bookings', auth, async (req, res) => {
	const { serviceId, locationId, name } = req.body;
	if (!serviceId || !locationId) return res.status(400).json({ message: 'Missing fields' });
	const service = await Service.findByPk(serviceId);
	if (!service) return res.status(404).json({ message: 'Service not found' });
	const location = await Location.findByPk(locationId);
	if (!location) return res.status(404).json({ message: 'Location not found' });
	const bookingName = name?.trim() || `${service.name} booking`;
	const booking = await Booking.create({
		name: bookingName,
		user_id: req.user.user_id,
		service_id: service.service_id,
		location_id: location.location_id,
	});
	await Notification.create({ user_id: req.user.user_id, message: `Booking "${booking.name}" created.` });
	res.status(201).json(booking);
});

app.get('/api/bookings/my', auth, async (req, res) => {
	const bookings = await Booking.findAll({
		where: { user_id: req.user.user_id },
		include: [
			Service,
			Location,
			{ model: Payment, as: 'payments' },
			{ model: Cancellation, as: 'cancellation' },
		],
		order: [['booking_id', 'DESC']],
	});
	res.json(bookings);
});

app.post('/api/bookings/:bookingId/cancel', auth, adminOnly, async (req, res) => {
	const booking = await Booking.findOne({
		where: { booking_id: req.params.bookingId },
		include: [
			{ model: Payment, as: 'payments' },
			{ model: Cancellation, as: 'cancellation' },
			User,
		],
	});
	if (!booking) return res.status(404).json({ message: 'Booking not found' });
	if (booking.cancellation) return res.status(400).json({ message: 'Booking already cancelled' });
	const payments = booking.payments || [];
	if (payments.length === 0) return res.status(400).json({ message: 'Booking has no payments to refund' });
	const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
	const cancellationDate = new Date().toISOString().slice(0, 10);
	const cancellation = await Cancellation.create({
		booking_id: booking.booking_id,
		date: cancellationDate,
		refunded_amount: totalPaid,
	});
	await Notification.create({
		user_id: booking.user_id,
		message: `An administrator cancelled your booking "${booking.name}". Refund amount: $${totalPaid.toFixed(2)}.`,
	});
	res.status(201).json(cancellation);
});

// Payments -> create invoice and notification on success
app.post('/api/payments', auth, async (req, res) => {
	const { bookingId, method, amount, birthdayId } = req.body;
	if (!bookingId || !method) return res.status(400).json({ message: 'Missing fields' });
	const booking = await Booking.findOne({
		where: { booking_id: bookingId, user_id: req.user.user_id },
		include: [
			Service,
			{ model: Cancellation, as: 'cancellation' },
		],
	});
	if (!booking) return res.status(404).json({ message: 'Booking not found' });
	if (booking.cancellation) return res.status(400).json({ message: 'Booking already cancelled' });
	const defaultAmount = booking.Service ? Number(booking.Service.price) : 0;
	const paymentAmount = amount != null ? Number(amount) : defaultAmount;
	if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
		return res.status(400).json({ message: 'Invalid payment amount' });
	}
	const paymentDate = new Date().toISOString().slice(0, 10);
	const payment = await Payment.create({
		booking_id: booking.booking_id,
		method,
		date: paymentDate,
		amount: paymentAmount,
	});
	const invoice = await Invoice.create({
		user_id: req.user.user_id,
		amount: paymentAmount,
		birthday_id: birthdayId || null,
		date: paymentDate,
	});
	await Notification.create({
		user_id: req.user.user_id,
		message: `Payment of $${paymentAmount} recorded for booking "${booking.name}".`,
	});
	res.status(201).json({ payment, invoice });
});

// Invoices
app.get('/api/invoices/my', auth, async (req, res) => {
	const invoices = await Invoice.findAll({
		where: { user_id: req.user.user_id },
		order: [['invoice_id', 'DESC']],
	});
	res.json(invoices);
});

// Reviews
app.post('/api/reviews', auth, async (req, res) => {
	const { serviceId, rating, comment } = req.body;
	if (!serviceId || !rating) return res.status(400).json({ message: 'Missing fields' });
	const service = await Service.findByPk(serviceId);
	if (!service) return res.status(404).json({ message: 'Service not found' });
	const review = await Review.create({ user_id: req.user.user_id, service_id: service.service_id, rating, comment });
	await Notification.create({ user_id: req.user.user_id, message: `Thanks for reviewing ${service.name}.` });
	res.status(201).json(review);
});

app.get('/api/reviews/service/:serviceId', async (req, res) => {
	const reviews = await Review.findAll({
		where: { service_id: req.params.serviceId },
		include: [{ model: User, attributes: ['user_id', 'name'] }],
		order: [['review_id', 'DESC']],
	});
	res.json(reviews);
});

// Notifications
app.get('/api/notifications/my', auth, async (req, res) => {
	const notifications = await Notification.findAll({
		where: { user_id: req.user.user_id },
		order: [['notification_id', 'DESC']],
	});
	res.json(notifications);
});

// Admin dashboard helpers
app.get('/api/admin/overview', auth, adminOnly, async (_req, res) => {
	const [users, bookings, payments, invoices, reviews, services] = await Promise.all([
		User.count(),
		Booking.count(),
		Payment.count(),
		Invoice.count(),
		Review.count(),
		Service.count(),
	]);
	res.json({ users, bookings, payments, invoices, reviews, services });
});

app.get('/api/admin/users', auth, adminOnly, async (_req, res) => {
	const users = await User.findAll({ order: [['user_id', 'DESC']] });
	res.json(users.map(serializeUser));
});

app.get('/api/admin/bookings', auth, adminOnly, async (_req, res) => {
	const bookings = await Booking.findAll({
		include: [
			{ model: User, attributes: ['user_id', 'name', 'email', 'phone'] },
			{ model: Service },
			{ model: Location },
			{ model: Payment, as: 'payments' },
			{ model: Cancellation, as: 'cancellation' },
		],
		order: [['booking_id', 'DESC']],
	});
	res.json(bookings);
});

app.get('/api/admin/reviews', auth, adminOnly, async (_req, res) => {
	const reviews = await Review.findAll({
		include: [
			{ model: User, attributes: ['user_id', 'name', 'email', 'phone'] },
			{ model: Service, attributes: ['service_id', 'name'] },
		],
		order: [['review_id', 'DESC']],
	});
	res.json(reviews);
});

app.delete('/api/admin/reviews/:id', auth, adminOnly, async (req, res) => {
	const deleted = await Review.destroy({ where: { review_id: req.params.id } });
	if (!deleted) return res.status(404).json({ message: 'Review not found' });
	res.status(204).end();
});

// Seed data
async function seed() {
	const adminEmail = (process.env.ADMIN_EMAIL || adminEmails[0] || 'admin@flightapp.local').toLowerCase();
	let adminUser = await User.findOne({ where: { email: adminEmail } });
	if (!adminUser) {
		adminUser = await User.create({ name: 'Admin', email: adminEmail, phone: '555-0000' });
		await Notification.create({ user_id: adminUser.user_id, message: 'Admin account ready. Configure additional users as needed.' });
	}

	const sampleUsersData = [
		{ name: 'Ava Booker', email: 'ava@example.com', phone: '555-1101' },
		{ name: 'Liam Traveler', email: 'liam@example.com', phone: '555-1102' },
	];
	const userRecords = [];
	for (const data of sampleUsersData) {
		let user = await User.findOne({ where: { email: data.email } });
		if (!user) {
			user = await User.create(data);
			await Notification.create({ user_id: user.user_id, message: `Welcome aboard, ${user.name}!` });
		}
		userRecords.push(user);
	}

	const locationsData = [
		{ name: 'New York JFK', price: 350, description: 'Gateway to New York City.', address: 'Queens, NY 11430' },
		{ name: 'London Heathrow', price: 420, description: 'International hub in London.', address: 'Longford TW6, UK' },
		{ name: 'Tokyo Haneda', price: 780, description: 'Tokyo metropolitan airport.', address: 'Ota City, Tokyo' },
		{ name: 'Sydney Kingsford Smith', price: 690, description: 'Sydney’s primary airport.', address: 'Sydney NSW 2020, AU' },
	];
	const locationRecords = [];
	for (const data of locationsData) {
		const [location] = await Location.findOrCreate({ where: { name: data.name }, defaults: data });
		locationRecords.push(location);
	}

	const servicesData = [
		{ name: 'Transatlantic Economy', price: 450, description: 'Economy fare from New York to London.' },
		{ name: 'Pacific Breeze Business', price: 980, description: 'Business class experience across the Pacific.' },
		{ name: 'Mediterranean Escape', price: 520, description: 'Leisure itinerary across iconic European cities.' },
	];
	const serviceRecords = [];
	for (const data of servicesData) {
		const [service] = await Service.findOrCreate({ where: { name: data.name }, defaults: data });
		serviceRecords.push(service);
	}

	if (userRecords.length && serviceRecords.length && locationRecords.length) {
		const traveler = userRecords[0];
		const service = serviceRecords[0];
		const location = locationRecords[1] || locationRecords[0];
		let booking = await Booking.findOne({
			where: {
				user_id: traveler.user_id,
				service_id: service.service_id,
				location_id: location.location_id,
			},
		});
		if (!booking) {
			booking = await Booking.create({
				name: `${service.name} - ${location.name}`,
				user_id: traveler.user_id,
				service_id: service.service_id,
				location_id: location.location_id,
			});
			await Notification.create({ user_id: traveler.user_id, message: `Booking "${booking.name}" created during setup.` });
		}
		const existingPayments = await Payment.count({ where: { booking_id: booking.booking_id } });
		if (!existingPayments) {
			const paymentDate = new Date().toISOString().slice(0, 10);
			const paymentAmount = Number(service.price);
			await Payment.create({
				booking_id: booking.booking_id,
				method: 'CARD',
				date: paymentDate,
				amount: paymentAmount,
			});
			await Invoice.create({
				user_id: traveler.user_id,
				amount: paymentAmount,
				birthday_id: null,
				date: paymentDate,
			});
			await Notification.create({
				user_id: traveler.user_id,
				message: `Initial payment of $${paymentAmount.toFixed(2)} recorded for booking "${booking.name}".`,
			});
		}
	}
}

// Start server
const PORT = process.env.PORT || 4000;
(async () => {
	await sequelize.sync();
	await seed();
	app.listen(PORT, () => {
		console.log(`Server running on http://localhost:${PORT}`);
	});
})();


