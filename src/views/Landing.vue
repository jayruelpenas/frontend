<template>
  <div class="page">
    <!-- NAVBAR -->
    <header class="navbar">
      <div class="logo">
        <span class="icon">🏢</span>
        <span class="title">
          Rental Management System of Public Market in Manticao
        </span>
      </div>

      <nav class="nav-links">
        <a href="#">About</a>
        <a href="#">Services</a>
        <router-link to="/login">Log in</router-link>
        <router-link to="/create-account" class="btn create">Create Account</router-link>
        <button class="contact-btn">Contact us</button>
      </nav>
    </header>

    <!-- HERO -->
    <section class="hero">
      <!-- TABS -->
      <div class="tabs">
        <button class="tab active">🏪 Stall Rentals</button>
        <button class="tab">👥 Applications</button>
      </div>

      <!-- TITLE -->
      <h1 class="hero-title">
        Start your business <br />
        with a market stall
      </h1>

      <!-- IMAGE CARDS -->
      <div class="cards">
        <!-- STALL LIST -->
        <div class="card" :style="leftCard">
          <div class="overlay">
            <p>
              Browse available stalls.<br />
              Find your perfect spot.
            </p>
            <router-link to="/stalls" class="btn">
              View Stall List
            </router-link>
          </div>
        </div>

        <!-- LOGIN -->
        <div class="card gray" :style="rightCard">
          <div class="overlay">
            <p>
              Track & manage <br />
              your business
            </p>
            <div class="card-actions">
              <router-link to="/login" class="btn">Login now</router-link>
              <router-link to="/create-account" class="btn alt">Create Account</router-link>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
const leftCard = {
  backgroundImage: "url('/market-stall.png')"
}

const rightCard = {
  backgroundImage:
    "url('https://images.unsplash.com/photo-1529429617124-a2e0fefdcfa0')"
}
</script>

<style scoped>
/* PAGE */
.page {
  min-height: 100vh;
  background: #f7f6f3;
  font-family: "Inter", sans-serif;
  color: #0f172a;
}

/* NAVBAR */
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 40px;
  background: #ffffff;
  border-bottom: 1px solid #e5e7eb;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 24px;
}

.nav-links a {
  text-decoration: none;
  color: #1f2937;
  font-weight: 500;
}

.contact-btn {
  background: #0f172a;
  color: #ffffff;
  border: none;
  padding: 8px 18px;
  border-radius: 20px;
}

/* HERO */
.hero {
  padding: 60px 40px;
}

.tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 40px;
}

.tab {
  padding: 10px 18px;
  border-radius: 24px;
  border: 1px solid #d1d5db;
  background: #ffffff;
  cursor: pointer;
}

.tab.active {
  background: #0f172a;
  color: #ffffff;
  border: none;
}

.hero-title {
  font-size: 56px;
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: 50px;
}

/* CARDS */
.cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.card {
  height: 260px;
  border-radius: 20px;
  background-size: cover;
  background-position: center;
  position: relative;
  overflow: hidden;
}

.card.gray {
  filter: grayscale(100%);
}

.overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 24px;
  color: #ffffff;
}

.overlay p {
  font-size: 20px;
  margin-bottom: 16px;
}

.btn {
  background: #ffffff;
  color: #111827;
  text-decoration: none;
  padding: 10px 18px;
  border-radius: 20px;
  font-weight: 600;
  width: fit-content;
}

/* RESPONSIVE */
@media (max-width: 900px) {
  .hero-title {
    font-size: 40px;
  }

  .cards {
    grid-template-columns: 1fr;
  }
}
</style>
