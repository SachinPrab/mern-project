# MERN Full-Stack Product Store & AI Assistant 🛒✨

A full-stack e-commerce and product management dashboard built with the **MERN stack**, featuring a **RAG-powered AI Shopping Assistant** (Google Gemini), **Email-based Multi-Factor Authentication (MFA)**, **OTP Password Recovery**, and full CRUD inventory management.

🔗 **Live Demo:** [https://mern-project-zl0e.onrender.com](https://mern-project-zl0e.onrender.com)  
*(Note: Hosted on Render's free tier — initial load may take ~60 seconds if the server is waking from a cold start.)*

---

## 🔹 Key Features

* **✨ RAG-Powered AI Store Assistant:** Integrated Google Gemini (`@google/genai`) with live MongoDB product catalog context to answer customer questions, compare prices, and recommend items in real time.
* **🔐 Multi-Factor Authentication (MFA) & Password Reset:** Added optional per-account 2FA and secure "Forgot Password" recovery using 6-digit expiring OTPs hashed with `bcryptjs` and delivered via the Brevo HTTPS API.
* **🛡️ HTTP-Only Cookie Authentication:** Stateful session management with `jsonwebtoken`, `bcryptjs`, and environment-aware HTTP-only cookies.
* **📦 Full CRUD Product Management:** Create, view, update, and delete products with instant UI updates via Zustand global state management.
* **🎨 Responsive UI & Dark Mode:** Built with Chakra UI components, modals, pin-code inputs, toast notifications, and light/dark theme switching.

---

## 🔹 Tech Stack

* **Frontend:** React 18, Vite, Chakra UI, Zustand, React Router DOM, Axios
* **Backend:** Node.js, Express.js, MongoDB, Mongoose (MVC Architecture)
* **AI & Email Services:** Google Gemini API (`@google/genai`), Brevo Transactional Email API
* **Security & Auth:** JWT (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `cors`, HTTP-only cookies
* **Deployment & Tooling:** Render, MongoDB Atlas, Git/GitHub, Postman

---

## ⚙️ Environment Variables

Create a `.env` file in the root directory and configure the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key
GEMINI_API_KEY=your_google_gemini_api_key
BREVO_API_KEY=your_brevo_api_key
EMAIL_USER=your_verified_sender_email
NODE_ENV=development
