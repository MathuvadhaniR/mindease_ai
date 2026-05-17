const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();

app.use(cors());
app.use(bodyParser.json());

let savedOTP = "";
let users = [
  { username: 'patient1', password: 'password123', name: 'Alice Johnson', approved: true, healthScore: 92, bloodType: 'O+', billStatus: 'Paid', totalPaid: '₹1,500', nextAppointment: 'Tomorrow, 10:00 AM' }
];
let doctor_users = [
  { username: 'doctor1', password: 'password123', name: 'Dr. Sarah Connor', specialty: 'Cardiology', hospital: 'City Health', verified: true }
];
let appointments = [
  { id: 1, name: 'Alice Johnson', age: 28, gender: 'Female', date: '2026-05-15', email: 'alice@example.com', phone: '9876543210', doctor: 'Dr. Sarah Connor', status: 'Confirmed' },
  { id: 2, name: 'Robert Smith', age: 45, gender: 'Male', date: '2026-05-15', email: 'robert@example.com', phone: '9876543211', doctor: 'Dr. Sarah Connor', status: 'Pending' }
];
let medical_records = [
  { id: 1, patientName: 'Alice Johnson', title: 'Blood Test Results', date: '2026-05-10', doctor: 'Dr. Sarah Connor', type: 'Lab Report', status: 'Available', details: 'Hemoglobin: 13.5 g/dL (Normal)\nWBC: 7,200 /μL (Normal)\nPlatelets: 250,000 /μL (Normal)\nBlood Glucose: 92 mg/dL (Normal)\nCholesterol: 185 mg/dL (Normal)\n\nConclusion: All parameters within normal range. No action required.' },
  { id: 2, patientName: 'Alice Johnson', title: 'Cardiology Report', date: '2026-04-22', doctor: 'Dr. Sarah Connor', type: 'Specialist Report', status: 'Available', details: 'ECG: Normal sinus rhythm\nHeart Rate: 72 bpm\nBlood Pressure: 118/76 mmHg\nEjection Fraction: 65% (Normal)\n\nConclusion: Heart function is normal. No signs of cardiac abnormalities detected.' },
  { id: 3, patientName: 'Alice Johnson', title: 'Vaccination Updated', date: '2026-03-05', doctor: 'Dr. Sarah Connor', type: 'Immunization', status: 'Completed', details: 'Vaccine: Influenza (Annual)\nBatch No: FLU2026-XA\nAdministered: 0.5 mL IM\nSite: Left Deltoid\n\nNext Due: March 2027. No adverse reactions observed post-administration.' },
];

/* GMAIL TRANSPORT */

const transporter = nodemailer.createTransport({

service: "gmail",

auth: {

user: "sudharesanr@gmail.com",
pass: "sjgc tags aumb hxta"

}

});

/* SEND OTP */

app.post("/send-otp", async (req, res) => {

const { email } = req.body;

savedOTP = Math.floor(1000 + Math.random() * 9000).toString();

const mailOptions = {

from: "sudharesanr@gmail.com",

to: email,

subject: "CareGate+ OTP Verification",

html: `

<h2>CareGate+ Verification</h2>

<h1>${savedOTP}</h1>

<p>Your OTP verification code.</p>

`

};

try {

await transporter.sendMail(mailOptions);

console.log(`OTP sent to ${email}`);

res.json({
success: true
});

}
catch(err){

console.error("SMTP Error:", err);

res.json({
success: false,
error: err.message
});

}

});

/* VERIFY & BOOK APPOINTMENT */
app.post("/verify-and-book", (req, res) => {
  const { otp, appointmentData } = req.body;
  
  console.log("Verify & Book request:", { otp, name: appointmentData?.name });

  if (otp === savedOTP) {
    const appointment = {
      id: Date.now(),
      ...appointmentData,
      status: 'Confirmed'
    };
    appointments.push(appointment);
    console.log("Appointment saved! Total:", appointments.length);
    res.json({ success: true, appointment });
  } else {
    console.log("Invalid OTP attempt:", otp);
    res.json({ success: false, error: "Invalid OTP" });
  }
});

/* APPOINTMENTS */
app.get("/appointments", (req, res) => {
  res.json({ success: true, appointments });
});

/* MEDICAL RECORDS */
app.get("/medical-records", (req, res) => {
  const { patientName } = req.query;
  if (patientName) {
    const records = medical_records.filter(r => r.patientName.toLowerCase() === patientName.toLowerCase());
    return res.json({ success: true, records });
  }
  res.json({ success: true, records: medical_records });
});

app.post("/add-medical-record", (req, res) => {
  const { patientName, title, doctor, type, details } = req.body;
  if (!patientName || !title || !details) {
    return res.json({ success: false, error: "Missing required fields" });
  }
  const newRecord = {
    id: Date.now(),
    patientName,
    title,
    date: new Date().toISOString().split('T')[0],
    doctor: doctor || 'Unknown Doctor',
    type: type || 'General Report',
    status: 'Available',
    details
  };
  medical_records.push(newRecord);
  res.json({ success: true, record: newRecord });
});

/* USER AUTHENTICATION */
app.post("/register-user", (req, res) => {
  const { username, password, name } = req.body;
  console.log("Doctor is registering new user:", username);
  if (users.find(u => u.username === username)) {
    return res.json({ success: false, error: "Username already exists" });
  }
  users.push({ username, password, name, approved: true, healthScore: 85, bloodType: 'B+', billStatus: 'Pending', totalPaid: '₹0', nextAppointment: 'Not scheduled' });
  res.json({ success: true });
});

app.get("/user-profile", (req, res) => {
  const { username } = req.query;
  const user = users.find(u => u.username === username);
  if (!user) return res.json({ success: false, error: 'User not found' });
  const { password, ...safeUser } = user; // never send password
  res.json({ success: true, user: safeUser });
});

app.post("/login-user", (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  if (user) {
    if (!user.approved) {
      return res.json({ success: false, error: "Access pending Doctor approval" });
    }
    res.json({ success: true, user });
  } else {
    res.json({ success: false, error: "Invalid credentials" });
  }
});

/* DOCTOR AUTHENTICATION */
app.post("/register-doctor", (req, res) => {
  const { username, password, name, specialty, hospital } = req.body;
  if (doctor_users.find(d => d.username === username)) {
    return res.json({ success: false, error: "Username already exists" });
  }
  doctor_users.push({ username, password, name, specialty, hospital, verified: false });
  res.json({ success: true });
});

/* ADMIN USER MANAGEMENT */
app.get("/users", (req, res) => {
  res.json({ success: true, users });
});

app.post("/approve-user", (req, res) => {
  const { username, approved } = req.body;
  const user = users.find(u => u.username === username);
  if (user) {
    user.approved = approved;
    res.json({ success: true });
  } else {
    res.json({ success: false, error: "User not found" });
  }
});

const ADMIN_CREDENTIALS = { username: 'admin', password: 'adminpassword' };

/* ADMIN DOCTOR MANAGEMENT */
app.post("/admin-login", (req, res) => {
  const { username, password } = req.body;
  if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
    res.json({ success: true });
  } else {
    res.json({ success: false, error: "Invalid Admin Credentials" });
  }
});

app.get("/doctors", (req, res) => {
  res.json({ success: true, doctors: doctor_users });
});

app.post("/approve-doctor", (req, res) => {
  const { username, verified } = req.body;
  const doc = doctor_users.find(d => d.username === username);
  if (doc) {
    doc.verified = verified;
    res.json({ success: true });
  } else {
    res.json({ success: false, error: "Doctor not found" });
  }
});

app.post("/login-doctor", (req, res) => {
  const { username, password } = req.body;
  console.log("Login attempt for doctor:", username);
  const doc = doctor_users.find(d => d.username === username && d.password === password);
  
  if (doc) {
    console.log(`Doctor found: ${doc.name}, Verified: ${doc.verified}`);
    if (doc.verified === true || doc.verified === 'true') {
      return res.json({ success: true, doctor: doc });
    } else {
      return res.json({ success: false, error: "Account pending admin verification" });
    }
  } else {
    res.json({ success: false, error: "Invalid doctor credentials" });
  }
});

app.post("/book-appointment", (req, res) => {
  console.log("Booking request received:", req.body);
  const appointment = {
    id: Date.now(),
    ...req.body,
    status: 'Confirmed'
  };
  appointments.push(appointment);
  console.log("Total appointments now:", appointments.length);
  res.json({ success: true, appointment });
});

app.listen(5001, ()=>{

console.log("Server running on port 5001");

});