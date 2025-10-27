# 📧 Magic Email Classifier (Full-Stack Engineer Intern Assignment @ MagicSlides.app)

## 🚀 Overview

This project is a **Full-Stack Web Application** built as part of the **Full-Stack Engineer Intern Assignment** for [MagicSlides.app](https://magicslides.app).

The app allows users to:
- Log in using **Google OAuth**
- Fetch their **latest Gmail emails** using the **Gmail API**
- Classify them using **OpenAI GPT-4o**
- View categorized emails such as *Important, Promotions, Social, Marketing, Spam,* and *General*

All fetched emails and the user’s OpenAI API key are saved locally in **localStorage** — no backend database is used.

---

## ✨ Features

✅ Google OAuth 2.0 Authentication  
✅ Fetch Gmail messages using Gmail API  
✅ Classify emails using OpenAI GPT  
✅ Local storage of data (no database)  
✅ Modern UI with Tailwind CSS  
✅ API routes with Next.js or Express backend  
✅ Clear separation of frontend and backend logic  

---

## 🧰 Tech Stack

| Category | Tools / Frameworks |
|-----------|--------------------|
| **Frontend** | Next.js (React), Tailwind CSS |
| **Backend** | Next.js API Routes / Express.js |
| **Authentication** | Google OAuth 2.0 |
| **AI / NLP** | OpenAI GPT-4o via API |
| **Email Integration** | Gmail API |
| **Language** | JavaScript / TypeScript |
| **Other Libraries** | Langchain.js, Axios / Fetch API |

---

## 🖼️ Example Categories

- **Important:** Personal or work-related, needs attention  
- **Promotions:** Offers, sales, and discounts  
- **Social:** Emails from social platforms or friends  
- **Marketing:** Newsletters and campaign mails  
- **Spam:** Unwanted or unsolicited emails  
- **General:** Default fallback for uncategorized emails  

---

## ⚙️ Setup Instructions

### 1️⃣ Clone This Repository
```bash
git clone https://github.com/Mamtha-pro/magic-email-classifier.git
cd magic-email-classifier
