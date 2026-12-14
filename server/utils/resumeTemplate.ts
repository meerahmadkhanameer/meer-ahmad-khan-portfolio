/**
 * Generates a clean printable & downloadable HTML Resume for Meer Ahmad Khan.
 */
export function buildResumeHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Meer Ahmad Khan — Resume</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 40px 24px;
      font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: #070709;
      color: #f4f4f5;
      line-height: 1.55;
    }
    .sheet {
      max-width: 820px;
      margin: 0 auto;
      background: #101114;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 16px;
      padding: 40px;
    }
    .top {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px 24px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      padding-bottom: 24px;
      margin-bottom: 24px;
    }
    h1 { margin: 0 0 6px; font-size: 28px; letter-spacing: -0.02em; color: #ffffff; }
    .role { color: #facc15; font-weight: 600; font-size: 15px; margin: 0 0 6px; }
    .meta { font-size: 13px; color: #a1a1aa; overflow-wrap: anywhere; }
    .meta-links { text-align: right; }
    .meta a { color: #fde047; text-decoration: none; }
    h2 {
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: #facc15;
      margin: 26px 0 10px;
    }
    ul { margin: 8px 0 0; padding-left: 18px; }
    li { margin-bottom: 6px; font-size: 14px; color: #d4d4d8; }
    .pill-wrap { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
    .pill {
      font-size: 12px;
      padding: 4px 10px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 999px;
      color: #e4e4e7;
    }
    .actions {
      max-width: 820px;
      margin: 0 auto 16px;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }
    .btn {
      border: none;
      background: #facc15;
      color: #09090b;
      padding: 9px 16px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      text-decoration: none;
    }
    @media (max-width: 640px) {
      body { padding: 20px 12px; }
      .sheet { padding: 22px 18px; }
      .meta-links { text-align: left; }
    }
    @media print {
      body { background: #fff; color: #09090b; padding: 0; }
      .sheet { background: #fff; border: none; padding: 12px; }
      h1 { color: #09090b; }
      .role, h2 { color: #a16207; }
      li, .pill, .meta { color: #18181b; }
      .actions { display: none; }
    }
  </style>
</head>
<body>
  <div class="actions">
    <button class="btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <main class="sheet">
    <header class="top">
      <div>
        <h1>Meer Ahmad Khan</h1>
        <p class="role">Co-Owner, Nextcollab · Full-Stack, Mobile & Cloud Software Developer</p>
        <p class="meta">Lahore, Pakistan · <a href="tel:+920358222405">+920358222405</a> · <a href="mailto:meerahmadkhanmeer@gmail.com">meerahmadkhanmeer@gmail.com</a></p>
      </div>
      <div class="meta meta-links">
        <div>WhatsApp: <a href="https://wa.me/920358222405">+920358222405</a></div>
        <div>Credly: <a href="https://www.credly.com/users/meerahmadkhan">credly.com/users/meerahmadkhan</a></div>
        <div>LinkedIn: <a href="https://www.linkedin.com/in/meerahmadkhan/">linkedin.com/in/meerahmadkhan</a></div>
      </div>
    </header>

    <section>
      <h2>Professional Summary</h2>
      <p style="font-size:14px;color:#d4d4d8;margin:0;">
        Software developer specializing in mobile and full-stack development and Co-Owner at Nextcollab. Experienced in building custom software, cross-platform mobile applications, and full-stack web solutions—turning ideas into launched, scalable technology products.
      </p>
    </section>

    <section>
      <h2>Experience</h2>
      <div style="display:flex;justify-content:space-between;font-weight:600;font-size:15px;">
        <span>Co-Owner &amp; Software Developer — Nextcollab</span>
        <span style="color:#a1a1aa;font-weight:500;font-size:13px;">Lahore, Pakistan</span>
      </div>
      <ul>
        <li>Lead full-stack web engineering, mobile app creation, and custom software delivery for client businesses and startups.</li>
        <li>Guide digital products from discovery and UI/UX prototyping to production cloud deployment.</li>
      </ul>
    </section>

    <section>
      <h2>Verified Technical Skills (Credly Skills Wallet)</h2>
      <div class="pill-wrap">
        <span class="pill">Python</span>
        <span class="pill">JavaScript / TypeScript</span>
        <span class="pill">React.js</span>
        <span class="pill">Node.js &amp; Express</span>
        <span class="pill">Django &amp; SQL</span>
        <span class="pill">React Native &amp; Flutter</span>
        <span class="pill">iOS (Xcode) &amp; Android</span>
        <span class="pill">Docker &amp; Kubernetes</span>
        <span class="pill">CI/CD &amp; DevOps</span>
        <span class="pill">Cloud Computing (IBM Cloud)</span>
        <span class="pill">Figma &amp; UX Design</span>
        <span class="pill">Generative AI &amp; Supervised ML</span>
        <span class="pill">TDD &amp; Agile Scrum</span>
      </div>
    </section>

    <section>
      <h2>Flagship Verified Certifications (34 Total on Credly)</h2>
      <ul>
        <li><strong>Enterprise Design Thinking Practitioner</strong> — IBM SkillsBuild (Jun 21, 2026)</li>
        <li><strong>IBM Full Stack Software Developer Professional Certificate (V5)</strong> — Coursera (Jun 12, 2025)</li>
        <li><strong>IBM iOS and Android Mobile App Developer Professional Certificate</strong> — Coursera (Jun 11, 2025)</li>
        <li><strong>IBM DevOps and Software Engineering Professional Certificate</strong> — Coursera (Jun 9, 2025)</li>
        <li><strong>Google IT Support Professional Certificate (v2)</strong> — Coursera (Jan 3, 2025)</li>
        <li><strong>Google UX Design Professional Certificate</strong> — Coursera (Dec 27, 2024)</li>
      </ul>
    </section>
  </main>
</body>
</html>`;
}
