"use strict";

// Google Sheet ID
const spreadsheetId = "1HbPlv25NQ_f-eEx4ExN0HKHHOlaClEEkXCuiroG2uCU";
const scriptURL =
  "https://script.google.com/macros/s/AKfycbw1YWb-VbPWUyIykv34pMoGnR4upR6_YWBbC-9xOpiXuSI7Pqhgy2s2UwaMXLHsd9cB/exec";

// Utility to fetch a sheet via OpenSheet
async function fetchSheet(sheetName) {
  const url = `https://opensheet.elk.sh/${spreadsheetId}/${sheetName}`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`Failed to load ${sheetName}`);
  return resp.json();
}

// Populate all sections
async function loadPortfolioData() {
  try {
    // Profile
    const [profile] = await fetchSheet("Profile");
    document.querySelector("header h1").textContent =
      profile.Name || "Syed Ali Sulaiman";
    document.querySelector("header p").textContent =
      profile.Title || "Full Stack Developer";
    document.querySelector("#about img").src =
      profile.ImageURL || "media/Syed.jpeg";
    const abouts = [profile.AboutLine1, profile.AboutLine2].filter(Boolean);
    document
      .querySelectorAll("#about div p")
      .forEach((p, i) => (p.textContent = abouts[i] || ""));

    // Skills
    const skills = await fetchSheet("Skills");
    const skillsContainer = document.querySelector(".skills");
    skillsContainer.innerHTML = "";
    skills.forEach(({ Skill }) => {
      if (Skill) {
        const span = document.createElement("span");
        span.className = "skill";
        span.textContent = Skill;
        skillsContainer.appendChild(span);
      }
    });

    // Experience
    const exp = await fetchSheet("Experience");
    const expContainer = document.querySelector("#experience .timeline");
    expContainer.innerHTML = "";
    exp.forEach(({ Title, Company, Duration, Description }) => {
      if (Title && Company && Duration) {
        const p = document.createElement("p");
        p.innerHTML = `<strong>${Title}</strong> at <em>${Company}</em> (${Duration})<br>${Description ||
          ""}`;
        expContainer.appendChild(p);
      }
    });

    // Education
    const edu = await fetchSheet("Education");
    const eduContainer = document.querySelector("#education .timeline");
    eduContainer.innerHTML = "";
    edu.forEach(({ Degree, Institution, Year, Percentage }) => {
      if (Degree && Institution && Year) {
        const p = document.createElement("p");
        p.innerHTML = `<strong>${Degree}</strong> at <em>${Institution}</em> (${Year})<br>${Percentage ||
          ""}`;
        eduContainer.appendChild(p);
      }
    });

    // Certifications
    const certs = await fetchSheet("Certifications");
    const certList = document.querySelector("#certifications ul");
    certList.innerHTML = "";
    certs.forEach(({ Certification }) => {
      if (Certification) {
        const li = document.createElement("li");
        li.textContent = Certification;
        certList.appendChild(li);
      }
    });

    // Projects
    const projects = await fetchSheet("Projects");
    const projGrid = document.getElementById("projectsGrid");
    projGrid.innerHTML = "";
    projects.forEach(({ Title, Description, Tags, ImageURL, Link }) => {
      const tagsArr = Tags ? Tags.split(",").map((t) => t.trim()) : [];
      const card = document.createElement("div");
      card.className = "project-card";
      card.innerHTML = `
        <div class="project-inner">
          <div class="project-front">
            <img src="${ImageURL ||
              "media/download.gif"}" alt="${Title}" class="project-image"/>
            <h3 class="project-title">${Title}</h3>
          </div>
          <div class="project-back">
            <p class="project-desc">${Description}</p>
            <div class="project-tags">
              ${tagsArr.map((t) => `<span class="tag">${t}</span>`).join("")}
            </div>
            <a href="${Link.startsWith("http") ? Link : "#"}" target="_blank" class="project-link">View Project</a>
          </div>
        </div>`;
      projGrid.appendChild(card);
    });
  } catch (err) {
    console.error(err);
    alert("Failed to load portfolio data.");
  }
}

// Contact‐form submission using no-cors
function initContactForm() {
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    status.textContent = "Submitting…";
    status.style.color = "orange";

    fetch(scriptURL, {
      method: "POST",
      body: new FormData(form),
      mode: "no-cors",
    })
      .then(() => {
        status.textContent = "Thanks! Your message has been sent.";
        status.style.color = "green";
        form.reset();
      })
      .catch(() => {
        status.textContent = "Error! Please try again.";
        status.style.color = "red";
      });
  });
}

// Initialize on DOM load
window.addEventListener("DOMContentLoaded", () => {
  loadPortfolioData();
  initContactForm();
  document.getElementById("footerYear").textContent = new Date().getFullYear();
  AOS.init({ duration: 800, easing: "ease-in-out", once: true });
});